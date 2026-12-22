import express, { Application, Request, Response } from "express";
import cors from "cors";
import { ErrorResponse } from "./errors/ErrorResponse";
import V1Router from "./routes/V1Router";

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

        this.app.use("/api/v1", V1Router);
    }

    private initializeErrorHandling(): void {
        // Triggered last after the middleware and routers
        this.app.use(ErrorResponse.defaultMethod);
    }
}

export default new App().app;