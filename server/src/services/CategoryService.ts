import { AppDataSource } from "../config/data-source";
import { Category } from "../entities/Category";
import { ErrorHandler } from "../errors/ErrorHandler";

class CategoryService{
    private catrepo = AppDataSource.getRepository(Category);

    async list(){
        return (await this.catrepo.find({order: {name: "ASC"}}));
    }

    async assertExists(categoryId: number): Promise<void> {
        const exists = await this.catrepo.exists({where: {id: categoryId}});
        if ( !exists ) 
            throw new ErrorHandler(400, "Category does not exist");

    }
}

export const categoryservice = new CategoryService();

