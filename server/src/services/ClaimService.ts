import { AppDataSource } from "../config/data-source";
import { Claim } from "../entities/Claim"
import { FoodListing } from "../entities/FoodListing";
import { requireInt } from "../utils/validation";
import { ListingStatus, ClaimStatus } from "../utils/Enums";
import { ErrorHandler } from "../errors/ErrorHandler"
import { randomInt } from "crypto";
import { requireString } from "../utils/validation";

// Returns a pickup code - random 6-digit code such as "042917" 
export function generatePickupCode(): string {
    const pickupcode = randomInt(0, 1_000_000).toString().padStart(6, "0");
    return pickupcode;
}

class ClaimService{
    private claimRepo = AppDataSource.getRepository(Claim);

    async create(recipientId: number, listingId: number, body: Record<string, unknown>) {
        const servings = requireInt(body.servings, "servings", { min: 1, max: 10000 });

        return AppDataSource.transaction(async (manager) => {
            const listing = await manager.findOneBy(FoodListing, { id: listingId });
            if (!listing) throw new ErrorHandler(404, "Listing not found");
                if (listing.status === ListingStatus.CANCELLED) throw new ErrorHandler(400, "This listing has been cancelled");
            if (listing.expiry_date <= new Date()) 
                throw new ErrorHandler(400, "The pickup window for this listing has ended");

            

            const result = await manager
                .createQueryBuilder()
                .update(FoodListing)
                .set({ available_servings: () => `"available_servings" - :servings` })
                .where("id = :id", { id: listingId })
                .andWhere("status = :status", { status: ListingStatus.AVAILABLE })
                .andWhere(`"available_servings" >= :servings`)
                .setParameter("servings", servings)
                .execute();

            if (!result.affected) {
                throw new ErrorHandler(409, "Not enough servings remaining for this claim");
            }

            const existing = await manager.findOneBy(Claim, {
                        listing_id: listingId,
                        recipient_id: recipientId,
                        status: ClaimStatus.CONFIRMED,
            });
            if (existing) 
                throw new ErrorHandler(409, "You already have an active claim on this listing");

            // If that took the last servings, mark the listing as fully claimed
            await manager
                .createQueryBuilder()
                .update(FoodListing)
                .set({ status: ListingStatus.FULLY_CLAIMED })
                .where("id = :id", { id: listingId })
                .andWhere(`"available_servings" = 0`)
                .execute();

            const claim = manager.create(Claim, {
                            listing_id: listingId, 
                            recipient_id : recipientId, 
                            servings,
                            status: ClaimStatus.CONFIRMED,
                            pickup_code: generatePickupCode(),
            });
            return manager.save(claim);
        });
    }



    async listMine(recipientId: number) {
        return this.claimRepo
                .createQueryBuilder("claim")
                .addSelect("claim.pickup_code")
                .innerJoinAndSelect("claim.listing", "listing")
                .leftJoin("listing.donor", "donor")
                .addSelect(["donor.id","donor.org_name","donor.phone"])
                .leftJoinAndSelect("claim.review", "review")
                .where("claim.recipient_id = :recipientId", {recipientId})
                .orderBy("claim.id", "DESC")
                .getMany();
    }    

    async complete(donorId: number, claimId: number, body: Record<string, unknown>) {
        const pickupCode = requireString(body.pickupCode, "pickupCode", { min: 6, max: 6 });
        //const claim = await this.claimRepo.findOne({ where: { id: claimId }, relations: { listing: true } });
        const claim = await this.claimRepo
                .createQueryBuilder("claim")
                .leftJoinAndSelect("claim.listing", "listing")
                .addSelect("claim.pickup_code")
                .where("claim.id = :claimId", { claimId })
                .getOne();
        if (!claim) 
            throw new ErrorHandler(404, "Claim not found");
        if (claim.listing.donor_id !== donorId) 
            throw new ErrorHandler(403, "This claim is not on one of your listings");
        if (claim.status !== ClaimStatus.CONFIRMED) 
            throw new ErrorHandler(400, "Only active claims can be completed");
        if (claim.pickup_code !== pickupCode) 
            throw new ErrorHandler(400, "Incorrect pickup code");

        //claim.status = ClaimStatus.COMPLETED;
        const completed_at = new Date();
        const result = await this.claimRepo.update(
            {id: claimId, status: ClaimStatus.CONFIRMED},
            {status: ClaimStatus.COMPLETED, completed_at}
        );
        if (!result.affected)
            throw new ErrorHandler(400, "Ony active claims can be completed");
        return { id: claimId, status: ClaimStatus.COMPLETED, completed_at};
    }

    async  cancel(recipientId: number, claimId: number) {
        return AppDataSource.transaction(async (manager) => {
        const claim = await manager.findOneBy(Claim, { id: claimId });
        if (!claim) throw new ErrorHandler(404, "Claim not found");
        if (claim.recipient_id !== recipientId) 
            throw new ErrorHandler(403, "You can only cancel your own claims");
        if (claim.status !== ClaimStatus.CONFIRMED) 
            throw new ErrorHandler(400, "Only active claims can be cancelled");

        // claim.status = ClaimStatus.CANCELLED;
        // await manager.save(claim);

        const result = await manager.update(
            Claim, {id: claimId, status: ClaimStatus.CONFIRMED},
                    {status: ClaimStatus.CANCELLED}
        );
        if (!result.affected)
            throw new ErrorHandler(400, "Only active claims can be cancelled")

        await manager
            .createQueryBuilder()
            .update(FoodListing)
            .set({ available_servings: () => `"available_servings" + :servings` })
            .where("id = :id", { id: claim.listing_id })
            .setParameter("servings", claim.servings)
            .execute();

        // A fully claimed listing becomes available again
        await manager
            .createQueryBuilder()
            .update(FoodListing)
            .set({ status: ListingStatus.AVAILABLE })
            .where("id = :id", { id: claim.listing_id })
            .andWhere("status = :full", { full: ListingStatus.FULLY_CLAIMED })
            .execute();

        return { id: claimId, status: ClaimStatus.CANCELLED};
        });
    }
}

export const claimservice = new ClaimService();