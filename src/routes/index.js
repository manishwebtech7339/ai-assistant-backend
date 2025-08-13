import { Router } from "express";
import { createUserData, getUserData, getUsersData } from "../controllers/users.js";
import expressAsyncHandler from "express-async-handler";
import { chats } from "../controllers/chats.js";

const routes = Router()

// Users
routes.route("/users").get(expressAsyncHandler(getUsersData))
routes.route("/users/:id").get(expressAsyncHandler(getUserData))
routes.route("/users").post(expressAsyncHandler(createUserData))

// Chats
routes.route("/chats/:user_id").get(expressAsyncHandler(chats))

export default routes