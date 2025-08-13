import OpenAI from "openai"
import Dotenv from "dotenv"
Dotenv.config()
const openai = new OpenAI({ apiKey: process.env.OPEN_AI_KEY });
// ----
export const generateTitle = async (messages) => {
    const prompt = `Give a short, clear title for this school-related conversation:\n\n${messages
        .filter((m) => m.role !== "system")
        .map((m) => `${m.role === "user" ? "Student" : "AI"}: ${m.content}`)
        .join("\n")}`;

    const completion = await openai.chat.completions.create({
        model: "gpt-4",
        messages: [{ role: "user", content: prompt }],
    });

    return completion.choices?.[0]?.message?.content?.trim() ?? "New Chat";
};