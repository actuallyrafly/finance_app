import "dotenv/config";
import { z } from "zod";

const schema = z.object({
    PORT: z.coerce.number().default(3000),
    DATABASE_URL: z.string().min(1),
});

export const config = schema.parse(process.env);

// 
// Baris per baris:

// import "dotenv/config" membaca file .env dan memasukkan isinya ke process.env.
// z.object({...}) mendefinisikan variabel apa yang wajib ada dan bentuknya.
// z.coerce.number() mengubah teks "3000" (semua isi .env berupa teks) menjadi angka. .default(3000) dipakai kalau PORT tidak diisi.
// z.string().min(1) berarti DATABASE_URL wajib ada dan tidak boleh kosong.
// schema.parse(process.env) memeriksa semuanya. Kalau ada yang kurang, aplikasi langsung berhenti saat start dengan pesan jelas, bukan error aneh belakangan.
// export const config membuat file lain cukup import { config } from "./config.js".

// Di db.ts dan index.ts, nilainya dipakai lewat config.DATABASE_URL dan config.PORT, bukan lewat process.env langsung.