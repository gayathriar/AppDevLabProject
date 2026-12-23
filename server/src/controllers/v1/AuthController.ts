import {Request, Response} from "express";
import  {authservice} from "../../services/AuthService"

export class AuthController {
    register = async (req: Request, res: Response) => {
        const result = await authservice.register(req.body ?? {});
        res.status(201).json(result);
    }
    login = async ( req: Request, res: Response) => {
        const result = await authservice.login(req.body?.email, req.body?.password)
        res.status(200).json(result);
    }
    me = async ( req: Request, res: Response) => {
        res.json(await authservice.me(req.user!.id));
    }
}

export const authcontroller = new AuthController();