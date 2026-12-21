import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { FoodListing } from "./FoodListing";


@Entity({name: "category", synchronize: true})

export class Category{

    @PrimaryGeneratedColumn()
    id: number;

    @Column("varchar", {length:60, unique:true})
    name: string;
    
    @Column("varchar", {length:255, nullable:true})
    description: string;

    @OneToMany(()=> FoodListing, (listing) => listing.category)
    listings: FoodListing[];
};

