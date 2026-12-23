import bcrypt from "bcrypt"
import {env} from "../config/env";
import {User} from "../entities/Users";
import jwt from "jsonwebtoken";
import {AppDataSource} from "../config/data-source";
import {ErrorHandler} from "../errors/ErrorHandler";
import { UserRole, VerificationStatus } from "../utils/Enums";

// Helper function to send user to client
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface RegisterInput{
    name?: string;
    email?: string;
    password?: string;
    role?: string;
    org_name?: string;
    phone?: string;
    address?: string;
}

export function toPublicUser(user: User){
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        org_name: user.org_name,
        phone: user.phone,
        address: user.address,
        verification_status: user.verification_status,
        create_date: user.create_date,
        update_date: user.update_date
    };
} 

class AuthService{
    private userRepo = AppDataSource.getRepository(User);

    private signToken(user: User): string{
        return jwt.sign({role: user.role}, env.jwtSecret, {
            subject: String(user.id),
            expiresIn: env.jwtExpiresIn as jwt.SignOptions["expiresIn"],
        });

    }

    async register(input: RegisterInput){
        const {password, role} = input;
        const name = String(input.name ?? "").trim();
        const email = String(input.email ?? "").trim().toLowerCase();
        const org_name = String(input.org_name ?? "").trim();

        if (!name || !email || !org_name){
            throw new ErrorHandler(400, "name, email and org_name are required");
        }
        if (!EMAIL_PATTERN.test(email)){
            throw new ErrorHandler(400, "Email is not valid");
        }
        if (typeof password !== "string" || password.length < 8){
            throw new ErrorHandler(400, "Password must be of 8 characters");
        }
        if ( role != UserRole.DONOR && role != UserRole.RECIPIENT){
            throw new ErrorHandler(400, "Role must be DONOR or RECIPIENT")
        }
        if (await this.userRepo.findOneBy({email})){
            throw new ErrorHandler(409, "An account with this email already exists")
        }
        const user = this.userRepo.create({name, email, org_name, role,
            phone: input.phone,
            address: input.address,
            password: await bcrypt.hash(password, 10),
            verification_status: VerificationStatus.PENDING;
         });
        await this.userRepo.save(user);

        return {token: this.signToken(user), user: toPublicUser(user)};

    }
    async login(emailInput?: string, passwordInput?: string){
        const email = String(emailInput ?? "").trim().toLowerCase();
        
        if (!email || !passwordInput || typeof passwordInput != "string"){
            throw new ErrorHandler(400, "Email and Password are required")
        }
        const user = await this.userRepo.createQueryBuilder("user").addSelect("user.password")
                        .where("user.email = :email", {email})
                        .getOne();
        if (!user || !(await bcrypt.compare(passwordInput, user.password))){
            throw new ErrorHandler(401, "Invalid email or password");
        }
       return {token: this.signToken(user), user: toPublicUser(user)}; 
    }

    async me(userId: number){
        const user = await this.userRepo.findOneBy({id: userId});
        if (!user){
            throw new ErrorHandler(404, "User Not Found")
        }
        return { user: toPublicUser(user)};

    }

}

export const authservice = new AuthService();

