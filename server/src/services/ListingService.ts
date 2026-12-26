import { AppDataSource } from "../config/data-source";
import { FoodListing } from "../entities/FoodListing";
import { Claim } from "../entities/Claim"
import { categoryservice } from "../services/CategoryService";
import { requireString, parseId, requireInt, requireDate, queryString } from "../utils/validation";
import { ErrorHandler } from "../errors/ErrorHandler";
import { ClaimStatus, ListingStatus, UserRole } from "../utils/Enums";
import { deleteUploadedFile } from "../middlewares/upload.middleware";
import { AuthUser } from "../types/auth";


const MAX_SERVINGS = 10000;

 // Validates the pickup window
export function validateWindow(start: Date, end: Date, requireFuture: boolean): void {
  if (end <= start) 
    throw new ErrorHandler(400, "expiry_date must be after available_from");
  if (requireFuture && end <= new Date()) 
    throw new ErrorHandler(400, "The pickup window must end in the future");
}



class ListingService{
    private listingRepo = AppDataSource.getRepository(FoodListing);
    private claimRepo = AppDataSource.getRepository(Claim);
    

    async create(donorId: number, body: Record<string, unknown>, file?: Express.Multer.File){
        try {
            const title = requireString(body.title, "title", { max: 120 });
            const description = requireString(body.description, "description", {max: 2000});
            const category_id = parseId(body.category_id);
            const total_servings = requireInt(body.total_servings, "totalServings", { min: 1, max: MAX_SERVINGS });
            const available_servings = total_servings;
            const available_from = requireDate(body.available_from, "available_from");
            const expiry_date = requireDate(body.expiry_date, "expiry_date");
            const pickup_address = requireString(body.pickup_address, "pickup_address", { max: 255 });
            const donor_id = donorId;
            const status = ListingStatus.AVAILABLE;
            console.log("Status: ", status);
            validateWindow(available_from, expiry_date, true);
            await categoryservice.assertExists(category_id);

            const listing = this.listingRepo.create({ title, description, category_id, total_servings, 
                available_servings, available_from, expiry_date, pickup_address,
                image_url: file ? `/uploads/${file.filename}` : null,
                status, donor_id  });

            return await this.listingRepo.save(listing);
        } catch (err) {
            if (file) deleteUploadedFile(file.filename); // deleting orphan images
            throw err;
        }
    }

    async  listMine(donorId: number) {
        return this.listingRepo.find({ where: { donor_id : donorId }, relations: { category: true, 
            claims: { recipient: true, review: true } },  
            order: { create_date: "DESC", claims: { created_at: "DESC" } },
        });
    }

    async getById(listingId: Number, viewer : AuthUser){
        const listing = await this.listingRepo.createQueryBuilder("listing")
                                .leftJoinAndSelect("listing.category", "category")
                                .leftJoin("listing.donor", "donor")
                                .addSelect(["donor.id", "donor.name", "donor.org_name", "donor.phone"])
                                .where("listing.id = :id", { id: listingId})
                                .getOne();
        if (!listing)
            throw new ErrorHandler(404, "Food Listing not found")
        return listing;
    }

    async cancel(donorId: number, listingId: number) {
        const listing = await this.listingRepo.findOneBy({id: listingId});
        if ( !listing )
            throw new ErrorHandler( 404, "Listing not found");
        if ( listing.donor_id !== donorId )
            throw new ErrorHandler(403, "You can only cancel your own listing");
        if ( listing.status === ListingStatus.CANCELLED )
            throw new ErrorHandler(400, "Listing is already cancelled");

        // 2 Updates together
        await AppDataSource.transaction( async (manager) => {
            await manager.update( FoodListing, {id: listingId}, {status: ListingStatus.CANCELLED} );
            await manager.update( Claim, {listing_id: listingId, status: ClaimStatus.CONFIRMED},
                                    {status: ClaimStatus.CANCELLED}
            );
        });

        return {listingId, status: ListingStatus.CANCELLED  };
    }
   


