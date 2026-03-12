import React, { useState } from 'react';
import './AddTask.css';

const AddTask = ({ onAdd }) => {
    const [text, setText] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (text.trim()) {
            onAdd(text);
            setText('');
        }
    };

    return (
        <form className="add-task-form" onSubmit={handleSubmit}>
            <input
                type="text"
                placeholder="Add a new task..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="add-task-input"
            />
            <button type="submit" className="add-task-btn">
                <span className="plus-icon">+</span>
                Add Task
            </button>
        </form>
    );
};

export default AddTask;
