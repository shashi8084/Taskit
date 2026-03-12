import React from 'react';
import './TaskItem.css';

const TaskItem = ({ task, onToggle, onDelete, onToggleImportant }) => {
    return (
        <div className={`task-item ${task.completed ? 'completed' : ''}`}>
            <div className="task-left">
                <div
                    className={`checkbox ${task.completed ? 'checked' : ''}`}
                    onClick={() => onToggle(task.id)}
                >
                    {task.completed && (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                    )}
                </div>
                <div className="task-content">
                    <p className="task-title">{task.title}</p>
                    <div className="task-meta">
                        {task.category && <span className={`tag ${task.category.toLowerCase()}`}>{task.category}</span>}
                        <span className="task-date">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                            {task.date || 'Today'}
                        </span>
                    </div>
                </div>
            </div>
            <div className="task-actions">
                <button
                    className={`important-btn ${task.important ? 'active' : ''}`}
                    onClick={(e) => {
                        e.stopPropagation();
                        onToggleImportant(task.id);
                    }}
                    title={task.important ? "Mark as not important" : "Mark as important"}
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill={task.important ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                    </svg>
                </button>
                <button className="delete-btn" onClick={() => onDelete(task.id)}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                </button>
            </div>
        </div>
    );
};

export default TaskItem;
