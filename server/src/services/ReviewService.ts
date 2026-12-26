import { AppDataSource } from "../config/data-source";
import { Review } from "../entities/Review";
import { Claim } from "../entities/Claim";
import { ErrorHandler } from "../errors/ErrorHandler";
import { requireInt, optionalString } from "../utils/validation";
import { ClaimStatus } from "../utils/Enums";

class ReviewService{
    private reviewRepo = AppDataSource.getRepository(Review);
    private claimRepo = AppDataSource.getRepository(Claim);

    async  create(recipientId: number, claimId: number, body: Record<string, unknown>) {
        const rating = requireInt(body.rating, "rating", { min: 1, max: 5 });
        const comment = optionalString(body.comment, "comment", 1000) ?? null;

        const claim = await this.claimRepo.findOne({ where: { id: claimId }, relations: { review: true } });
        if (!claim) 
            throw new ErrorHandler(404, "Claim not found");
        if (claim.recipient_id !== recipientId) 
            throw new ErrorHandler(403, "You can only review your own pickups");
        if (claim.status !== ClaimStatus.COMPLETED) 
            throw new ErrorHandler(400, "You can only review completed pickups");
        if (claim.review) 
            throw new ErrorHandler(409, "You have already reviewed this pickup");
        const review = this.reviewRepo.create({ claim_id : claimId, rating, comment })

    return this.reviewRepo.save(review);
    }

    // Helper function to get average rating
    async  getDonorRating(donorId: number) {
        const rows = await AppDataSource.query(
            `SELECT COALESCE(AVG(r."rating"), 0)::float AS "average", COUNT(r."id")::int AS "count"
            FROM "review" r
            JOIN "claim" c ON c."id" = r."claim_id"
            JOIN "food_listing" l ON l."id" = c."listing_id"
             WHERE l."donor_id" = $1`,
            [donorId]
         );
        const row = rows[0] ?? { average: 0, count: 0 };
        return { average: Number(Number(row.average).toFixed(2)), count: Number(row.count) };
    }

    async  listReceived(donorId: number) {
        const reviews = await this.reviewRepo
            .createQueryBuilder("review")
            .innerJoinAndSelect("review.claim", "claim")
            .innerJoinAndSelect("claim.listing", "listing")
            .leftJoinAndSelect("claim.recipient", "recipient")
            .where("listing.donor_id = :donorId", { donorId })
            .orderBy("review.created_at", "DESC")
            .getMany();

        // const summary = await this.getDonorRating(donorId);
        // return { ...summary, reviews };

        const { average, count } = await this.getDonorRating(donorId);
        return { averageRating: count? average : null, count, reviews };
    }


}

export const reviewservice = new ReviewService();