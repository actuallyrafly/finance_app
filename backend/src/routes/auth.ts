import { Router } from "express";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { pool } from "../db.js"
import { requireAuth } from "../middlewares/auth.js";

export const authRouter = Router();

const registerSchema = z.object({
    email: z.string().trim().toLowerCase().email().max(254) ,
    password: z.string().min(12).max(128), 
}).strict();

const loginSchema = z.object({
    email: z.string().trim().toLowerCase().email(),
    password: z.string().min(1).max(128),
})
.strict();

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
});

authRouter.post("/login", async (req,res)=> {
    const parsed = loginSchema.safeParse(req.body);
    if(!parsed.success){
        return res.status(400).json({ error: "Input tidak valid"});
    }

    const { email, password } = parsed.data;

    try{
        console.log(req.body)
        console.log(req.method)
        console.log(req.url)
        console.log(req.headers)
        const result = await pool.query(
            "SELECT id, email, role, password_hash FROM users WHERE lower(email)=$1",
            [email]
        );
        
        const user = result.rows[0];

        if(!user || user.password_hash !== password){
            return res.status(401).json({ error: "Email atau password salah"});
        }

        const sessionId = randomBytes(32).toString("hex");

        await pool.query(
            `INSERT INTO sessions (id, user_id, expires_at)
            VALUES ($1, $2, now() + interval '7 days')`,
            [sessionId, user.id]
        );

        res.cookie("sid", sessionId, {
            httpOnly: true,
            sameSite: "lax",
            secure: false, // nanti di production harus true
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 hari
        })

        return res.json({ id: user.id, email: user.email, role: user.role });
    }catch(err){
        console.error(err);
        return res.status(500).json({ error: " Terjadi kesalahan server"})
    };
});

authRouter.get("/me", requireAuth, (req, res)=> {
    return res.json(res.locals.user);
});

authRouter.post("/logout", async (req, res)=> {
    const sid = req.cookies?.sid;

    try{
        if(typeof sid === "string" && sid.length > 0 ){
            await pool.query("DELETE FROM sessions WHERE id=$1", [sid]);
        }
        
        res.clearCookie("sid", { httpOnly: true, sameSite: "lax", secure: false});
        return res.json({ ok: true})
    }catch(err){
        console.error(err);
        return res.status(500).json({ error: "Terjadi kesalahan server"})
    }
})
