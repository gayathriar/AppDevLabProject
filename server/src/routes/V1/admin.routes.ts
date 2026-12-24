import { Router } from "express";
import { admincontroller } from "../../controllers/v1/AdminController"
import { authenticate, authorize } from "../../middlewares/auth.middleware"
import { UserRole } from "../../utils/Enums"

class AdminRoutes{
    private _router = Router();

    get router(){
        return this._router;
    }

    constructor(){
        this._configure();
    }

    private _configure(){
        this.router.use(authenticate, authorize(UserRole.ADMIN));
        this._router.get("/users", admincontroller.listUsers);
        this._router.patch("/users/:id/verification", admincontroller.setVerification);
        this._router.get("/stats", admincontroller.getStats);    
    }
}

export = new AdminRoutes().router;