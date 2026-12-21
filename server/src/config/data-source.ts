import {config} from "dotenv";
config({ path: `./environments/.env.${process.env.NODE_ENV || "staging"}` });
import {DataSource} from "typeorm";
import { User } from "../entities/Users";
import {Category} from "../entities/Category";
import {FoodListing} from "../entities/FoodListing";
import {Claim} from "../entities/Claim"
import {Review} from "../entities/Review"

export const AppDataSource = new DataSource({
    type: "postgres",
    host: process.env.POSTGRES_HOSTNAME,
    port: parseInt(process.env.POSTGRES_PORT || '5432', 10),
    username: process.env.POSTGRES_USERNAME,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DATABASE,
    synchronize: true,
    logging: true,
    entities: [User, Category, FoodListing, Claim, Review],
    subscribers: [],
    migrations: [],
});