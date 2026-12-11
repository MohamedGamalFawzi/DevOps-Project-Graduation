const express = require('express');
const os = require('os');
const { Pool } = require('pg');
const valid = require('./validate');

const pool = new Pool(); // reads PGHOST, PGUSER, PGPASSWORD, PGDATABASE
pool.on('error', (e) => console.error(e.message));
const app = express();
app.use(express.json());
const h = (fn) => (req, res) => fn(req, res).catch((e) => {
  console.error(e.message);
  res.status(500).json({ error: 'server error' });
});

app.get('/healthz', (req, res) => res.send('ok'));
app.get('/readyz', h(async (req, res) => { await pool.query('SELECT 1'); res.send('ready'); }));
app.get('/api/info', (req, res) => res.json({ pod: os.hostname(), env: process.env.APP_ENV }));
app.get('/api/tasks', h(async (req, res) => {
  res.json((await pool.query('SELECT * FROM tasks ORDER BY id DESC')).rows);
}));
app.post('/api/tasks', h(async (req, res) => {
  const { title } = req.body || {};
  if (!valid(title)) return res.status(400).json({ error: 'invalid title' });
  const r = await pool.query('INSERT INTO tasks(title) VALUES($1) RETURNING *', [title.trim()]);
  res.status(201).json(r.rows[0]);
}));
app.patch('/api/tasks/:id', h(async (req, res) => {
  await pool.query('UPDATE tasks SET done = NOT done WHERE id = $1', [Number(req.params.id) || 0]);
  res.sendStatus(204);
}));
app.delete('/api/tasks/:id', h(async (req, res) => {
  await pool.query('DELETE FROM tasks WHERE id = $1', [Number(req.params.id) || 0]);
  res.sendStatus(204);
}));

(async function init() {
  try {
    await pool.query('CREATE TABLE IF NOT EXISTS tasks(id SERIAL PRIMARY KEY, title TEXT NOT NULL, done BOOLEAN NOT NULL DEFAULT false)');
    app.listen(process.env.PORT || 3000, () => console.log('API up'));
  } catch (e) {
    console.log('waiting for db:', e.message);
    setTimeout(init, 3000);
  }
})();
