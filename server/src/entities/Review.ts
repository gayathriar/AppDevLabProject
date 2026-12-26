import { Entity, PrimaryGeneratedColumn, Column, Check, CreateDateColumn, OneToOne, JoinColumn } from "typeorm";

import { Claim } from "./Claim";

@Entity( {name: "review", synchronize: true} )
@Check(`"rating" >= 1 and "rating" <= 5`)

export class Review{

    @PrimaryGeneratedColumn()
    id: number;

    @Column("int")
    rating: number;

    @Column("text", {nullable:true})
    comment: string | null;

    @CreateDateColumn()
    created_at: Date;

    @Column("int")
    claim_id: number
    @OneToOne(()=> Claim, (claim) => claim.review, {onDelete: "CASCADE"})
    @JoinColumn({name: "claim_id"})
    claim: Claim;

}
