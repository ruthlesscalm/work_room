import dotenv from "dotenv";
dotenv.config();

interface Config {
    port: number;
    dataBaseUrl: string;
    accessTokenSecret: string;
    refreshTokenSecret: string;
}

const port = Number(process.env.PORT);

if(!Number.isInteger(port) || port < 1 || port > 65535){
    throw new Error("Invalid Port value, Must be an Integer between 1 and 65535")
}

const dataBaseUrl = process.env.DATABASE_URL;

if(!dataBaseUrl){
    throw new Error("Database URL cannot be empty");
}

const accessTokenSecret = process.env.ACCESS_TOKEN_SECRET;

if(!accessTokenSecret){
    throw new Error("JWT Access Secret cannot be empty");
}

const refreshTokenSecret = process.env.REFRESH_TOKEN_SECRET;

if(!refreshTokenSecret){
    throw new Error("JWT Refresh Secret cannot be empty");
}

const cfg = {
    port: port,
    dataBaseUrl: dataBaseUrl,
    accessTokenSecret: accessTokenSecret,
    refreshTokenSecret: refreshTokenSecret,
} as const satisfies Config;

export default cfg;
