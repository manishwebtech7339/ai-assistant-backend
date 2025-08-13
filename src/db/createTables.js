import { db } from "./db.js";

export const createTable = async () => {
    try {
        // Users
        await db.query(`
     CREATE TABLE IF NOT EXISTS users (
       id SERIAL PRIMARY KEY,
       name VARCHAR(250),
       email VARCHAR(250) UNIQUE,
       created_at TIMESTAMPTZ DEFAULT now()
     );
   `);

        // Conversations
        await db.query(`
     CREATE TABLE IF NOT EXISTS conversations (
       id SERIAL PRIMARY KEY,
       user_id INT REFERENCES users(id) ON DELETE CASCADE,
       title TEXT,
       created_at TIMESTAMPTZ DEFAULT now()
     );
   `);

        // Messages
        await db.query(`
     CREATE TABLE IF NOT EXISTS messages (
       id SERIAL PRIMARY KEY,
       conversation_id INT REFERENCES conversations(id) ON DELETE CASCADE,
       role TEXT CHECK (role IN ('user', 'assistant')),
       content TEXT,
       created_at TIMESTAMPTZ DEFAULT now()
     );
   `);

        // Indexing
        await db.query("CREATE INDEX IF NOT EXISTS idx_conversation_user ON conversations(user_id)");
        await db.query("CREATE INDEX IF NOT EXISTS idx_messages_conversations ON messages(conversation_id)");
    } catch (error) {
        console.log("DB table create error:", error);
    }
};
