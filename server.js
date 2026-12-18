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
    res.send(`
      <p> Xin chào </p>
      <h1>Danh sach User</h1>
      <form method="POST" action="/users">
        <input name="name" placeholder="Nhap ten user" required />
        <button type="submit">Them</button>
      </form>
      <ul>${list}</ul>
    `);
  } catch (err) {
    res.status(500).send("DB Error: " + err.message);
  }
});

app.post("/users", async (req, res) => {
  try {
    await ensureTable();
    const name = (req.body.name || "").trim();
    if (name) {
      await pool.query('INSERT INTO "user" (name) VALUES ($1)', [name]);
    }
    res.redirect("/");
  } catch (err) {
    res.status(500).send("DB Error: " + err.message);
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Running on port ${PORT}`));
