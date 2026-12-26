import { Router } from "express";
import AuthRoutes from "./V1/auth.routes";
import CategoryRoutes from "./V1/category.routes";
import AdminRoutes from "./V1/admin.routes";
import ListingRoutes from "./V1/listing.routes";
import ClaimRoutes from "./V1/claim.routes";
import ReviewRoutes from "./V1/review.routes";


//routers


class V1Router {
    private _router = Router();

    private _AuthRoutes = AuthRoutes;
    private _CategoryRoutes = CategoryRoutes;
    private _AdminRoutes = AdminRoutes;
    private _ListingRoutes = ListingRoutes;
    private _ClaimRoutes = ClaimRoutes;
    private _ReviewRoutes = ReviewRoutes;

    get router() {
        return this._router;
    }

    constructor() {
        this._configure();
    }

    private _configure() {
        this._router.use("/auth", this._AuthRoutes);
        this._router.use("/categories", this._CategoryRoutes);
        this._router.use("/admin", this._AdminRoutes);
        this._router.use("/listings", this._ListingRoutes);
        this._router.use("/claims", this._ClaimRoutes);
        this._router.use("/reviews", this._ReviewRoutes);
    }
}

export default new V1Router().router;
