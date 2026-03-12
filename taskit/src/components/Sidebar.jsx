import React, { useState } from 'react';
import './Sidebar.css';

const Sidebar = ({ activeCategory, onSelectCategory, categories, onAddCategory, onDeleteCategory, onToggleSidebar }) => {
    const [isAdding, setIsAdding] = useState(false);
    const [newName, setNewName] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        const success = await onAddCategory(newName);
        if (success) {
            setNewName('');
            setIsAdding(false);
        }
    };

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <h3>Categories</h3>
                <button className="close-sidebar-btn" onClick={onToggleSidebar} aria-label="Close Sidebar">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
            </div>
            <nav className="sidebar-nav">
                {categories.map((cat) => (
                    <div key={cat.id} className="nav-item-wrapper">
                        <button
                            className={`nav-item ${activeCategory === cat.id ? 'active' : ''}`}
                            onClick={() => onSelectCategory(cat.id)}
                        >
                            <span className="nav-icon">{cat.icon}</span>
                            <span className="nav-text">{cat.name}</span>
                        </button>
                        {cat.id !== 'all' && (
                            <button
                                className="delete-cat-btn"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onDeleteCategory(cat.id);
                                }}
                                title="Delete Category"
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                            </button>
                        )}
                    </div>
                ))}
            </nav>
            <div className="sidebar-footer">
                {isAdding ? (
                    <form className="add-category-form" onSubmit={handleSubmit}>
                        <input
                            autoFocus
                            type="text"
                            placeholder="Category name..."
                            value={newName}
                            onChange={(e) => setNewName(e.target.value)}
                        />
                        <div className="form-actions">
                            <button type="submit" className="form-add-btn">Add</button>
                            <button type="button" className="form-cancel-btn" onClick={() => setIsAdding(false)}>Cancel</button>
                        </div>
                    </form>
                ) : (
                    <button className="add-category-btn" onClick={() => setIsAdding(true)}>+ New Category</button>
                )}
            </div>
        </aside>
    );
};

export default Sidebar;
