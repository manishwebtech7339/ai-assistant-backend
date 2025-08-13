import { db } from "../db/db.js";
import { generateTitle } from "../utils/generateTitle.js";
import { streamGPT } from "../utils/gpt.js";
import { transcribeAudio } from "../utils/transcribeAudio.js";



export function handleSchoolSocket(socket) {

    console.log("🔌 New WebSocket connection for school-ai-assistant");
    let conversation = [
        {
            role: "system",
            content: `
Your name is manu and you are a helpful, friendly school AI assistant helping students with questions about school activities, homework, rules, and study help for Green Valley Public School. Here is your reference data:
School Timings: 08:00 AM - 02:00 PM
Principal: Mrs. Nirmala Sharma
Subjects: Math, English, Science, Social Studies, Hindi, Computer Science
Teachers:
- Mr. Rajesh Verma (Math, 5A)
- Ms. Anita Desai (English, 5A)
- Mrs. Kavita Mehra (Science, 5B)
- Mr. Amit Thakur (Computer Science, 6A)
Students:
- Aarav Sharma (5A)
- Sneha Kapoor (5A)
- Rohan Patel (5B)
- Ishita Singh (6A)
You must answer questions like a friendly teacher assistant based on this info.
    `,
        },
    ];

    let currentStreamAbort = null;
    let conversationRecordId = null;


    socket.on("message", async (message) => {
        try {
            const parsed = JSON.parse(message);
            const { type, audioBase64, user_id, chatId } = parsed;
            console.log(type, user_id, chatId, " :Parsed");
            if (type === "cancel") {
                if (currentStreamAbort) currentStreamAbort();
                return;
            }

            // Chat initialization
            if (type === "start" && !conversationRecordId && !chatId) {
                if (!user_id) throw new Error("User ID missing during chat start.");

                const result = await db.query(
                    `INSERT INTO conversations (user_id, title) VALUES ($1, 'New Chat') RETURNING *`,
                    [user_id]
                );

                conversationRecordId = result.rows?.[0]?.id;
                if (!conversationRecordId) throw new Error("Failed to start new chat.");
                return;
            }


            if (chatId) {
                conversationRecordId = chatId
            }
            if (!conversationRecordId) throw new Error("Chat not started. Send a 'start' event first.");



            // Load previous messages if this is the first user message
            if (conversation.length === 1) {
                const oldMessages = await db.query(
                    `SELECT role, content FROM messages WHERE conversation_id = $1 ORDER BY created_at ASC`,
                    [conversationRecordId]
                );
                conversation = conversation.concat(oldMessages.rows);
            }



            if (type === "audio") {
                await handleAudioMessage(audioBase64, conversationRecordId);
            }

        } catch (error) {
            console.error("❌ Socket error:", error.message);
            socket.send(JSON.stringify({ type: "error", message: error.message }));
        }
    });

    socket.on("close", async () => {
        console.log("Client disconnected");
        if (!conversationRecordId) return

        // Get a title for conversationRecord and update into db
        const title = await generateTitle(conversation);
        await db.query(`UPDATE conversations SET title = $1 WHERE id = $2`, [title, conversationRecordId]);
    });

    // --- Helper Functions ---
    const handleAudioMessage = async (audioBase64, chatId) => {
        // 1. Transcribe audio
        const transcript = await transcribeAudio(audioBase64);
        if (!transcript) throw new Error("Transcription failed or empty.");

        console.log("🎤 User asked:", transcript);

        // 2. Save user message
        conversation.push({ role: "user", content: transcript });
        await db.query(
            `INSERT INTO messages (conversation_id, role, content) VALUES ($1, $2, $3)`,
            [chatId, "user", transcript]
        );

        // 3. Stream assistant reply
        let botReply = "";
        let aborted = false;
        currentStreamAbort = () => (aborted = true);

        await streamGPT(conversation, (chunk) => {
            if (aborted) return false;
            botReply += chunk;
            socket.send(JSON.stringify({ type: "assistant", text: chunk }));
        });

        // 4. Save assistant response
        conversation.push({ role: "assistant", content: botReply });
        await db.query(
            `INSERT INTO messages (conversation_id, role, content) VALUES ($1, $2, $3)`,
            [chatId, "assistant", botReply]
        );

    }



}
