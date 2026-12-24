export enum UserRole{
    ADMIN = "ADMIN",
    DONOR = "DONOR",
    RECIPIENT = "RECIPIENT"
};

export enum VerificationStatus{
    PENDING = "PENDING",
    APPROVED = "APPROVED",
    REJECTED = "REJECTED"
};

export enum ListingStatus{ 
    AVAILABLE = "AVAILABLE", 
    FULLY_CLAIMED = "FULLY CLAIMED",
    CANCELLED = "CANCELLED" 
};

export enum ClaimStatus { 
    CONFIRMED = "CONFIRMED", 
    COMPLETED = "COMPLETED", 
    CANCELLED = "CANCELLED"
};