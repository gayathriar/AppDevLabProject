import {DataSource} from "typeorm";
import { User } from "../entities/Users";
import {Category} from "../entities/Category";
import {FoodListing} from "../entities/FoodListing";
import {Claim} from "../entities/Claim"
import {Review} from "../entities/Review"
import {env} from "./env"

export const AppDataSource = new DataSource({
    type: "postgres",
    host: env.db.host,
    port: env.db.port,
    username: env.db.user,
    password: env.db.password,
    database: env.db.name,
    synchronize: true,
    logging: false,
    entities: [User, Category, FoodListing, Claim, Review],
    subscribers: [],
    migrations: [],
});