import { UserRole, VerificationStatus } from "../utils/Enums";

/** The authenticated user attached to req.user by the authenticate middleware. */
export interface AuthUser {
  id: number;
  name: string;
  role: UserRole;
  verificationStatus: VerificationStatus;
}
