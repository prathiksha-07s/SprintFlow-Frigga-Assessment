
import { useEffect, useState } from "react";
import "./App.css";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/tasks`;

const getApiErrorMessage = async (response, fallback) => {
  if (response.status === 503) {
    return "The service is temporarily unavailable. Please try again shortly.";
  }

  if (response.status >= 500) {
    return "The server could not complete the request. Please try again.";
  }

  if (!response.headers.get("content-type")?.includes("application/json")) {
    return fallback;
  }

  try {
    const result = await response.json();
    return typeof result.message === "string" && result.message.trim()
      ? result.message
      : fallback;
  } catch {
    return fallback;
  }
};

const apiRequest = async (url, options, fallback) => {
  let response;

  try {
    response = await fetch(url, options);
  } catch (error) {
    if (error.name === "AbortError") return Promise.reject(error);
    throw new Error("Cannot reach the server. Check your connection and try again.", {
      cause: error
    });
  }

  if (!response.ok) {
    throw new Error(await getApiErrorMessage(response, fallback));
  }

  return response;
};

const apiRequestJson = async (url, options, fallback) => {
  const response = await apiRequest(url, options, fallback);

  try {
    return await response.json();
  } catch (error) {
    throw new Error("The server returned an invalid response. Please try again.", {
      cause: error
    });
  }
};

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loadFailed, setLoadFailed] = useState(false);

  // Task form states
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [status, setStatus] = useState("Pending");
  const [dueDate, setDueDate] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");

  // Sorting state
  const [sortBy, setSortBy] = useState("newest");

  // Fetch all tasks
  const fetchTasks = async () => {
    try {
      setError("");
      const data = await apiRequestJson(API_URL, undefined, "Unable to load tasks.");
      setTasks(data);
      setLoadFailed(false);
    } catch (err) {
      setError(err.message);
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  };

   // Initial task loading
  useEffect(() => {
    let isMounted = true;

    const loadTasks = async () => {
      try {
        const data = await apiRequestJson(API_URL, undefined, "Unable to load tasks.");

        if (isMounted) {
          setTasks(data);
          setLoadFailed(false);
        }
      } catch (err) {
        if (isMounted && err.name !== "AbortError") {
          setError(err.message || "Unable to load tasks. Please try again.");
          setLoadFailed(true);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    const timer = setTimeout(() => {
      if (isMounted) {
        loadTasks();
      }
    }, 0);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, []);
  // Reset form
  const resetForm = () => {
    setTitle("");
    setDescription("");
    setPriority("Medium");
    setStatus("Pending");
    setDueDate("");
    setEditingTask(null);
    setShowForm(false);
  };

  // Create or Edit task
  const addTask = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      setError("Task title cannot be empty.");
      return;
    }

    if (title.trim().length > 120) {
      setError("Task title cannot exceed 120 characters.");
      return;
    }

    if (description.length > 1000) {
      setError("Description cannot exceed 1000 characters.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const taskData = {
        title: title.trim(),
        description: description.trim(),
        priority,
        status,
        dueDate: dueDate || null
      };

      const url = editingTask
        ? `${API_URL}/${editingTask._id}`
        : API_URL;

      const method = editingTask ? "PUT" : "POST";

      await apiRequest(url, {
        method,
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(taskData)
      }, "Unable to save task.");

      resetForm();
      await fetchTasks();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Edit task
  const startEditing = (task) => {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description || "");
    setPriority(task.priority);
    setStatus(task.status);

    setDueDate(
      task.dueDate
        ? new Date(task.dueDate).toISOString().split("T")[0]
        : ""
    );

    setShowForm(true);
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // Update task status
  const updateStatus = async (id, newStatus) => {
    try {
      setError("");

      await apiRequest(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status: newStatus })
      }, "Unable to update task.");

      await fetchTasks();
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete task
  const deleteTask = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    try {
      setError("");

      await apiRequest(`${API_URL}/${id}`, {
        method: "DELETE"
      }, "Unable to delete task.");

      await fetchTasks();
    } catch (err) {
      setError(err.message);
    }
  };

  // Clear search and filters
  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("All");
    setPriorityFilter("All");
  };

  // Check active filters
  const hasActiveFilters =
    searchTerm.trim() !== "" ||
    statusFilter !== "All" ||
    priorityFilter !== "All";

  // Search and filter tasks
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = (task.title || "")
      .toLowerCase()
      .includes(searchTerm.trim().toLowerCase());

    const matchesStatus =
      statusFilter === "All" ||
      task.status === statusFilter;

    const matchesPriority =
      priorityFilter === "All" ||
      task.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  // Sort filtered tasks
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === "newest") {
      return new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0);
    }

    if (sortBy === "oldest") {
      return new Date(a.createdAt || 0) -
        new Date(b.createdAt || 0);
    }

    if (sortBy === "dueDate") {
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;

      return new Date(a.dueDate) -
        new Date(b.dueDate);
    }

    if (sortBy === "priority") {
      const priorityOrder = {
        High: 3,
        Medium: 2,
        Low: 1
      };

      return (
        (priorityOrder[b.priority] || 0) -
        (priorityOrder[a.priority] || 0)
      );
    }

    return 0;
  });

  // Dashboard statistics
  const completed = tasks.filter(
    task => task.status === "Completed"
  ).length;

  const pending = tasks.filter(
    task => task.status === "Pending"
  ).length;

  const inProgress = tasks.filter(
    task => task.status === "In Progress"
  ).length;

  const completionRate = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  // Format due date
  const formatDate = (date) => {
    if (!date) return "No due date";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  // Calculate days remaining until deadline
  const getDaysUntilDue = (date) => {
    if (!date) return null;

    const dueDateKey = String(date).slice(0, 10);
    const [dueYear, dueMonth, dueDay] =
      dueDateKey.split("-").map(Number);

    if (!dueYear || !dueMonth || !dueDay) return null;

    const today = new Date();

    const todayUtc = Date.UTC(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    );

    const dueUtc = Date.UTC(
      dueYear,
      dueMonth - 1,
      dueDay
    );

    return Math.round(
      (dueUtc - todayUtc) / (1000 * 60 * 60 * 24)
    );
  };

  // Get deadline label and styling
  const getDeadlineInfo = (task) => {
    if (!task.dueDate) {
      return {
        label: "No due date",
        className: "deadline-no-date"
      };
    }

    if (task.status === "Completed") {
      return {
        label: `Completed • Due: ${formatDate(task.dueDate)}`,
        className: "deadline-completed"
      };
    }

    const daysLeft = getDaysUntilDue(task.dueDate);

    if (daysLeft < 0) {
      return {
        label: `Overdue by ${Math.abs(daysLeft)} day${Math.abs(daysLeft) === 1 ? "" : "s"} • ${formatDate(task.dueDate)}`,
        className: "deadline-overdue"
      };
    }

    if (daysLeft === 0) {
      return {
        label: `Due today • ${formatDate(task.dueDate)}`,
        className: "deadline-today"
      };
    }

    if (daysLeft <= 7) {
      return {
        label: `Due in ${daysLeft} day${daysLeft === 1 ? "" : "s"} • ${formatDate(task.dueDate)}`,
        className: "deadline-soon"
      };
    }

    return {
      label: `Due: ${formatDate(task.dueDate)}`,
      className: "deadline-normal"
    };
  };

  // Deadline statistics exclude completed tasks
  const activeTasks = tasks.filter(
    task => task.status !== "Completed"
  );

  const overdueTasks = activeTasks.filter(
    task =>
      task.dueDate &&
      getDaysUntilDue(task.dueDate) < 0
  ).length;

  const dueTodayTasks = activeTasks.filter(
    task =>
      task.dueDate &&
      getDaysUntilDue(task.dueDate) === 0
  ).length;

  const dueSoonTasks = activeTasks.filter(task => {
    if (!task.dueDate) return false;

    const daysLeft = getDaysUntilDue(task.dueDate);
    return daysLeft >= 1 && daysLeft <= 7;
  }).length;

  return (
    <div className="app">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2 className="logo">✦ SprintFlow</h2>

        <p className="menu-label">WORKSPACE</p>

        <div className="menu active">▦ Dashboard</div>
        <div className="menu">✓ My Tasks</div>
        <div className="menu">◷ Progress</div>

        <div className="sidebar-bottom">
          <p>YOUR PRODUCTIVITY PARTNER</p>
          <span>Plan. Track. Achieve.</span>
        </div>
      </aside>

      {/* Main content */}
      <main className="main">

        {/* Topbar */}
        <header className="topbar">
          <span>Workspace / Dashboard</span>

          <div className="profile">
            <span className="avatar">PS</span>
            Prathiksha
          </div>
        </header>

        {/* Welcome section */}
        <section className="welcome">
          <div>
            <p className="eyebrow">YOUR WORKSPACE</p>
            <h1>Welcome to SprintFlow 👋</h1>
            <p>
              Plan your work. Track your progress. Get things done.
            </p>
          </div>

          <button
            className="primary-btn"
            onClick={() => {
              resetForm();
              setError("");
              setShowForm(true);
            }}
          >
            + Add New Task
          </button>
        </section>

        {/* Error message */}
        {error && (
          <div className="error-message" role="alert">
            {error}
            <button onClick={() => setError("")}>×</button>
          </div>
        )}

        {/* Create / Edit Task Form */}
        {showForm && (
          <form className="task-form" onSubmit={addTask}>
            <div className="form-heading">
              <div>
                <h2>
                  {editingTask ? "Edit Task" : "Create a New Task"}
                </h2>

                <p>
                  {editingTask
                    ? "Update your task details."
                    : "Enter the details of your new task."}
                </p>
              </div>
            </div>

            <label>Task Title *</label>
            <input
              type="text"
              placeholder="Enter task title"
              value={title}
              onChange={e => setTitle(e.target.value)}
              maxLength={120}
              required
            />

            <label>Description</label>
            <textarea
              placeholder="Enter task description"
              value={description}
              onChange={e => setDescription(e.target.value)}
              maxLength={1000}
            />

            <div className="form-grid">
              <div>
                <label>Priority *</label>
                <select
                  value={priority}
                  onChange={e => setPriority(e.target.value)}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              <div>
                <label>Status *</label>
                <select
                  value={status}
                  onChange={e => setStatus(e.target.value)}
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>

            <label>Due Date</label>
            <input
              type="date"
              value={dueDate}
              onChange={e => setDueDate(e.target.value)}
            />

            <div className="form-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={resetForm}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="primary-btn"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingTask
                    ? "Save Changes"
                    : "Create Task"}
              </button>
            </div>
          </form>
        )}

        {/* Dashboard Statistics */}
        <section className="stats">
          <div className="stat-card">
            <div className="stat-icon cyan">▦</div>
            <span>Total Tasks</span>
            <h2>{tasks.length}</h2>
            <small>All your tasks</small>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">◷</div>
            <span>Pending</span>
            <h2>{pending}</h2>
            <small>Waiting to start</small>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue">↗</div>
            <span>In Progress</span>
            <h2>{inProgress}</h2>
            <small>Currently working</small>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">✓</div>
            <span>Completed</span>
            <h2>{completed}</h2>
            <small>Successfully finished</small>
          </div>
        </section>

        {/* Deadline Overview */}
        <section className="deadline-overview">
          <div className="deadline-stat-card overdue-card">
            <span className="deadline-stat-icon">!</span>
            <div>
              <p>Overdue</p>
              <h2>{overdueTasks}</h2>
              <small>Past their due date</small>
            </div>
          </div>

          <div className="deadline-stat-card today-card">
            <span className="deadline-stat-icon">◷</span>
            <div>
              <p>Due Today</p>
              <h2>{dueTodayTasks}</h2>
              <small>Need attention today</small>
            </div>
          </div>

          <div className="deadline-stat-card soon-card">
            <span className="deadline-stat-icon">↗</span>
            <div>
              <p>Due Soon</p>
              <h2>{dueSoonTasks}</h2>
              <small>Due within 7 days</small>
            </div>
          </div>
        </section>

        {/* Overall Progress */}
        <section className="progress-section">
          <div className="progress-heading">
            <div>
              <h2>Overall Progress</h2>
              <p>Track your task completion</p>
            </div>

            <strong>{completionRate}%</strong>
          </div>

          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${completionRate}%` }}
            ></div>
          </div>
        </section>

        {/* Task List */}
        <section className="tasks-section">
          <div className="section-heading">
            <div>
              <h2>My Tasks</h2>
              <p>Manage and track your work</p>
            </div>

            <span className="task-count">
              {hasActiveFilters
                ? `${filteredTasks.length} of ${tasks.length} tasks`
                : `${tasks.length} tasks`}
            </span>
          </div>

          {/* Search, Filter and Sort */}
          {!loading && tasks.length > 0 && (
            <div className="task-filters">

              {/* Search */}
              <input
                type="text"
                className="search-input"
                placeholder="Search tasks by title..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />

              {/* Status Filter */}
              <select
                className="filter-select"
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>

              {/* Priority Filter */}
              <select
                className="filter-select"
                value={priorityFilter}
                onChange={e => setPriorityFilter(e.target.value)}
              >
                <option value="All">All Priorities</option>
                <option value="Low">Low Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="High">High Priority</option>
              </select>

              {/* Sorting */}
              <select
                className="filter-select"
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="dueDate">Due Date (Soonest)</option>
                <option value="priority">Priority (High to Low)</option>
              </select>

              {/* Clear Filters */}
              <button
                type="button"
                className="clear-filters-btn"
                onClick={clearFilters}
              >
                Clear Filters
              </button>
            </div>
          )}

          {/* Loading */}
          {loading ? (
            <div className="empty">
              Loading tasks...
            </div>
          ) : loadFailed && tasks.length === 0 ? (
            <div className="empty">
              <h3>Unable to load tasks</h3>
              <p>Check your connection and try again.</p>
              <button
                type="button"
                className="clear-filters-btn"
                onClick={() => {
                  setLoading(true);
                  fetchTasks();
                }}
              >
                Try Again
              </button>
            </div>
          ) : tasks.length === 0 ? (
            <div className="empty">
              <h3>No tasks yet</h3>
              <p>Create your first task to get started!</p>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="empty">
              <h3>No matching tasks</h3>
              <p>Try changing your search or filter options.</p>

              <button
                type="button"
                className="clear-filters-btn"
                onClick={clearFilters}
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="task-list">
              {sortedTasks.map(task => (
                <article className="task-card" key={task._id}>

                  {/* Task information */}
                  <div className="task-info">
                    <h3>{task.title}</h3>

                    <p>
                      {task.description || "No description provided"}
                    </p>

                    <div className="task-tags">
                      <span
                        className={`status ${task.status.toLowerCase().replace(" ", "-")}`}
                      >
                        {task.status}
                      </span>

                      <span
                        className={`priority ${task.priority.toLowerCase()}`}
                      >
                        {task.priority} Priority
                      </span>
                    </div>

                    <div className={`due-date ${getDeadlineInfo(task).className}`}>
                      <span>📅</span>
                      {getDeadlineInfo(task).label}
                    </div>
                  </div>

                  {/* Task actions */}
                  <div className="task-actions">

                    {/* Update status */}
                    <select
                      value={task.status}
                      onChange={e =>
                        updateStatus(task._id, e.target.value)
                      }
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>

                    {/* Edit */}
                    <button
                      className="edit-btn"
                      onClick={() => startEditing(task)}
                    >
                      Edit
                    </button>

                    {/* Delete */}
                    <button
                      className="delete-btn"
                      onClick={() => deleteTask(task._id)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Footer */}
        <footer className="footer">
          SprintFlow © 2026 | Manage your work efficiently.
        </footer>
      </main>
    </div>
  );
}

export default App;
