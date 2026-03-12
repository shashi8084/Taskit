import React, { useState, useMemo } from 'react';
import { useAuth } from './contexts/AuthContext';
import { db } from './firebase';
import {
    collection,
    addDoc,
    query,
    where,
    onSnapshot,
    doc,
    updateDoc,
    deleteDoc,
    setDoc,
    orderBy,
    writeBatch
} from 'firebase/firestore';
import Login from './components/Login';
import Header from './components/Header';
import StatsCard from './components/StatsCard';
import AddTask from './components/AddTask';
import TaskItem from './components/TaskItem';
import Sidebar from './components/Sidebar';
import './App.css';

// Initial categories to ensure they exist for new users
const DEFAULT_CATEGORIES = [
    { id: 'all', name: 'All Tasks', icon: '📋' },
    { id: 'work', name: 'Work', icon: '💼' },
    { id: 'personal', name: 'Personal', icon: '👤' },
    { id: 'shopping', name: 'Shopping', icon: '🛒' },
    { id: 'health', name: 'Health', icon: '🏥' },
];

function App() {
    const { currentUser, isRegistering, logout } = useAuth();

    const [tasks, setTasks] = useState([]);
    const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
    const [filter, setFilter] = useState('total');
    const [activeCategory, setActiveCategory] = useState('all');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    // Load Tasks from Firestore
    React.useEffect(() => {
        if (!currentUser) return;

        const q = query(collection(db, `users/${currentUser.uid}/tasks`), orderBy('createdAt', 'desc'));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const tasksData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setTasks(tasksData);
        });

        return () => unsubscribe();
    }, [currentUser]);

    // Load Categories from Firestore
    React.useEffect(() => {
        if (!currentUser) return;

        const q = query(collection(db, `users/${currentUser.uid}/categories`));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const categoriesData = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));

            // Merge defaults with user categories, keeping all defaults
            const userCats = categoriesData.filter(c => !DEFAULT_CATEGORIES.some(dc => dc.id === c.id));
            setCategories([...DEFAULT_CATEGORIES, ...userCats]);
        });

        return () => unsubscribe();
    }, [currentUser]);

    // Auto-close sidebar on mobile when category changes
    React.useEffect(() => {
        if (window.innerWidth <= 768) {
            setIsSidebarOpen(false);
        }
    }, [activeCategory]);

    const stats = useMemo(() => {
        return {
            total: tasks.length,
            pending: tasks.filter(t => !t.completed).length,
            important: tasks.filter(t => t.important).length,
            completed: tasks.filter(t => t.completed).length
        };
    }, [tasks]);

    const addTask = async (title) => {
        if (!currentUser) return;

        await addDoc(collection(db, `users/${currentUser.uid}/tasks`), {
            title,
            completed: false,
            category: activeCategory === 'all' ? 'General' : activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1),
            date: 'Today',
            important: false,
            createdAt: Date.now()
        });
    };

    const addCategory = async (name) => {
        if (!currentUser) return false;

        const trimmedName = name?.trim();
        if (!trimmedName) return false;

        // Check if a category with this name already exists (case-insensitive)
        if (categories.some(c => c.name.toLowerCase() === trimmedName.toLowerCase())) {
            alert('A category with this name already exists!');
            return false;
        }

        try {
            await addDoc(collection(db, `users/${currentUser.uid}/categories`), {
                name: trimmedName,
                icon: '📂',
                createdAt: Date.now()
            });
            return true;
        } catch (error) {
            console.error("Error adding category: ", error);
            alert("Failed to add category. Please try again.");
            return false;
        }
    };

    const deleteCategory = async (id) => {
        if (id === 'all' || !currentUser) return;

        const batch = writeBatch(db);

        // Delete the category document
        const categoryRef = doc(db, `users/${currentUser.uid}/categories`, id);
        batch.delete(categoryRef);

        // Find tasks in this category
        const tasksToUpdate = tasks.filter(t => t.category.toLowerCase() === id.toLowerCase());

        // Update them to 'General' category
        tasksToUpdate.forEach(task => {
            const taskRef = doc(db, `users/${currentUser.uid}/tasks`, task.id);
            batch.update(taskRef, { category: 'General' });
        });

        await batch.commit();

        if (activeCategory === id) {
            setActiveCategory('all');
        }
    };

    const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };


    const toggleTask = async (id) => {
        const task = tasks.find(t => t.id === id);
        if (task) {
            await updateDoc(doc(db, `users/${currentUser.uid}/tasks`, id), {
                completed: !task.completed
            });
        }
    };

    const toggleImportant = async (id) => {
        const task = tasks.find(t => t.id === id);
        if (task) {
            await updateDoc(doc(db, `users/${currentUser.uid}/tasks`, id), {
                important: !task.important
            });
        }
    };

    const deleteTask = async (id) => {
        await deleteDoc(doc(db, `users/${currentUser.uid}/tasks`, id));
    };

    const filteredTasks = useMemo(() => {
        let result = tasks;

        // Apply completed/important filter
        switch (filter) {
            case 'pending': result = result.filter(t => !t.completed); break;
            case 'important': result = result.filter(t => t.important); break;
            case 'completed': result = result.filter(t => t.completed); break;
        }

        // Apply category filter
        if (activeCategory !== 'all') {
            result = result.filter(t => t.category.toLowerCase() === activeCategory.toLowerCase());
        }

        return result;
    }, [tasks, filter, activeCategory]);

    // Nuclear Guard: Check session storage synchronously to prevent any dashboard flash
    const isSessionRegistering = sessionStorage.getItem('is_registering') === 'true';

    if (!currentUser || isRegistering || isSessionRegistering) {
        return <Login />;
    }

    return (
        <div className={`app-layout ${!isSidebarOpen ? 'sidebar-closed' : ''}`}>
            <Sidebar
                activeCategory={activeCategory}
                onSelectCategory={setActiveCategory}
                categories={categories}
                onAddCategory={addCategory}
                onDeleteCategory={deleteCategory}
                onToggleSidebar={toggleSidebar}
            />

            {isSidebarOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={() => setIsSidebarOpen(false)}
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(0,0,0,0.4)',
                        zIndex: 998, /* Just below sidebar */
                        display: window.innerWidth <= 768 ? 'block' : 'none'
                    }}
                />
            )}
            <div className="app-container">
                <Header
                    onToggleSidebar={toggleSidebar}
                    isSidebarOpen={isSidebarOpen}
                    user={currentUser}
                    onLogout={logout}
                />

                <div className="dashboard-content">
                    <div className="welcome-section">
                        <h2>{activeCategory === 'all' ? 'All Tasks' : `${activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)} Tasks`}</h2>
                        <p>Manage your {activeCategory} tasks in one place</p>
                    </div>

                    <div className="stats-grid">
                        <StatsCard
                            title="Total Tasks"
                            count={stats.total}
                            subtitle="All tasks"
                            category="total"
                            isActive={filter === 'total'}
                            onClick={setFilter}
                            icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>}
                        />
                        <StatsCard
                            title="Pending"
                            count={stats.pending}
                            subtitle="Tasks to do"
                            category="pending"
                            isActive={filter === 'pending'}
                            onClick={setFilter}
                            icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>}
                        />
                        <StatsCard
                            title="Important"
                            count={stats.important}
                            subtitle="Priority tasks"
                            category="important"
                            isActive={filter === 'important'}
                            onClick={setFilter}
                            icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>}
                        />
                        <StatsCard
                            title="Completed"
                            count={stats.completed}
                            subtitle="Done tasks"
                            category="completed"
                            isActive={filter === 'completed'}
                            onClick={setFilter}
                            icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>}
                        />
                    </div>

                    <AddTask onAdd={addTask} />

                    <div className="tasks-list">
                        {filteredTasks.length > 0 ? (
                            filteredTasks.map(task => (
                                <TaskItem
                                    key={task.id}
                                    task={task}
                                    onToggle={toggleTask}
                                    onDelete={deleteTask}
                                    onToggleImportant={toggleImportant}
                                />
                            ))
                        ) : (
                            <div className="empty-state">
                                <p>No tasks found in this category.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default App;
