// server.js or app.js
import express from "express";
import http from "http";
import { WebSocketServer } from "ws";
import { handleSchoolSocket } from "./wsHandlers/schoolSocket.js";

const app = express();
const server = http.createServer(app);

// Create WebSocket server
const wss = new WebSocketServer({ server, path: "/school-ai-assistant" });

wss.on("connection", (ws) => {
    handleSchoolSocket(ws); // your custom handler
});


// Start the server
server.listen(5000, () => console.log("Server listening on port 5000"));
