import { db } from "../db/db.js"

export const getUsersData = async (req, res) => {
    const users = await db.query(`SELECT * FROM users`)
    return res.status(200).json({
        message: "Users data",
        data: users.rows
    });
}

export const getUserData = async (req, res) => {
    const { id } = req.params
    const isExist = await db.query(`SELECT * FROM users
        WHERE id = $1` , [id])
    if (!isExist?.rows?.[0]) {
        throw new Error("User not found")
    }
    return res.status(200).json({
        message: "User data",
        data: isExist.rows[0]
    });
}

// Create user
export const createUserData = async (req, res) => {
    try {
        const { name, email } = req.body;

        if (!name || !email) {
            return res.status(400).json({ error: "Please provide name and email" });
        }

        // Check if user exists
        const isExist = await db.query(
            `SELECT * FROM users WHERE email = $1`,
            [email]
        );

        if (isExist.rows[0]) {
            return res.status(200).json({
                message: "User already exists",
                data: isExist.rows[0]
            });
        }

        // Create user
        const createdUser = await db.query(
            `INSERT INTO users(name, email) VALUES ($1, $2) RETURNING *`,
            [name, email]
        );

        return res.status(201).json({
            message: "User created successfully",
            data: createdUser.rows[0]
        });

    } catch (error) {
        console.error("Error creating user:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
};