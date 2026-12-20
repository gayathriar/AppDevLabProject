import app from "./app"
import {AppDataSource} from "./config/data-source"
const PORT = 8080;


AppDataSource.initialize().then(async () => {
    console.log("DB Connection successful");
    const query = await AppDataSource.query("select now()");
    console.log(query);
    app.listen(PORT, () => {
    console.log("Server is running in port 8080")
    })
})
.catch((error) => console.log("Error in DB Connection", error));
