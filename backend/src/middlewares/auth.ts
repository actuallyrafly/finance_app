import type { Request, Response, NextFunction} from "express";
import { pool } from "../db.js";

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
    const sid = req.cookies.sid;
    if(typeof sid !== "string" || sid.length === 0){
        return res.status(401).json({ status: "Belum login"})
    }

    try{
        const result = await pool.query(
        `SELECT u.id, u.email, u.role
        FROM sessions s
        JOIN users u ON u.id = s.user_id
        WHERE s.id = $1 AND s.expires_at > now()`,
        [sid]
        );

        const user = result.rows[0];
        if (!user){
            return res.status(401).json({ status: "Sesi tidak valid atau sudah berakhir"})
        }

        res.locals.user = user;
        next();
    }catch(err){
        console.error(err);
        return res.status(500).json({ error: "Terjadi kesalahan server"})
    }
}