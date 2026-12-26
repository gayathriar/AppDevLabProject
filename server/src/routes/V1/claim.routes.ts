import { Router } from "express";
import { claimcontroller } from "../../controllers/v1/ClaimController";
import { reviewcontroller } from "../../controllers/v1/ReviewController";

import { authenticate, authorize, requireVerified } from "../../middlewares/auth.middleware";
import { UserRole } from "../../utils/Enums";
 
class ClaimRoutes{ 
    private _router = Router();

    get router(){
        return this._router;
    }
    constructor(){
        this._configure(); 
    }
    private _configure(){
        this._router.use(authenticate);

        this._router.get("/mine", authorize(UserRole.RECIPIENT), claimcontroller.mine);
        this._router.post("/:id/complete", authorize(UserRole.DONOR), requireVerified, claimcontroller.complete);
        this._router.patch("/:id/cancel", authorize(UserRole.RECIPIENT), claimcontroller.cancel);
        this.router.post("/:id/review", authorize(UserRole.RECIPIENT), reviewcontroller.create);
    }
}

export  = new ClaimRoutes().router;