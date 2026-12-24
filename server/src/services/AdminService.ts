import { AppDataSource } from "../config/data-source";
import { User } from "../entities/Users";
import { FoodListing } from "../entities/FoodListing";
import { Claim } from "../entities/Claim";
import { UserRole, VerificationStatus, ClaimStatus, ListingStatus } from "../utils/Enums";
import { FindOptionsWhere, In } from "typeorm" ;
import { queryString, requireEnum } from "../utils/validation"
import { toPublicUser } from "./AuthService";
import { ErrorHandler } from "../errors/ErrorHandler"

class AdminService{
    private  userRepo = AppDataSource.getRepository(User);
    private listingRepo = AppDataSource.getRepository(FoodListing);
    private claimRepo = AppDataSource.getRepository(Claim);


    // List users by status if status is specified
    async listUsers(query: Record<string, unknown>){
        const where: FindOptionsWhere<User> = {};
        const status = queryString(query.status);
        const role = queryString(query.role);
        if (status) where.verification_status = requireEnum(status, "status", Object.values(VerificationStatus))
        if (role) where.role = requireEnum(role, "role", Object.values(UserRole));
        const users = await this.userRepo.find({where, order:{create_date: "DESC"}});
        return users.map(toPublicUser);
    }
    // To update verification status (by admin)
    async setVerification(userId : number, body : Record<string, unknown>){
        const status = requireEnum(body.status, "status", 
            [VerificationStatus.APPROVED, VerificationStatus.REJECTED] as const);
        
        const user = await this.userRepo.findOneBy({id: userId});
        if (!user)
            throw new ErrorHandler(404, "User not found");
        if ( user.role === UserRole.ADMIN)
            throw new ErrorHandler(400, "Admin account cannot be changed")

        user.verification_status = status;
        return (toPublicUser(await this.userRepo.save(user)));
    }

    async getStats() {
        const [donors,
            recipients,
            pendingVerifications,
            totalListings,
            activeListings,
            activeClaims,
            completedPickups,
            servingsRow,] = 
            await Promise.all([
                this.userRepo.countBy({ role: UserRole.DONOR }),
                this.userRepo.countBy({ role: UserRole.RECIPIENT }),
                this.userRepo.countBy({ verification_status: VerificationStatus.PENDING,
                            role: In([UserRole.DONOR, UserRole.RECIPIENT]),
                }),
                this.listingRepo.count(),
                this.listingRepo.createQueryBuilder("listing")
                .where("listing.status = :status", { status: ListingStatus.AVAILABLE })
                .andWhere("listing.expiry_date > NOW()")
                .getCount(),
                this.claimRepo.countBy({ status: ClaimStatus.CONFIRMED }),
                this.claimRepo.countBy({ status: ClaimStatus.COMPLETED }),
                this.claimRepo.createQueryBuilder("claim")
                .select(`COALESCE(SUM("claim"."servings"), 0)`, "total")
                .where("claim.status = :status", { status: ClaimStatus.COMPLETED })
                .getRawOne<{ total: string }>(),
            ]);

        return {
            donors,
            recipients,
            pendingVerifications,
            totalListings,
            activeListings,
            activeClaims,
            completedPickups,
            servingsRedistributed: Number(servingsRow?.total ?? 0),
        };
    }



}

export const adminservice = new AdminService();


