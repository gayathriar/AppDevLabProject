import { Request, Response, NextFunction } from "express";
import ErrorHandler from "./ErrorHandler";

export class ErrorResponse {
    static defaultMethod(
        err: ErrorHandler,
        req: Request,
        res: Response,
        next: NextFunction
    ) {
        res.status(err.statusCode || 500).json({
            error: err.message,
            success: false,
        });
    }
}
