import {categoryservice} from "../../services/CategoryService";
import { Request, Response } from "express";

class CategoryController{
    list = async(req: Request, res: Response) => {
        res.json(await categoryservice.list());
    }
}

export const categorycontroller = new CategoryController();