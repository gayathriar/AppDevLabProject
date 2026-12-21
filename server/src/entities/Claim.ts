import {Entity, PrimaryGeneratedColumn, Column, Check, CreateDateColumn, 
    UpdateDateColumn, ManyToOne, JoinColumn} from "typeorm";

import {User} from "./Users"

export enum ClaimStatus { "CONFIRMED", "COMPLETED", "CANCELLED"}

@Entity( {name: "claim", synchronize: true} )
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
pickupcode: string;

@Column("timestamptz")
completed_at: Date;

@CreateDateColumn()
created_at: Date;

@UpdateDateColumn()
updated_at: Date;

@Column("int")
recipient_id: number
@ManyToOne(()=> User, (user)=> user.claims )
@JoinColumn({name: "recipient_id"})
recipient:User


}