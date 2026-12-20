import {DataSource} from "typeorm";
import { User } from "../entities/Users"

export const AppDataSource = new DataSource({
    type: "postgres",
    host: "localhost",
    port: 5432,
    username: "postgres",
    password: "root",
    database: "annasethu",
    synchronize: true,
    logging: true,
    entities: [User],
    subscribers: [],
    migrations: [],
})