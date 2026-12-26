import { reviewservice } from "../../services/ReviewService";
import { Request, Response } from "express";
import { parseId } from "../../utils/validation";

class ReviewController {
    create =  async  (req: Request, res: Response) => {
        const review = await reviewservice.create(req.user!.id, parseId(req.params.id), req.body ?? {});
        res.status(201).json(review);
    }

    received =  async  (req: Request, res: Response) => {
        res.json(await reviewservice.listReceived(req.user!.id));
    }


}

export const reviewcontroller = new ReviewController();