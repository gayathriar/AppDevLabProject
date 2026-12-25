import { Request, Response } from "express";
import { claimservice } from "../../services/ClaimService";
import { parseId } from "../../utils/validation"

class ClaimController{
    create =  async  (req: Request, res: Response) => {
        const claim = await claimservice.create(req.user!.id, parseId(req.params.id), req.body ?? {});
        res.status(201).json(claim);
    }

    mine = async  (req: Request, res: Response) => {
        res.json(await claimservice.listMine(req.user!.id));
    }

    complete = async (req: Request, res: Response) => {
        res.json(await claimservice.complete(req.user!.id, parseId(req.params.id), req.body ?? {}));
    }

    cancel = async (req: Request, res: Response) => {
        res.json(await claimservice.cancel(req.user!.id, parseId(req.params.id)));
    }

}

export const claimcontroller = new ClaimController();
