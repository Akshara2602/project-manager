const express = require('express');
const pool = require('../db');
const auth = require('../auth');
const router = express.Router();
router.use(auth);

router.get('/', async (req, res) => {
  const { search, status } = req.query;
  let q = 'SELECT * FROM projects WHERE user_id=$1';
  const values = [req.user.id];
  if (search) { values.push('%' + search + '%'); q += ' AND name ILIKE $' + values.length; }
  if (status) { values.push(status); q += ' AND status=$' + values.length; }
  q += ' ORDER BY created_at DESC';
  const result = await pool.query(q, values);
  res.json(result.rows);
});

router.get('/:id', async (req, res) => {
  const result = await pool.query('SELECT * FROM projects WHERE id=$1 AND user_id=$2', [req.params.id, req.user.id]);
  if (!result.rows[0]) return res.status(404).json({ message: 'Project not found' });
  res.json(result.rows[0]);
});

router.post('/', async (req, res) => {
  const { name, description, status, start_date, end_date } = req.body;
  if (!name) return res.status(400).json({ message: 'Project name required' });
  const result = await pool.query(
    'INSERT INTO projects (user_id,name,description,status,start_date,end_date) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
    [req.user.id, name, description || '', status || 'Not Started', start_date || null, end_date || null]
  );
  res.json(result.rows[0]);
});

router.put('/:id', async (req, res) => {
  const { name, description, status, start_date, end_date } = req.body;
  const result = await pool.query(
    'UPDATE projects SET name=$1,description=$2,status=$3,start_date=$4,end_date=$5 WHERE id=$6 AND user_id=$7 RETURNING *',
    [name, description || '', status, start_date || null, end_date || null, req.params.id, req.user.id]
  );
  if (!result.rows[0]) return res.status(404).json({ message: 'Project not found' });
  res.json(result.rows[0]);
});

router.delete('/:id', async (req, res) => {
  await pool.query('DELETE FROM projects WHERE id=$1 AND user_id=$2', [req.params.id, req.user.id]);
  res.json({ message: 'Project deleted' });
});

module.exports = router;