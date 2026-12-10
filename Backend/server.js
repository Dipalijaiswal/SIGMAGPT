
import { GoogleGenAI } from "@google/genai";
import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import Chat from "./models/Chat.js";

if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing from the Backend/.env file.");
}

const app = express();
const port = Number(process.env.PORT) || 3000;
const mongoUri = process.env.MONGODB_URI;
const mongoDatabase = process.env.MONGODB_DB_NAME || "sigmagpt";
const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean);
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});

if (!mongoUri || mongoUri.includes("<db_password>")) {
    throw new Error("Set a valid MONGODB_URI in Backend/.env, replacing any password placeholder.");
}

app.use(cors({
    origin(origin, callback) {
        callback(null, !origin || allowedOrigins.includes(origin));
    },
}));
app.use(express.json());

app.get("/", (req, res) => {
    const connected = mongoose.connection.readyState === 1;
    res.status(connected ? 200 : 503).json({
        status: connected ? "ok" : "unavailable",
        database: connected ? "connected" : "disconnected",
    });
});

app.get("/health", (req, res) => {
    const connected = mongoose.connection.readyState === 1;
    res.status(connected ? 200 : 503).json({
        status: connected ? "ok" : "unavailable",
        database: connected ? "connected" : "disconnected",
    });
});

app.post("/api/chat", async (req, res) => {
    const prompt = typeof req.body.prompt === "string" ? req.body.prompt.trim() : "";

    if (!prompt) {
        return res.status(400).json({ error: "Prompt is required." });
    }

    let response;
    try {
        response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: prompt,
        });
    } catch (error) {
        console.error("Gemini error:", error);
        return res.status(502).json({ error: "Gemini request failed." });
    }

    try {
        await Chat.create({ prompt, response: response.text ?? "" });
        return res.json({ text: response.text });
    } catch (error) {
        console.error("Chat history save failed:", error.message);
        return res.status(500).json({ error: "Response generated, but could not save chat history." });
    }
});

async function startServer() {
    try {
        await mongoose.connect(mongoUri, { dbName: mongoDatabase });
        console.log(`Connected to MongoDB database "${mongoDatabase}".`);
        app.listen(port, () => {
            console.log(`SIGMAGPT running at http://localhost:${port}`);
        });
    } catch (error) {
        const codes = new Set();
        const servers = error?.reason?.servers;
        if (servers && typeof servers.values === "function") {
            for (const server of servers.values()) {
                let cause = server.error;
                for (let depth = 0; cause && depth < 4; depth += 1, cause = cause.cause) {
                    if (cause.code) codes.add(cause.code);
                }
            }
        }
        if (error?.code) codes.add(error.code);

        const codeSummary = codes.size ? ` (${Array.from(codes).join(", ")})` : "";
        console.error(`MongoDB connection failed: ${error?.name || "UnknownError"}${codeSummary}.`);
        console.error("Check MONGODB_URI, URL-encode special characters in credentials, and verify Atlas network access.");
        process.exitCode = 1;
    }
}

startServer();
