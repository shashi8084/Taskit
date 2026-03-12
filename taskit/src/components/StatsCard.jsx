import React from 'react';
import './StatsCard.css';

const StatsCard = ({ title, count, subtitle, icon, category, isActive, onClick }) => {
    return (
        <div
            className={`stats-card ${isActive ? 'active' : ''}`}
            onClick={() => onClick(category)}
        >
            <div className="card-top">
                <div className="card-info">
                    <span className="card-title">{title}</span>
                </div>
                <div className={`card-icon-container ${category}`}>
                    {icon}
                </div>
            </div>
            <div className="card-bottom">
                <h2 className="card-count">{count}</h2>
                <span className="card-subtitle">{subtitle}</span>
            </div>
        </div>
    );
};

export default StatsCard;
