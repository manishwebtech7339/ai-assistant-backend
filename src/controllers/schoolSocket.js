import { streamGPT } from "../utils/gpt.js";
import { transcribeAudio } from "../utils/transcribeAudio.js";



export function handleSchoolSocket(socket) {

    console.log("🔌 New WebSocket connection for school-ai-assistant");
    let conversation = [
        {
            role: "system",
            content: `
You are a school chatbot for Green Valley Public School. Here is your reference data:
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

    socket.on("message", async (message) => {
        try {
            const parsed = JSON.parse(message);

            if (parsed.type === "cancel") {
                if (currentStreamAbort) currentStreamAbort()
                return
            }

            if (parsed.type === "audio") {
                const transcript = await transcribeAudio(parsed.audioBase64)
                console.log("USER QUESTION:", transcript);
                conversation.push({ role: "user", content: transcript })

                let abort = false
                currentStreamAbort = () => (abort = true)

                let botReply = ""
                await streamGPT(conversation, (chunk) => {
                    if (abort) return false
                    botReply += chunk
                    socket.send(JSON.stringify({ type: "gpt", text: chunk }))
                })

                conversation.push({ role: "assistant", content: botReply });

            }
        } catch (error) {
            console.error("❌ Socket error:", error);
            socket.send(JSON.stringify({ type: "error", message: error.message }));
        }
    });

    socket.on("close", () => {
        console.log("Client disconnected");
    });


}
