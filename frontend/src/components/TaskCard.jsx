export default function TaskCard({ task, onEdit, onDelete }) {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const statusLabel = { todo: 'To Do', 'in-progress': 'In Progress', done: 'Done' };

  return (
    <div className={`task-card priority-${task.priority}`}>
      <div className="task-card-top">
        <div className="task-title">{task.title}</div>
        <div className="task-actions">
          <button className="btn btn-secondary btn-sm" onClick={() => onEdit(task)} title="Edit">✏️</button>
          <button className="btn btn-danger btn-sm" onClick={() => onDelete(task._id)} title="Delete">🗑</button>
        </div>
      </div>

      {task.description && <p className="task-desc">{task.description}</p>}

      <div className="task-meta">
        <span className={`badge badge-${task.status}`}>{statusLabel[task.status]}</span>
        <span className={`badge badge-${task.priority}`}>{task.priority}</span>
        {task.category && <span className="task-category">{task.category}</span>}
        {task.dueDate && (
          <span className={`task-due ${isOverdue ? 'overdue' : ''}`}>
            {isOverdue ? '⚠ ' : '📅 '}{formatDate(task.dueDate)}
          </span>
        )}
      </div>
    </div>
  );
}
