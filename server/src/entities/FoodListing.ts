import {Entity, PrimaryGeneratedColumn, Column, Check, 
    UpdateDateColumn, CreateDateColumn,
    ManyToOne, JoinColumn, OneToMany, Index } from "typeorm";
import {User} from "./Users";
import { Category } from "./Category";
import {Claim} from "./Claim"
import {ListingStatus} from "../utils/Enums";


@Entity({name: "food_listing", synchronize: true})
@Index(["status", "expiry_date"])

@Check(`"total_servings" > 0`)
@Check(`"available_servings" >= 0 and  "available_servings" <= "total_servings"`)
@Check(`"expiry_date" > "available_from"`)

export class FoodListing{
    @PrimaryGeneratedColumn()
    id: number;

    @Column("varchar", {length: 120})
    title: string;

    @Column("text")
    description: string;

    @Index()
    @Column("int")
    donor_id: number
    @ManyToOne(()=> User, (users) => users.listings, {onDelete: "CASCADE"})
    @JoinColumn({name: "donor_id"})
    donor: User;

    @Index()
    @Column("int")
    category_id: number
    @ManyToOne(() => Category, (category) => category.listings, {onDelete: "CASCADE"})
    @JoinColumn({name: "category_id"})
    category: Category;

  
    @Column("int")
    total_servings: number;

    @Column("int")
    available_servings: number;

    @Column("timestamptz")
    available_from: Date;

    @Column("timestamptz")
    expiry_date: Date;

    @Column("varchar", {length: 255 })
    pickup_address: string;

    @Column({ type: "varchar", length: 255, nullable: true })
    image_url: string | null;

    @Column({type: "enum", enum: ListingStatus, default: ListingStatus.AVAILABLE})
    status : ListingStatus;

    @CreateDateColumn()
    create_date: Date;

    @UpdateDateColumn()
    update_date: Date;
   
    @OneToMany(() => Claim, (claim) => claim.listing)
    claims: Claim[]
};

