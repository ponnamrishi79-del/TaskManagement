import { useState, useEffect } from 'react';
import Navbar from './Navbar';
import TaskCard from './TaskCard';
import TaskModal from './TaskModal';
import api from '../api/axios';

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [modal, setModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [filter, setFilter] = useState({ status: '', priority: '', search: '' });

  const fetchTasks = async () => {
    try { const { data } = await api.get('/tasks'); setTasks(data); } catch {}
  };

  useEffect(() => { fetchTasks(); }, []);

  const openCreate = () => { setEditTask(null); setModal(true); };
  const openEdit = (task) => { setEditTask(task); setModal(true); };
  const closeModal = () => { setModal(false); setEditTask(null); };

  const handleSave = async (form) => {
    try {
      if (editTask?._id) {
        const { data } = await api.put(`/tasks/${editTask._id}`, form);
        setTasks(t => t.map(x => x._id === data._id ? data : x));
      } else {
        const { data } = await api.post('/tasks', form);
        setTasks(t => [data, ...t]);
      }
      closeModal();
    } catch (err) { alert(err.response?.data?.message || 'Error saving task'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this task?')) return;
    try { await api.delete(`/tasks/${id}`); setTasks(t => t.filter(x => x._id !== id)); } catch {}
  };

  const filtered = tasks.filter(t => {
    if (filter.status && t.status !== filter.status) return false;
    if (filter.priority && t.priority !== filter.priority) return false;
    if (filter.search && !t.title.toLowerCase().includes(filter.search.toLowerCase())) return false;
    return true;
  });

  const counts = {
    total: tasks.length,
    todo: tasks.filter(t => t.status === 'todo').length,
    inProgress: tasks.filter(t => t.status === 'in-progress').length,
    done: tasks.filter(t => t.status === 'done').length,
  };

  return (
    <>
      <Navbar />
      <div className="dashboard">
        <div className="dashboard-header">
          <div className="dashboard-title">
            My Tasks
            <span>{counts.total} task{counts.total !== 1 ? 's' : ''} total</span>
          </div>
          <button className="btn btn-primary" style={{ width: 'auto' }} onClick={openCreate}>
            + New Task
          </button>
        </div>

        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-num">{counts.total}</div>
            <div className="stat-label">Total</div>
          </div>
          <div className="stat-card">
            <div className="stat-num" style={{ color: 'var(--muted)' }}>{counts.todo}</div>
            <div className="stat-label">To Do</div>
          </div>
          <div className="stat-card">
            <div className="stat-num" style={{ color: 'var(--accent)' }}>{counts.inProgress}</div>
            <div className="stat-label">In Progress</div>
          </div>
          <div className="stat-card">
            <div className="stat-num" style={{ color: 'var(--success)' }}>{counts.done}</div>
            <div className="stat-label">Done</div>
          </div>
        </div>

        <div className="filters">
          <input
            placeholder="Search tasks..."
            value={filter.search}
            onChange={e => setFilter(f => ({ ...f, search: e.target.value }))}
          />
          <select value={filter.status} onChange={e => setFilter(f => ({ ...f, status: e.target.value }))}>
            <option value="">All Status</option>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>
          <select value={filter.priority} onChange={e => setFilter(f => ({ ...f, priority: e.target.value }))}>
            <option value="">All Priority</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        <div className="task-grid">
          {filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <h3>{tasks.length === 0 ? 'No tasks yet' : 'No tasks match your filter'}</h3>
              <p>{tasks.length === 0 ? 'Click "+ New Task" to get started' : 'Try adjusting your filters'}</p>
            </div>
          ) : (
            filtered.map(task => (
              <TaskCard key={task._id} task={task} onEdit={openEdit} onDelete={handleDelete} />
            ))
          )}
        </div>
      </div>

      {modal && <TaskModal task={editTask} onClose={closeModal} onSave={handleSave} />}
    </>
  );
}
