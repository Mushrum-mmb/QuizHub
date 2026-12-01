
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { getDemoResponse } from "./demoResponses.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const GEMINI_MODEL =
  process.env.GEMINI_MODEL || "gemini-3.8-flash";

app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Kiểm tra API key
if (!process.env.GEMINI_API_KEY) {
  console.error("Missing GEMINI_API_KEY in .env");
  process.exit(1);
}

// Khởi tạo Gemini
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// Kiểm tra backend
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "QuizHub AI Backend is running",
  });
});

// API thử nghiệm Gemini
app.post("/api/ai/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.length > 6000
    ) {
      return res.status(400).json({
        success: false,
        message: "Message không hợp lệ.",
      });
    }

    // DEMO MODE: không gọi Gemini
    if (process.env.AI_DEMO_MODE === "true") {
      return res.json({
        success: true,
        mode: "demo",
        reply: getDemoResponse(message),
      });
    }

    // LIVE MODE: gọi Gemini thật
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: message,
    });

    return res.json({
      success: true,
      mode: "live",
      reply: response.text || "AI không trả về nội dung.",
    });

  } catch (error) {
    console.error("Gemini API error:", error.message);

    const status = error.status || error.statusCode;

    return res.status(status === 503 || status === 429 ? 503 : 500).json({
      success: false,
      mode: "live",
      message: "AI đang tạm thời không khả dụng.",
    });
  }
});

// Khởi động server
app.listen(PORT, "0.0.0.0", () => {
  console.log(`QuizHub AI Backend running on port ${PORT}`);
});
