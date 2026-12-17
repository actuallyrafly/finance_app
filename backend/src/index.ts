import express from "express";
import { config } from "./config.js";
import { pool } from "./db.js";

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


app.listen(config.PORT, ()=> {
    console.log(`Server running on port ${config.PORT}...`)
})