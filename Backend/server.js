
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
    res.json({ status: "ok" });
});

app.get("/health", (req, res) => {
    res.json({ status: "ok" });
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
        await mongoose.connect(mongoUri);
        console.log("Connected to MongoDB.");
        app.listen(port, () => {
            console.log(`SIGMAGPT running at http://localhost:${port}`);
        });
    } catch {
        console.error("MongoDB connection failed. Check MONGODB_URI, database credentials, and Atlas network access.");
        process.exitCode = 1;
    }
}

startServer();
