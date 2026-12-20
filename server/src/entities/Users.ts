import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from "typeorm";

export enum UserRole{
    ADMIN = "ADMIN",
    DONOR = "DONOR",
    RECIPIENT = "RECIPIENT"
}

export enum VerificationStatus{
    PENDING = "PENDING",
    APPROVED = "APPROVED",
    REJECTED = "REJECTED"
}

@Entity({name: "users", synchronize: true})
export class User {
    @PrimaryGeneratedColumn()
    id: number

    @Column("varchar", {length:100, nullable:false})
    name: string

    @Column("varchar", {length:255, unique:true})
    email: string

    @Column("varchar", {length:255, select: false})
    password: string

    @Column({
        type: "enum",
        enum: UserRole,
        default: UserRole.DONOR
    })
    role: UserRole

    @Column("varchar", {length:150, nullable:true})
    org_name: string

    @Column("varchar", {length:10, nullable:true})
    phone: string

    @Column("varchar", {length:255, nullable:true})
    address: string

    @Column({
        type: "enum",
        enum: VerificationStatus,
        default: VerificationStatus.PENDING
    })
    verification_status: VerificationStatus

    @CreateDateColumn({type: "timestamptz"})
    create_date: Date

    @UpdateDateColumn({type: "timestamptz"})
    update_date: Date
}