import pg from "pg";
import { config } from "./config.js";

export const pool = new pg.Pool({ connectionString: config.DATABASE_URL });

// pool adalah kumpulan koneksi ke Postgres yang dipakai bergantian, jadi tidak membuka koneksi baru untuk setiap request. File lain cukup import { pool } from "./db.js".