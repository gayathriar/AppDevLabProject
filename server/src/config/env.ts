import {config} from "dotenv"
config({ path: `./environments/.env.${process.env.NODE_ENV || "staging"}` });


function required(name:string): string{
    const value = process.env[name];
    if (value === undefined || value.trim() === ""){
        throw new Error(`Missing required environment variable: ${name} (check ./environments/.env.${process.env.NODE_ENV})`);
    }
    return value;
}

function optional(name:string, defvalue:string): string{
    const value = process.env[name];
    return (value === undefined || value.trim() === "") ? defvalue : value;
}

export const env = {
    port: Number(optional("PORT", "8080")),
    jwtSecret : required("JWT_SECRET"),
    jwtExpiresIn : optional("JWT_EXPIRES_IN", "1d"),
    admin:{
        email: optional("ADMIN_EMAIL", "admin@annasethu.local"),
        password: optional("ADMIN_PASSWORD", "Admin123!")
    },
    db: {
        host: required("POSTGRES_HOSTNAME"),
        port: Number(optional("POSTGRES_PORT", "5432")),
        user: required("POSTGRES_USERNAME"),
        password: required("POSTGRES_PASSWORD"),
        name: required("POSTGRES_DATABASE")
    }

}
