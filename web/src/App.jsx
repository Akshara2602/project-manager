import { useState, useEffect } from 'react';
import api from './api';

export default function App() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || 'null'));
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ full_name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [dashboard, setDashboard] = useState(null);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectForm, setProjectForm] = useState({ name: '', description: '', status: 'Not Started', start_date: '', end_date: '' });
  const [taskForm, setTaskForm] = useState({ name: '', description: '', priority: 'Medium', status: 'Pending', due_date: '' });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  async function loadData() {
    try {
      const d = await api.get('/dashboard');
      setDashboard(d.data);
      const p = await api.get('/projects', { params: { search, status: statusFilter } });
      setProjects(p.data);
      if (selectedProject) {
        const t = await api.get('/tasks', { params: { project_id: selectedProject.id } });
        setTasks(t.data);
      }
    } catch (e) {
      if (e.response?.status === 401) logout();
    }
  }

  useEffect(() => { if (user) loadData(); }, [user, search, statusFilter, selectedProject]);

  async function handleAuth(e) {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const url = isRegister ? '/auth/register' : '/auth/login';
      const res = await api.post(url, form);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      setUser(res.data.user);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    }
    setLoading(false);
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  }

  async function createProject(e) {
    e.preventDefault();
    await api.post('/projects', projectForm);
    setProjectForm({ name: '', description: '', status: 'Not Started', start_date: '', end_date: '' });
    loadData();
  }

  async function deleteProject(id) {
    if (!confirm('Delete this project?')) return;
    await api.delete('/projects/' + id);
    setSelectedProject(null);
    loadData();
  }

  async function createTask(e) {
    e.preventDefault();
    await api.post('/tasks', { ...taskForm, project_id: selectedProject.id });
    setTaskForm({ name: '', description: '', priority: 'Medium', status: 'Pending', due_date: '' });
    loadData();
  }

  async function updateTask(task, changes) {
    await api.put('/tasks/' + task.id, { ...task, ...changes, due_date: task.due_date?.slice(0, 10) });
    loadData();
  }

  async function deleteTask(id) {
    await api.delete('/tasks/' + id);
    loadData();
  }

  if (!user) {
    return (
      <div className="auth-box">
        <h1>Project Manager</h1>
        <h2>{isRegister ? 'Register' : 'Login'}</h2>
        {error && <p className="error">{error}</p>}
        <form onSubmit={handleAuth}>
          {isRegister && <input placeholder="Full Name" required value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} />}
          <input placeholder="Email" type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          <input placeholder="Password" type="password" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
          <button disabled={loading}>{loading ? 'Please wait...' : (isRegister ? 'Register' : 'Login')}</button>
        </form>
        <p onClick={() => setIsRegister(!isRegister)} className="link">
          {isRegister ? 'Already have account? Login' : 'New user? Register'}
        </p>
      </div>
    );
  }

  return (
    <div className="container">
      <header>
        <h1>Project Manager</h1>
        <div>{user.full_name} <button onClick={logout}>Logout</button></div>
      </header>

      {dashboard && (
        <div className="cards">
          <div className="card">Total Projects<b>{dashboard.totalProjects}</b></div>
          <div className="card">Total Tasks<b>{dashboard.totalTasks}</b></div>
          <div className="card">Completed<b>{dashboard.completedTasks}</b></div>
          <div className="card">Pending<b>{dashboard.pendingTasks}</b></div>
          <div className="card">In Progress<b>{dashboard.projectsInProgress}</b></div>
        </div>
      )}

      <h2>Create Project</h2>
      <form onSubmit={createProject} className="row-form">
        <input placeholder="Project name" required value={projectForm.name} onChange={e => setProjectForm({ ...projectForm, name: e.target.value })} />
        <input placeholder="Description" value={projectForm.description} onChange={e => setProjectForm({ ...projectForm, description: e.target.value })} />
        <select value={projectForm.status} onChange={e => setProjectForm({ ...projectForm, status: e.target.value })}>
          <option>Not Started</option><option>In Progress</option><option>Completed</option>
        </select>
        <input type="date" value={projectForm.start_date} onChange={e => setProjectForm({ ...projectForm, start_date: e.target.value })} />
        <input type="date" value={projectForm.end_date} onChange={e => setProjectForm({ ...projectForm, end_date: e.target.value })} />
        <button>Add Project</button>
      </form>

      <h2>Projects</h2>
      <div className="row-form">
        <input placeholder="Search projects" value={search} onChange={e => setSearch(e.target.value)} />
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Status</option><option>Not Started</option><option>In Progress</option><option>Completed</option>
        </select>
      </div>
      {projects.map(p => (
        <div key={p.id} className="item" onClick={() => setSelectedProject(p)}>
          <b>{p.name}</b> — {p.status}
          <p>{p.description}</p>
          <button onClick={e => { e.stopPropagation(); deleteProject(p.id); }}>Delete</button>
        </div>
      ))}

      {selectedProject && (
        <>
          <h2>Tasks in {selectedProject.name}</h2>
          <form onSubmit={createTask} className="row-form">
            <input placeholder="Task name" required value={taskForm.name} onChange={e => setTaskForm({ ...taskForm, name: e.target.value })} />
            <input placeholder="Description" value={taskForm.description} onChange={e => setTaskForm({ ...taskForm, description: e.target.value })} />
            <select value={taskForm.priority} onChange={e => setTaskForm({ ...taskForm, priority: e.target.value })}>
              <option>Low</option><option>Medium</option><option>High</option>
            </select>
            <select value={taskForm.status} onChange={e => setTaskForm({ ...taskForm, status: e.target.value })}>
              <option>Pending</option><option>In Progress</option><option>Completed</option>
            </select>
            <input type="date" value={taskForm.due_date} onChange={e => setTaskForm({ ...taskForm, due_date: e.target.value })} />
            <button>Add Task</button>
          </form>
          {tasks.map(t => (
            <div key={t.id} className="item">
              <b>{t.name}</b> — {t.priority} — {t.status}
              <p>{t.description}</p>
              <button onClick={() => updateTask(t, { status: 'Completed' })}>Mark Completed</button>
              <button onClick={() => deleteTask(t.id)}>Delete</button>
            </div>
          ))}
        </>
      )}
    </div>
  );
}