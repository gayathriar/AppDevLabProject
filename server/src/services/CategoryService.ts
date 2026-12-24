import { AppDataSource } from "../config/data-source";
import { Category } from "../entities/Category"

class CategoryService{
    private catrepo = AppDataSource.getRepository(Category);

    async list(){
        return (await this.catrepo.find({order: {name: "ASC"}}));
    }
}

export const categoryservice = new CategoryService();
