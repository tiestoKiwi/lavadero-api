import express from "express";
import cors from "cors";
import mysql from "mysql2/promise";

const app = express();
app.use(express.json());

// CORS para la web en Vite (host)
app.use(cors({
  origin: ["http://localhost:5173"],
  methods: ["GET","POST","PUT","PATCH","DELETE","OPTIONS"],
  allowedHeaders: ["Content-Type","Authorization"]
}));

const {
  PORT = 8080,
  DB_HOST = "host.docker.internal",
  DB_PORT = 3306,
  DB_NAME = "test",
  DB_USER = "root",
  DB_PASS = ""
} = process.env;

async function getConn() {
  return mysql.createConnection({
    host: DB_HOST,
    port: Number(DB_PORT),
    user: DB_USER,
    password: DB_PASS,
    database: DB_NAME
  });
}

// Healthcheck
app.get("/health", async (_req, res) => {
  try {
    const conn = await getConn();
    const [rows] = await conn.query("SELECT 1 AS ok");
    await conn.end();
    res.json({ ok: true, db: rows?.[0]?.ok === 1 });
  } catch (e) {
    res.status(500).json({ ok: false, error: String(e?.message || e) });
  }
});

// Ejemplo endpoint
app.get("/api/ping", (_req, res) => {
  res.json({ pong: true, time: new Date().toISOString() });
});

app.listen(Number(PORT), "0.0.0.0", () => {
  console.log(`API listening on http://0.0.0.0:${PORT}`);
  console.log(`DB -> ${DB_HOST}:${DB_PORT}/${DB_NAME}`);
});
