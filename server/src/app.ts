import express, { Application, Request, Response } from "express";
import cors from "cors";
//import { errorResponse, notFound } from "./errors/ErrorResponse";
import V1Router from "./routes/V1Router";
import { UPLOAD_DIR } from "../src/middlewares/upload.middleware";
import { errorResponse, notFound } from "../src/middlewares/error.middleware";

class App {
    public app: Application;

    constructor() {
        this.app = express();
        this.initializeMiddlewares();
        this.initializeRoutes();
        this.initializeErrorHandling();
    }

    private initializeMiddlewares(): void {
        this.app.use(express.json());
        this.app.use(cors());
    }

    private initializeRoutes(): void {
        this.app.post("/test", (req: Request, res: Response) => {
            console.log(req.body);
            res.send("ok");
        });
        this.app.use("/uploads", express.static(UPLOAD_DIR));
        this.app.use("/api/v1", V1Router);
    }

    private initializeErrorHandling(): void {
        this.app.use(notFound);
        this.app.use(errorResponse);
    }
}

export default new App().app;