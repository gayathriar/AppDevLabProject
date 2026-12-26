import { Router } from "express";
import { authenticate, authorize } from "../../middlewares/auth.middleware";
import { reviewcontroller } from "../../controllers/v1/ReviewController";
import { UserRole } from  "../../utils/Enums";

class ReviewRoutes{
    private _router = Router();

    get router(){
        return this._router;
    }

    constructor(){
        this._configure();
    }

    private _configure(){
        this._router.get("/received", authenticate, authorize(UserRole.DONOR), reviewcontroller.received);

    }
}

export = new ReviewRoutes().router;