import { AppDataSource } from "../config/data-source";
import { FoodListing } from "../entities/FoodListing";
import { categoryservice } from "../services/CategoryService";
import { requireString, parseId, requireInt, requireDate } from "../utils/validation";
import { ErrorHandler } from "../errors/ErrorHandler";
import { ListingStatus } from "../utils/Enums";
import { deleteUploadedFile } from "../middlewares/upload.middleware";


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
}

export const listingservice = new ListingService();