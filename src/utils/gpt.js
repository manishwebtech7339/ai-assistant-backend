import OpenAI from "openai"
import Dotenv from "dotenv"
Dotenv.config()
const openai = new OpenAI({ apiKey: process.env.OPEN_AI_KEY });
export const streamGPT = async (messages, onChunk) => {
    const stream = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages,
        stream: false,
    });

    // let content = "";
    // for await (const part of stream) {
    //     const chunk = part.choices?.[0]?.delta?.content || "";
    //     content += chunk;
    //     onChunk(chunk);
    // }

    // messages[messages.length - 1].content = content;

    const content = stream.choices?.[0]?.message?.content || "";

    onChunk(content); // send the whole response
    messages[messages.length - 1].content = content;
};
