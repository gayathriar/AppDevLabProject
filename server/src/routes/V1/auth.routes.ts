import {Router} from "express";
import {authcontroller} from "../../controllers/v1/AuthController"
import {authenticate} from "../../middlewares/auth.middleware"

class AuthRoutes{
    private _router = Router();

    get router(){
        return this._router;
    }

    constructor(){
        this._configure();
    }

    private _configure(){
        this._router.post("/register", authcontroller.register);
        this._router.post("/login", authcontroller.login);
        this._router.get("/me", authenticate, authcontroller.me);
       
    }
}

export = new AuthRoutes().router;