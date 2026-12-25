import { listingservice } from "../../services/ListingService";
import { Request, Response } from "express"
import { parseId } from "../../utils/validation"

class ListingController{
    create = async (req: Request, res: Response) => {
        const listing = await listingservice.create(req.user!.id, req.body ?? {}, req.file);
        res.status(201).json(listing);
    }

    mine = async (req: Request, res: Response) => {
        const myListing = await listingservice.listMine(req.user!.id);
        res.json(myListing);
    }

    getById = async (req: Request, res: Response) => {
        res.json(await listingservice.getById(parseId(req.params.id), req.user!));
    }
    cancel = async (req: Request, res: Response) => {
        res.json(await listingservice.cancel(req.user!.id, parseId(req.params.id)));
    }
    update = async (req: Request, res: Response) => {
        res.json(await listingservice.update(req.user!.id, parseId(req.params.id), req.body ?? {}, req.file))
    }

    search = async (req: Request, res: Response) => {
        res.json(await listingservice.search(req.query as Record<string, unknown>, req.user!));
    }

    claims = async (req: Request, res: Response) => {
        res.json(await listingservice.listClaimsForListing(req.user!.id, parseId(req.params.id)));
    }
    
}

export const listingcontroller = new ListingController();