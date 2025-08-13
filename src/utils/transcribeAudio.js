import OpenAI from "openai";
import fs from "fs";
import tmp from "tmp";
import Dotenv from "dotenv"
Dotenv.config()
const openai = new OpenAI({
    apiKey: process.env.OPEN_AI_KEY,
});

/**
 * Transcribes base64 audio using OpenAI Whisper API
 * @param {string} base64 - Base64-encoded audio string (with or without prefix)
 * @returns {Promise<string>} - Transcribed text
 */
export const transcribeAudio = async (base64) => {
    try {
        const base64Data = base64.includes(",") ? base64.split(",")[1] : base64;
        const buffer = Buffer.from(base64Data, "base64");

        // Create a temporary .webm file (Whisper prefers mp3/mp4/webm/m4a)
        const tempFile = tmp.fileSync({ postfix: ".webm" });
        fs.writeFileSync(tempFile.name, buffer);

        const response = await openai.audio.transcriptions.create({
            file: fs.createReadStream(tempFile.name),
            model: "whisper-1",
            temperature: 0.2,
            language: "en", // Set language if known for faster & better accuracy
            prompt: "This is a school-related conversation between a student and an AI assistant.",

        });

        tempFile.removeCallback();
        return response.text;
    } catch (err) {
        console.error("❌ Whisper transcription failed:", err);
        return "";
    }
};
