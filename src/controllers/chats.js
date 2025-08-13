import { db } from "../db/db.js";

export const chats = async (req, res) => {
    const { user_id } = req.params
    if (!user_id) {
        throw new Error("User id not provided")
    }
    const users = await db.query(`
        SELECT * FROM conversations
        WHERE user_id = $1` ,
        [user_id])
    return res.status(200).json({
        message: "Users data",
        data: users.rows
    });
}
