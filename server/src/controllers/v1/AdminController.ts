import { Request, Response } from "express";
import { adminservice } from "../../services/AdminService";
import { parseId } from "../../utils/validation"

class AdminController{
    listUsers = async (req: Request, res: Response) => {
        res.json( await adminservice.listUsers(req.query as Record<string, unknown>))};
    
    setVerification = async (req: Request, res: Response) => {
        res.json( await adminservice.setVerification(parseId(req.params.id), req.body??{}))};

    getStats = async (req: Request, res: Response) => {
        res.json( await adminservice.getStats())
    }
}

export const admincontroller = new AdminController();