    // Function called from update.
    async getOwnedListing(donorId: number, listingId: number): Promise<FoodListing>{
        const listing = await this.listingRepo.findOneBy({id: listingId });
        if (!listing)
            throw new ErrorHandler(404, "Listing not found");
        if (listing.donor_id !== donorId)
            throw new ErrorHandler(403, "You can only manage your own listings")
        return listing

    }

    // async update(donorId: number, listingId: number, body: Record<string, unknown>, file?: Express.Multer.File){
    //     try {
    //         const foodlisting = await this.getOwnedListing(donorId, listingId);
    //         if (foodlisting.status === ListingStatus.CANCELLED) {
    //             throw new ErrorHandler(400, "Cancelled listings cannot be edited");
    //         }
    //         if (body.title !== undefined) foodlisting.title = requireString(body.title, "title", { max: 120 });
    //         if (body.description !== undefined) {
    //         foodlisting.description = requireString(body.description, "description", { max: 2000 });
    //         }
    //         if (body.pickupAddress !== undefined) {
    //         foodlisting.pickup_address = requireString(body.pickupAddress, "pickupAddress", { max: 255 });
    //         }
    //         if (body.categoryId !== undefined) {
    //         const categoryId = parseId(body.categoryId);
    //         await categoryservice.assertExists(categoryId);
    //         foodlisting.category_id = categoryId;
    //         }
    //         const start = body.pickupStart !== undefined ? requireDate(body.pickupStart, "pickupStart") : foodlisting.available_from;
    //         const end = body.pickupEnd !== undefined ? requireDate(body.pickupEnd, "pickupEnd") : foodlisting.expiry_date;
    //         const endChanged = new Date(end).getTime() !== new Date(foodlisting.expiry_date).getTime();
    //         validateWindow(new Date(start), new Date(end), endChanged);
    //         foodlisting.available_from = start;
    //         foodlisting.expiry_date = end;

    //         if (body.totalServings !== undefined) {
    //         const newTotal = requireInt(body.totalServings, "totalServings", { min: 1, max: MAX_SERVINGS });
    //         const claimed = foodlisting.total_servings - foodlisting.available_servings;
    //         if (newTotal < claimed) {
    //             throw new ErrorHandler(400, `Cannot reduce servings below the ${claimed} already claimed`);
    //         }
    //         foodlisting.total_servings = newTotal;
    //         foodlisting.available_servings = newTotal - claimed;
    //         foodlisting.status = foodlisting.available_servings === 0 ? ListingStatus.FULLY_CLAIMED : ListingStatus.AVAILABLE;
    //         }
    //         let oldImage: string | null = null;
    //         if (file) {
    //         oldImage = foodlisting.image_url;
    //         foodlisting.image_url = `/uploads/${file.filename}`;
    //         }

    //         const saved = await this.listingRepo.save(foodlisting);
    //         deleteUploadedFile(oldImage);
    //         return saved;
            
    //     } catch (err) {
    //         if (file) deleteUploadedFile(file.filename); // deleting orphan images
    //         throw err;
    //     }
    // }
 
    
    async update(donorId: number, listingId: number, body: Record<string, unknown>, file?: Express.Multer.File) {
        try {
            let oldImage: string | null = null;

            const saved = await AppDataSource.transaction(async (manager) => {
            // Lock the row so claims wait until this edit finishes
            const listing = await manager.findOne(FoodListing, {
                where: { id: listingId },
                lock: { mode: "pessimistic_write" },
            });
            if (!listing) throw new ErrorHandler(404, "Listing not found");
            if (listing.donor_id !== donorId) throw new ErrorHandler(403, "You can only manage your own listings");
            if (listing.status === ListingStatus.CANCELLED) throw new ErrorHandler(400, "Cancelled listings cannot be edited");

            if (body.title !== undefined) listing.title = requireString(body.title, "title", { max: 120 });
            if (body.description !== undefined) listing.description = requireString(body.description, "description", { max: 2000 });
            if (body.pickup_address !== undefined) listing.pickup_address = requireString(body.pickup_address, "pickup_address", { max: 255 });
            if (body.category_id !== undefined) {
                const categoryId = parseId(body.category_id);
                await categoryservice.assertExists(categoryId);
                listing.category_id = categoryId;
            }

            const start = body.available_from !== undefined ? requireDate(body.available_from, "available_from") : listing.available_from;
            const end = body.expiry_date !== undefined ? requireDate(body.expiry_date, "expiry_date") : listing.expiry_date;
            validateWindow(start, end, end.getTime() !== listing.expiry_date.getTime());
            listing.available_from = start;
            listing.expiry_date = end;

            if (body.total_servings !== undefined) {
                const newTotal = requireInt(body.total_servings, "total_servings", { min: 1, max: MAX_SERVINGS });
                const claimed = listing.total_servings - listing.available_servings;
                if (newTotal < claimed) throw new ErrorHandler(400, `Cannot reduce servings below the ${claimed} already claimed`);
                listing.total_servings = newTotal;
                listing.available_servings = newTotal - claimed;
                listing.status = newTotal === claimed ? ListingStatus.FULLY_CLAIMED : ListingStatus.AVAILABLE;
            }

            if (file) {
                oldImage = listing.image_url;
                listing.image_url = `/uploads/${file.filename}`;
            }
            return manager.save(listing);
            });

            deleteUploadedFile(oldImage);   // only after the save succeeds
            return saved;
        } catch (err) {
            if (file) deleteUploadedFile(file.filename);
            throw err;
            }
        }


