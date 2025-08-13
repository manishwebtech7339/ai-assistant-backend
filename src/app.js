// server.js or app.js
import express from "express";
import http from "http";
import { WebSocketServer } from "ws";
import { handleSchoolSocket } from "./controllers/schoolSocket.js";
import Dotenv from "dotenv"
import { createTable } from "./db/createTables.js";
import routes from "./routes/index.js";
import cors from "cors"
Dotenv.config()
const app = express();
const server = http.createServer(app);

// Support
app.use(express.json())
app.use(cors({
    origin: "*"
}))

// Create DB
createTable()

// Create WebSocket server
const wss = new WebSocketServer({ server, path: "/school-ai-assistant" });

wss.on("connection", (ws) => {
    handleSchoolSocket(ws); // your custom handler
});

// Routes
app.use("/api", routes)


export { server, app }