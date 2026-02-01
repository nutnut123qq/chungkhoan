import { parseEnvString, parseEnvInt, parseEnvMs } from "./utils";

export const envConfig = () => ({
    // is production
    isProduction: parseEnvString(
        "NODE_ENV",
        "development") === "production",
    // MongoDB primary connection
    databases: {
        mongoose: {
            primary: {
                host: parseEnvString("MONGODB_HOST", "localhost"),
                port: parseEnvInt("MONGODB_PORT", 27017),
                username: parseEnvString("MONGODB_USERNAME", ""),
                password: parseEnvString("MONGODB_PASSWORD", ""),
                dbName: parseEnvString("MONGODB_DB_NAME", "tedo"),
            },
            stock: {
                host: parseEnvString("MONGODB_STOCK_HOST", "localhost"),
                port: parseEnvInt("MONGODB_STOCK_PORT", 27017),
                username: parseEnvString("MONGODB_STOCK_USERNAME", ""),
                password: parseEnvString("MONGODB_STOCK_PASSWORD", ""),
                dbName: parseEnvString("MONGODB_STOCK_DB_NAME", "tedo_stock"),
            },
        },
    },
    // JWT
    jwt: {
        secret: parseEnvString("JWT_SECRET", "stock-investment-secret-change-in-production"),
        accessExpiresIn: parseEnvMs("JWT_ACCESS_EXPIRES", "15m"),
        refreshExpiresIn: parseEnvMs("JWT_REFRESH_EXPIRES", "7d"),
    },
    // Email (Nodemailer)
    email: {
        host: parseEnvString("EMAIL_HOST", "smtp.gmail.com"),
        port: parseEnvInt("EMAIL_PORT", 587),
        user: parseEnvString("EMAIL_USER", ""),
        password: parseEnvString("EMAIL_PASSWORD", ""),
        from: parseEnvString("EMAIL_FROM", "noreply@stock-assistant.local"),
    },
    // Gemini AI
    gemini: {
        apiKey: parseEnvString("GEMINI_API_KEY", ""),
    },
})
