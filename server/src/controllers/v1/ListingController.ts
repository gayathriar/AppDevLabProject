import { listingservice } from "../../services/ListingService";
import { Request, Response } from "express"

class ListingController{
    create = async (req: Request, res: Response) => {
        const listing = await listingservice.create(req.user!.id, req.body ?? {}, req.file);
        res.status(201).json(listing);
    }

}

export const listingcontroller = new ListingController();