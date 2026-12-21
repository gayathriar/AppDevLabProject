import {config} from "dotenv";
import app from "./app";
import {AppDataSource} from "./config/data-source";


// Environment Configuration

config({path: `./environments/.env.${process.env.NODE_ENV}`});


AppDataSource.initialize().then(async () => {
    console.log("DB Connection successful");
    const query = await AppDataSource.query("select now()");
    console.log(query);
    app.listen(8080, () => {
    console.log("Server is running in port 8080")
    })
})
.catch((error) => console.log("Error in DB Connection", error));
