import "reflect-metadata";
import bcrypt from "bcrypt";
import  { AppDataSource } from "../config/data-source"; 
import {env} from "../config/env";
import {User} from "../entities/Users";
import {Category} from "../entities/Category";
import {FoodListing} from "../entities/FoodListing";
import {Claim} from "../entities/Claim";
import {UserRole, VerificationStatus} from "../utils/Enums";

const DEMO_PASSWORD = "DemoPassword123!"

const CATEGORIES = [
    {name: "Cooked meals", description: "Prepared hot meals"},
    {name: "Bakery", description: "Bread, cakes, pastries"},
    {name: "Packaged Food", description: "Sealed, shelf stable items"},
    {name: "Vegetables & Fruits", description: "Fresh Produce"},
    {name: "Dairy", description: " Milk, curd, paneer, Butter, Ghee"},
    {name: "Grocery", description: " Dry Grocery - rice, dhal, oil"},
    {name: "Beverages", description: "Juices, Soft Drinks"},
    {name: "Snacks", description: "Biscuits, savories, chips"},
    {name: "Dessert", description: "Ice Cream, sweets"}
];

async function createUserIfMissing(data: Partial<User> & {email:string}, password:string): Promise<User>{
    const userrepo = AppDataSource.getRepository(User);
    const exists = await userrepo.findOneBy({email: data.email})
    if (exists){
        console.log(` - User Exists : ${data.email}`);
        return exists;
    }
    const user = await userrepo.save(userrepo.create({...data, password : await bcrypt.hash(password, 10) }));
    console.log(` + user created: ${data.email} (${data.role})`);
    return user;
}

async function seed(): Promise<void>{
    await AppDataSource.initialize();

    await createUserIfMissing({ name: "Platform Admin", email: env.admin.email.toLowerCase(), role: UserRole.ADMIN, verification_status: VerificationStatus.APPROVED
        },
        env.admin.password
    )

    const donor =  await createUserIfMissing({name: "AnnaLakshmi", email: "donor@annasethu.test", role: UserRole.DONOR,org_name: "AnnaLakshmi",
        phone: "441234567", address: "6 Mayor Ramanathan Salai, Chetpet, Chennai", verification_status: VerificationStatus.APPROVED
        },
        DEMO_PASSWORD
    )

    const recipient =  await createUserIfMissing({name: "Udhavum Karangal", email: "recipient@annasethu.test", 
        role: UserRole.RECIPIENT, org_name: "Udhavum Karangal", phone: "4498765432", address: "460, NSK Nagar, Arumbakkam, Chennai",
        verification_status: VerificationStatus.APPROVED },
        DEMO_PASSWORD
    )

    await createUserIfMissing({ name: "Akshaya Foundation", email: "akshaya@annasethu.test", role: UserRole.RECIPIENT,
        org_name: "Akshaya Foundation", phone: "443456789", address: "40, Gandhi Nagar, Adyar",
        verification_status: VerificationStatus.PENDING  },
        DEMO_PASSWORD
    )

    await createUserIfMissing({name: "GuruRayar Caterers", email: "Guru@annasethu.test", role: UserRole.DONOR,org_name: "AnnaLakshmi",
        phone: "4433224455", address: "10 Koil Street, Triplicane, Chennai", verification_status: VerificationStatus.PENDING
        },
        DEMO_PASSWORD
    )

    const catrepo = AppDataSource.getRepository(Category);
    for (const  cat of CATEGORIES){
        if (!(await catrepo.findOneBy({name: cat.name}))){
            await catrepo.save(catrepo.create(cat));
            console.log(` + Category: ${cat.name}`);

        }
    }

    console.log("\n Done. Demo begins:");
    console.log(`Admin:     ${env.admin.email}/${env.admin.password}`);
    console.log(`Donor:     donor@annasethu.test/${DEMO_PASSWORD}`);
    console.log(`Recipient: recipient@annasethu.test/${DEMO_PASSWORD}`);
    console.log(`Pending:   akshaya@annasethu.test, Guru@annasethu.test / ${DEMO_PASSWORD}`);
    await AppDataSource.destroy();
}
    

seed().catch(async (err) => {
    console.error("Seed Failed:", err);
    if (AppDataSource.isInitialized) await AppDataSource.destroy();
    process.exit(1);
})
