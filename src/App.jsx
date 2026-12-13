import { useState } from 'react'
import { loginUser, registerUser } from './services/authService'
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
  const [tasks, setTasks] = useState(initialTasks)

  // Task form
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('MEDIUM')

  // Search and filters
  const [searchTerm, setSearchTerm] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')

  // Authentication screen
  const [authMode, setAuthMode] = useState('login')
  const [showAuth, setShowAuth] = useState(false)
  const [authName, setAuthName] = useState('')
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [authMessage, setAuthMessage] = useState('')
  const [authLoading, setAuthLoading] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    Boolean(localStorage.getItem('token'))
  )

  // Dashboard statistics
  const totalTasks = tasks.length
  const inProgressTasks = tasks.filter(
    (task) => task.status === 'In Progress'
  ).length
  const completedTasks = tasks.filter(
    (task) => task.status === 'Completed'
  ).length

  // Apply search and filters together
  const filteredTasks = tasks.filter((task) => {
    const search = searchTerm.toLowerCase().trim()

    const matchesSearch =
      task.title.toLowerCase().includes(search) ||
      task.description.toLowerCase().includes(search)

    const matchesPriority =
      priorityFilter === 'ALL' || task.priority === priorityFilter

    const matchesStatus =
      statusFilter === 'ALL' || task.status === statusFilter

    return matchesSearch && matchesPriority && matchesStatus
  })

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

  // Login and registration form
  async function handleAuthSubmit(event) {
    event.preventDefault()
    setAuthMessage('')

    if (authMode === 'register' && authPassword !== confirmPassword) {
      setAuthMessage('Passwords do not match.')
      return
    }

    setAuthLoading(true)

    try {
      if (authMode === 'register') {
        await registerUser({
          name: authName.trim(),
          email: authEmail.trim(),
          password: authPassword,
        })

        setAuthMode('login')
        setAuthPassword('')
        setConfirmPassword('')
        setAuthMessage('Account created successfully. Please sign in.')
        return
      }

      const data = await loginUser({
        email: authEmail.trim(),
        password: authPassword,
      })

      if (!data?.token) {
        throw new Error('Login succeeded but no token was returned.')
      }

      localStorage.setItem('token', data.token)
      setIsAuthenticated(true)
      setShowAuth(false)
      setAuthPassword('')
      setAuthMessage('')
    } catch (error) {
      setAuthMessage(error.message || 'Something went wrong. Please try again.')
    } finally {
      setAuthLoading(false)
    }
  }

  function handleLogout() {
    localStorage.removeItem('token')
    setIsAuthenticated(false)
    setAuthEmail('')
    setAuthPassword('')
    setAuthMessage('')
    setShowAuth(false)
  }

  function openAuth(mode) {
    setAuthMode(mode)
    setShowAuth(true)
    setAuthMessage('')
  }

  function returnToDashboard() {
    setShowAuth(false)
    setAuthMessage('')
  }

  // Authentication screen
  if (showAuth) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1 className="auth-brand">
            TaskFlow<span>Pro</span>
          </h1>

          <h2>
            {authMode === 'login' ? 'Welcome back!' : 'Create your account'}
          </h2>

          <p className="auth-subtitle">
            {authMode === 'login'
              ? 'Sign in to continue to your workspace.'
              : 'Get started with your TaskFlow workspace.'}
          </p>

          <form className="auth-form" onSubmit={handleAuthSubmit}>
            {authMode === 'register' && (
              <>
                <label htmlFor="auth-name">Full Name</label>
                <input
                  id="auth-name"
                  type="text"
                  placeholder="Enter your full name"
                  value={authName}
                  onChange={(event) => setAuthName(event.target.value)}
                  required
                />
              </>
            )}

            <label htmlFor="auth-email">Email Address</label>
            <input
              id="auth-email"
              type="email"
              placeholder="Enter your email"
              value={authEmail}
              onChange={(event) => setAuthEmail(event.target.value)}
              required
            />

            <label htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              type="password"
              placeholder="Enter your password"
              value={authPassword}
              onChange={(event) => setAuthPassword(event.target.value)}
              required
              minLength={6}
            />

            {authMode === 'register' && (
              <>
                <label htmlFor="confirm-password">Confirm Password</label>
                <input
                  id="confirm-password"
                  type="password"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  required
                  minLength={6}
                />
              </>
            )}

            <button
              className="auth-submit-button"
              type="submit"
              disabled={authLoading}
            >
              {authLoading
                ? 'Please wait...'
                : authMode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
            </button>
          </form>

          {authMessage && (
            <p className="auth-message" role="status">
              {authMessage}
            </p>
          )}

          <p className="auth-switch">
            {authMode === 'login'
              ? "Don't have an account?"
              : 'Already have an account?'}
            <button
              type="button"
              onClick={() =>
                openAuth(authMode === 'login' ? 'register' : 'login')
              }
            >
              {authMode === 'login' ? 'Register' : 'Login'}
            </button>
          </p>

          <button
            className="back-dashboard-button"
            type="button"
            onClick={returnToDashboard}
          >
            Back to Dashboard
          </button>
        </div>
      </div>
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

        <div className="sidebar-auth">
          {isAuthenticated ? (
            <button type="button" onClick={handleLogout}>
              Logout
            </button>
          ) : (
            <>
              <button type="button" onClick={() => openAuth('login')}>
                Login
              </button>
              <button type="button" onClick={() => openAuth('register')}>
                Register
              </button>
            </>
          )}
        </div>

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
                onChange={(event) => setDescription(event.target.value)}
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

          <div className="task-filters">
            <input
              className="task-search"
              type="search"
              placeholder="Search by title or description..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              aria-label="Search tasks"
            />

            <select
              value={priorityFilter}
              onChange={(event) => setPriorityFilter(event.target.value)}
              aria-label="Filter by priority"
            >
              <option value="ALL">All Priorities</option>
              <option value="HIGH">High Priority</option>
              <option value="MEDIUM">Medium Priority</option>
              <option value="LOW">Low Priority</option>
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter by status"
            >
              <option value="ALL">All Statuses</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div className="section-heading task-list-heading">
            <h2>All Tasks</h2>
            <span className="task-count">
              {filteredTasks.length} of {totalTasks} tasks
            </span>
          </div>

          <div className="task-list">
            {filteredTasks.length === 0 ? (
              <p className="empty-message">
                No matching tasks found. Try changing your search or filters.
              </p>
            ) : (
              filteredTasks.map((task) => (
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
                        task.status === 'Completed' ? 'completed' : 'progress'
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