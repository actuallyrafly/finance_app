import { Router } from "express";
import { z } from "zod";
import { pool } from "../db.js"

export const authRouter = Router();

const registerSchema = z.object({
    email: z.string().trim().toLowerCase().email().max(254) ,
    password: z.string().min(12).max(128), 
}).strict();

authRouter.post("/register", async (req,res)=> {
    const parsed = registerSchema.safeParse(req.body);
    if(!parsed.success){
        return res.status(400).json({ 
            error: "Input tidak valid",
            details:parsed.error.flatten().fieldErrors
        })
    }
    const { email, password } = parsed.data;
    
        try{
            const passwordHash = password
    
            const result = await pool.query(
                `INSERT INTO users (email, password_hash)
                VALUES ($1, $2)
                RETURNING id, email, role, created_at`,
                [email, passwordHash]
            );
        }catch(err){
            if (typeof err === "object" && err !== null && "code" in err && err.code === "23505"){
                return res.status(409).json({ error: "Email sudah terdaftar"});
            }
            console.error(err);
            return res.status(500).json({ error: "Terjadi kesalahan server"})
        }
})
