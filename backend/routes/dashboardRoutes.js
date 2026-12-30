const express = require('express');
const pool = require('../db');
const auth = require('../auth');
const router = express.Router();
router.use(auth);

router.get('/', async (req, res) => {
  const uid = req.user.id;
  const totalProjects = await pool.query('SELECT COUNT(*) FROM projects WHERE user_id=$1', [uid]);
  const totalTasks = await pool.query('SELECT COUNT(*) FROM tasks WHERE user_id=$1', [uid]);
  const completedTasks = await pool.query("SELECT COUNT(*) FROM tasks WHERE user_id=$1 AND status='Completed'", [uid]);
  const pendingTasks = await pool.query("SELECT COUNT(*) FROM tasks WHERE user_id=$1 AND status='Pending'", [uid]);
  const inProgress = await pool.query("SELECT COUNT(*) FROM projects WHERE user_id=$1 AND status='In Progress'", [uid]);

  res.json({
    totalProjects: Number(totalProjects.rows[0].count),
    totalTasks: Number(totalTasks.rows[0].count),
    completedTasks: Number(completedTasks.rows[0].count),
    pendingTasks: Number(pendingTasks.rows[0].count),
    projectsInProgress: Number(inProgress.rows[0].count)
  });
});

module.exports = router;
