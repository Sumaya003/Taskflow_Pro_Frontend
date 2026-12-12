
import { useState } from 'react'
import './App.css'

const initialTasks = [
  {
    id: 1,
    title: 'Complete authentication API',
    description: 'Integrate login and registration endpoints',
    priority: 'HIGH',
    status: 'In Progress',
  },
  {
    id: 2,
    title: 'Build dashboard UI',
    description: 'Create the main TaskFlow dashboard',
    priority: 'MEDIUM',
    status: 'In Progress',
  },
  {
    id: 3,
    title: 'Configure database',
    description: 'Set up MySQL connection',
    priority: 'LOW',
    status: 'Completed',
  },
]

function App() {
  // Task data
  const [tasks, setTasks] = useState(initialTasks)

  // Form visibility
  const [showForm, setShowForm] = useState(false)

  // Form fields
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('MEDIUM')

  // Dashboard statistics
  const totalTasks = tasks.length
  const inProgressTasks = tasks.filter(
    (task) => task.status === 'In Progress'
  ).length
  const completedTasks = tasks.filter(
    (task) => task.status === 'Completed'
  ).length

  // Create task
  function handleSubmit(event) {
    event.preventDefault()

    const newTask = {
      id: Date.now(),
      title: title.trim(),
      description: description.trim(),
      priority,
      status: 'In Progress',
    }

    setTasks((currentTasks) => [...currentTasks, newTask])

    // Reset form
    setTitle('')
    setDescription('')
    setPriority('MEDIUM')
    setShowForm(false)
  }

  // Delete task
  function handleDelete(taskId) {
    setTasks((currentTasks) =>
      currentTasks.filter((task) => task.id !== taskId)
    )
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <h2 className="brand">
          TaskFlow<span>Pro</span>
        </h2>

        <p className="nav-label">MENU</p>

        <nav>
          <a className="nav-item active" href="#overview">
            ▦ Overview
          </a>
          <a className="nav-item" href="#tasks">
            ☷ My Tasks
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="avatar">U</div>
          <div>
            <strong>My Account</strong>
            <small>TaskFlow User</small>
          </div>
        </div>
      </aside>

      <main className="main-content" id="overview">
        <header className="topbar">
          <div>
            <p className="eyebrow">WORKSPACE</p>
            <h1>Overview</h1>
          </div>
          <div className="profile-avatar">U</div>
        </header>

        <section className="welcome">
          <div>
            <h2>Welcome back!</h2>
            <p>Here's what's happening with your tasks today.</p>
          </div>
        </section>

        {/* Dashboard statistics */}
        <section className="stats-grid">
          <div className="stat-card">
            <p>Total Tasks</p>
            <h2>{totalTasks}</h2>
            <span>All your tasks</span>
          </div>

          <div className="stat-card">
            <p>In Progress</p>
            <h2>{inProgressTasks}</h2>
            <span>Currently working on</span>
          </div>

          <div className="stat-card">
            <p>Completed</p>
            <h2>{completedTasks}</h2>
            <span>Successfully finished</span>
          </div>
        </section>

        {/* Task management */}
        <section className="tasks-section" id="tasks">
          <div className="section-heading">
            <div>
              <h2>Recent Tasks</h2>
              <p>Keep track of your latest work.</p>
            </div>

            <button
              className="add-task-button"
              type="button"
              onClick={() => setShowForm(!showForm)}
            >
              {showForm ? 'Cancel' : '+ Add Task'}
            </button>
          </div>

          {/* Add task form */}
          {showForm && (
            <form className="task-form" onSubmit={handleSubmit}>
              <h3>Create New Task</h3>

              <label htmlFor="task-title">Task Title</label>
              <input
                id="task-title"
                type="text"
                placeholder="Enter task title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                required
              />

              <label htmlFor="task-description">Description</label>
              <textarea
                id="task-description"
                placeholder="Enter task description"
                value={description}
                onChange={(event) =>
                  setDescription(event.target.value)
                }
                required
              />

              <label htmlFor="task-priority">Priority</label>
              <select
                id="task-priority"
                value={priority}
                onChange={(event) => setPriority(event.target.value)}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>

              <button className="submit-task-button" type="submit">
                Create Task
              </button>
            </form>
          )}

          <div className="section-heading task-list-heading">
            <h2>All Tasks</h2>
            <span className="task-count">{totalTasks} tasks</span>
          </div>

          {/* Task list */}
          <div className="task-list">
            {tasks.length === 0 ? (
              <p className="empty-message">
                No tasks yet. Create your first task!
              </p>
            ) : (
              tasks.map((task) => (
                <article className="task-card" key={task.id}>
                  <div className="task-info">
                    <h3>{task.title}</h3>
                    <p>{task.description}</p>
                  </div>

                  <div className="task-meta">
                    <span
                      className={`priority ${task.priority.toLowerCase()}`}
                    >
                      {task.priority}
                    </span>

                    <span
                      className={`status ${
                        task.status === 'Completed'
                          ? 'completed'
                          : 'progress'
                      }`}
                    >
                      {task.status}
                    </span>

                    <button
                      className="delete-task-button"
                      type="button"
                      onClick={() => handleDelete(task.id)}
                      aria-label={`Delete ${task.title}`}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
