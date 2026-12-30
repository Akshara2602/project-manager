const express = require('express');
const pool = require('../db');
const auth = require('../auth');
const router = express.Router();
router.use(auth);

router.get('/', async (req, res) => {
  const { search, status, priority, project_id } = req.query;
  let q = 'SELECT * FROM tasks WHERE user_id=$1';
  const values = [req.user.id];
  if (project_id) { values.push(project_id); q += ' AND project_id=$' + values.length; }
  if (search) { values.push('%' + search + '%'); q += ' AND name ILIKE $' + values.length; }
  if (status) { values.push(status); q += ' AND status=$' + values.length; }
  if (priority) { values.push(priority); q += ' AND priority=$' + values.length; }
  q += ' ORDER BY created_at DESC';
  const result = await pool.query(q, values);
  res.json(result.rows);
});

router.get('/:id', async (req, res) => {
  const result = await pool.query('SELECT * FROM tasks WHERE id=$1 AND user_id=$2', [req.params.id, req.user.id]);
  if (!result.rows[0]) return res.status(404).json({ message: 'Task not found' });
  res.json(result.rows[0]);
});

router.post('/', async (req, res) => {
  const { project_id, name, description, priority, status, due_date } = req.body;
  if (!project_id || !name) return res.status(400).json({ message: 'Project and task name required' });
  const check = await pool.query('SELECT id FROM projects WHERE id=$1 AND user_id=$2', [project_id, req.user.id]);
  if (!check.rows[0]) return res.status(404).json({ message: 'Project not found' });
  const result = await pool.query(
    'INSERT INTO tasks (project_id,user_id,name,description,priority,status,due_date) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *',
    [project_id, req.user.id, name, description || '', priority || 'Medium', status || 'Pending', due_date || null]
  );
  res.json(result.rows[0]);
});

router.put('/:id', async (req, res) => {
  const { name, description, priority, status, due_date } = req.body;
  const result = await pool.query(
    'UPDATE tasks SET name=$1,description=$2,priority=$3,status=$4,due_date=$5 WHERE id=$6 AND user_id=$7 RETURNING *',
    [name, description || '', priority, status, due_date || null, req.params.id, req.user.id]
  );
  if (!result.rows[0]) return res.status(404).json({ message: 'Task not found' });
  res.json(result.rows[0]);
});

router.delete('/:id', async (req, res) => {
  await pool.query('DELETE FROM tasks WHERE id=$1 AND user_id=$2', [req.params.id, req.user.id]);
  res.json({ message: 'Task deleted' });
});

module.exports = router;