    async  search(query: Record<string, unknown>, viewer: AuthUser) {
        const page = Math.max(1, Number(queryString(query.page)) || 1);
        const limit = Math.min(50, Math.max(1, Number(queryString(query.limit)) || 9));

        const qb = this.listingRepo
            .createQueryBuilder("listing")
            .leftJoinAndSelect("listing.category", "category")
            .leftJoin("listing.donor", "donor")
            .addSelect(["donor.id", "donor.name", "donor.org_name"]); // only safe donor fields

        const includeInactive = viewer.role === UserRole.ADMIN && query.includeInactive === "true";
        if (!includeInactive) {
            qb.andWhere("listing.status = :status", { status: ListingStatus.AVAILABLE })
            .andWhere("listing.expiry_date > NOW()")
            .andWhere("listing.available_servings > 0");
        }

        const q = queryString(query.q);
        if (q) {
            qb.andWhere("(listing.title ILIKE :q OR listing.description ILIKE :q)", { q: `%${q}%` });
        }

        const categoryId = queryString(query.categoryId);
        if (categoryId) {
            qb.andWhere("listing.category_id = :categoryId", { categoryId: parseId(categoryId) });
        }

        const minServings = queryString(query.minServings);
        if (minServings) {
            qb.andWhere("listing.available_servings >= :minServings", {
            minServings: requireInt(minServings, "minServings", { min: 1, max: MAX_SERVINGS }),
            });
        }

        // Date range: listings whose pickup window overlaps [from, to]
        const from = queryString(query.from);
        if (from) qb.andWhere("listing.expiry_date >= :from", { from: requireDate(from, "from") });
        const to = queryString(query.to);
        if (to) {
            const toDate = requireDate(to, "to");
            if (to.length === 10) toDate.setUTCHours(23, 59, 59, 999); // "YYYY-MM-DD" = whole day
            qb.andWhere("listing.available_from <= :to", { to: toDate });
        }

        const sort = queryString(query.sort) ?? "pickup";
        if (sort === "newest") qb.orderBy("listing.create_date", "DESC");
        else if (sort === "servings") qb.orderBy("listing.available_servings", "DESC");
        else if ( sort === "pickup" ) qb.orderBy("listing.expiry_date", "ASC"); // soonest deadline first
        else throw new ErrorHandler(400, "sort must be either pickup, newest or servings");
        qb.addOrderBy("listing.id", "DESC");

        const [data, total] = await qb.skip((page - 1) * limit).take(limit).getManyAndCount();
        return { data, page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) };
    }

    async  listClaimsForListing(donorId: number, listingId: number) {
        await this.getOwnedListing(donorId, listingId);
        return this.claimRepo.find({
            where: { listing_id : listingId },
            relations: { recipient: true, review: true },
            order: { created_at: "DESC" },
        });
    }


}



export const listingservice = new ListingService();