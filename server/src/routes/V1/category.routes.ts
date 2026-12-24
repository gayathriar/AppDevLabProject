import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware"
import { categorycontroller } from "../../controllers/v1/CategoryController"

class CategoryRoutes{
    private _router = Router();

    get router(){
        return this._router;
    }
    constructor(){
        this._configure();
    }
    private _configure(){
        this._router.get("/", authenticate, categorycontroller.list )
    }
}

export  = new CategoryRoutes().router;