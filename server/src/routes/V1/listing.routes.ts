import { Router } from "express";
import { listingcontroller } from "../../controllers/v1/ListingController";
import { authenticate, authorize, requireVerified } from "../../middlewares/auth.middleware"
import { UserRole } from "../../utils/Enums.js";
import { uploadListingImage } from "../../middlewares/upload.middleware";

class ListingRoutes{
    private _router = Router();

    get router(){
        return this._router;
    }

    constructor(){
        this._configure();
    }

    private _configure(){
        this._router.use(authenticate);
        //this._router.post("/", authorize(UserRole.DONOR), requireVerified, uploadListingImage, listingcontroller.create);
        this._router.post("/", authorize(UserRole.DONOR), requireVerified,  
        uploadListingImage, listingcontroller.create);
    }
}

export = new ListingRoutes().router;