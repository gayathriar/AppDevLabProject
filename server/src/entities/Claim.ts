import {Entity, PrimaryGeneratedColumn, Column, Check, CreateDateColumn, 
    UpdateDateColumn, ManyToOne, JoinColumn, Index, OneToOne} from "typeorm";

import {User} from "./Users";
import {FoodListing} from "./FoodListing";
import {Review} from "./Review"
import {ClaimStatus} from "../utils/Enums";



@Entity( {name: "claim", synchronize: true} )
@Index(["recipient_id", "status"])
@Check(`"servings" > 0`)

export class Claim{

    @PrimaryGeneratedColumn()
    id: number;

    @Column("int")
    servings : number;

    @Column({
        type: "enum",
        enum: ClaimStatus,
        default: ClaimStatus.CONFIRMED
    })
    status: ClaimStatus;

    @Column("varchar", {length: 6, select:false})
    pickup_code: string;

    @Column("timestamptz", {nullable: true})
    completed_at: Date;

    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;

    @Index()
    @Column("int")
    listing_id: number
    @ManyToOne(() => FoodListing, (listing)=>listing.claims, {onDelete: "CASCADE"})
    @JoinColumn({name: "listing_id"})
    listing: FoodListing

    @Column("int")
    recipient_id: number
    @ManyToOne(()=> User, (user)=> user.claims, {onDelete: "CASCADE"} )
    @JoinColumn({name: "recipient_id"})
    recipient:User

    @OneToOne(()=> Review, (review) => review.claim)
        review: Review

}