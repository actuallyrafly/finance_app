import express from "express";
import { config } from "./config.js";
import { pool } from "./db.js";
import { authRouter} from "./routes/auth.js"

const app = express();
app.use(express.json({ limit: "10kb"}));

app.get("/health", async (req, res) => {
    try {
        await pool.query("SELECT 1");
        res.status(200).json({ status: "ok", database: "connected"})
    }catch(err){
        console.error(err);
        res.status(500).json({ status: "error"})
    }
});

app.use("/auth", authRouter);


app.listen(config.PORT, ()=> {
    console.log(`Server running on port ${config.PORT}...`)
})

// express() membuat aplikasinya, dan express.json(...) membuat Express bisa membaca body JSON (dibatasi 10 KB).
//health menjalankan SELECT 1 ke database. Kalau berhasil, rantai Express, pg, dan Postgres tersambung.
// app.use("/auth", authRouter) memasang route dari routes/auth.ts, sehingga endpoint register menjadi POST /auth/register.
// app.listen menyalakan server di port dari config.