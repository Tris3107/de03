const express = require("express");
const { Pool } = require("pg");

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl:
        process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : false,
    })
  : null;

async function ensureTable() {
  if (!pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS "user" (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL
    )
  `);
}

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.get("/", async (req, res) => {
  try {
    if (!pool)
      return res.send("<h1>de03 App</h1><p>Chua cau hinh DATABASE_URL</p>");
    await ensureTable();
    const { rows } = await pool.query(
      'SELECT id, name FROM "user" ORDER BY id ASC',
    );
    const list = rows
      .map((u) => `<li>${u.id} - ${String(u.name).replace(/</g, "&lt;")}</li>`)
      .join("");
    res.send(`<h1>Danh sach User</h1><ul>${list}</ul>`);
  } catch (err) {
    res.status(500).send("DB Error: " + err.message);
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Running on port ${PORT}`));
