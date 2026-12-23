import { Router } from "express";
import AuthRoutes from "./V1/auth.routes";
import {authenticate, authorize} from "../middlewares/auth.middleware"
import {UserRole} from "../utils/Enums"

//routers


class V1Router {
    private _router = Router();

    private _AuthRoutes = AuthRoutes;


    get router() {
        return this._router;
    }

    constructor() {
        this._configure();
    }

    private _configure() {
        this._router.use("/auth", this._AuthRoutes);

    }
}

export default new V1Router().router;
