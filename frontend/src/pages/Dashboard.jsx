
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import TaskReminder from '../components/TaskReminder'

function Dashboard() {
  const navigate = useNavigate()

  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [deadlineFilter, setDeadlineFilter] = useState('all')
  const [sortOrder, setSortOrder] = useState('newest')

  const [editingId, setEditingId] = useState(null)
  const [updatingId, setUpdatingId] = useState(null)
  const [selectedTaskId, setSelectedTaskId] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)

  const tasksPerPage = 5

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'pending',
    priority: 'medium',
    category: 'other',
    due_date: '',
  })

  const today = new Date().toLocaleDateString('en-CA')

  const selectedTask = tasks.find(
    (task) => task.id === selectedTaskId
  )

  // Fetch tasks
  const fetchTasks = async () => {
    try {
      setLoading(true)
      const response = await api.get('tasks/')
      setTasks(response.data)
      setError('')
    } catch (err) {
      setError('Unable to load tasks. Please login again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTasks()
  }, [])

  // Form handling
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      status: 'pending',
      priority: 'medium',
      category: 'other',
      due_date: '',
    })

    setEditingId(null)
  }

  // Create or update task
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    const payload = {
      ...formData,
      due_date: formData.due_date || null,
    }

    try {
      if (editingId) {
        await api.put(`tasks/${editingId}/`, payload)
        setSuccess('Task updated successfully!')
      } else {
        await api.post('tasks/', payload)
        setSuccess('Task created successfully!')
      }

      resetForm()
      await fetchTasks()
    } catch (err) {
      setError('Unable to save task. Please check your details.')
    }
  }

  // Edit task
  const handleEdit = (task) => {
    setEditingId(task.id)

    setFormData({
      title: task.title,
      description: task.description || '',
      status: task.status,
      priority: task.priority,
      category: task.category || 'other',
      due_date: task.due_date || '',
    })

    setSelectedTaskId(null)

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  // Quick status update
  const handleQuickStatusUpdate = async (taskId, newStatus) => {
    const previousTasks = tasks

    try {
      setUpdatingId(taskId)
      setError('')
      setSuccess('')

      setTasks((currentTasks) =>
        currentTasks.map((task) =>
          task.id === taskId
            ? { ...task, status: newStatus }
            : task
        )
      )

      await api.patch(`tasks/${taskId}/`, {
        status: newStatus,
      })

      setSuccess('Task status updated successfully!')
    } catch (err) {
      setTasks(previousTasks)
      setError('Unable to update task status.')
    } finally {
      setUpdatingId(null)
    }
  }

  // Delete task
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return
    }

    try {
      await api.delete(`tasks/${id}/`)

      setSelectedTaskId(null)
      setSuccess('Task deleted successfully!')

      await fetchTasks()
    } catch (err) {
      setError('Unable to delete task.')
    }
  }

  // Logout
  const handleLogout = () => {
    localStorage.removeItem('access')
    localStorage.removeItem('refresh')
    navigate('/')
  }

  // Overdue check
  const isOverdue = (task) => {
    return (
      task.due_date &&
      task.due_date < today &&
      task.status !== 'completed'
    )
  }

  // Format date
  const formatDateTime = (dateValue) => {
    if (!dateValue) return 'Not available'
    return new Date(dateValue).toLocaleString()
  }

  // Statistics
  const totalTasks = tasks.length

  const pendingTasks = tasks.filter(
    (task) => task.status === 'pending'
  ).length

  const progressTasks = tasks.filter(
    (task) => task.status === 'in_progress'
  ).length

  const completedTasks = tasks.filter(
    (task) => task.status === 'completed'
  ).length

  const overdueTasks = tasks.filter(
    (task) => isOverdue(task)
  ).length

  const completionPercentage = totalTasks > 0
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0

  // Search, filtering and sorting
  const filteredTasks = useMemo(() => {
    let result = [...tasks]

    if (search.trim()) {
      const searchText = search.toLowerCase()

      result = result.filter(
        (task) =>
          task.title.toLowerCase().includes(searchText) ||
          (task.description || '').toLowerCase().includes(searchText)
      )
    }

    if (statusFilter !== 'all') {
      result = result.filter(
        (task) => task.status === statusFilter
      )
    }

    if (priorityFilter !== 'all') {
      result = result.filter(
        (task) => task.priority === priorityFilter
      )
    }

    if (categoryFilter !== 'all') {
      result = result.filter(
        (task) => (task.category || 'other') === categoryFilter
      )
    }

    if (deadlineFilter === 'overdue') {
      result = result.filter((task) => isOverdue(task))
    } else if (deadlineFilter === 'today') {
      result = result.filter(
        (task) =>
          task.due_date === today &&
          task.status !== 'completed'
      )
    } else if (deadlineFilter === 'upcoming') {
      result = result.filter(
        (task) =>
          task.due_date > today &&
          task.status !== 'completed'
      )
    } else if (deadlineFilter === 'none') {
      result = result.filter((task) => !task.due_date)
    }

    result.sort((a, b) => {
      if (sortOrder === 'newest') {
        return new Date(b.created_at) - new Date(a.created_at)
      }

      return new Date(a.created_at) - new Date(b.created_at)
    })

    return result
  }, [
    tasks,
    search,
    statusFilter,
    priorityFilter,
    categoryFilter,
    deadlineFilter,
    sortOrder,
    today,
  ])

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [
    search,
    statusFilter,
    priorityFilter,
    categoryFilter,
    deadlineFilter,
    sortOrder,
  ])

  // Pagination
  const totalPages = Math.ceil(filteredTasks.length / tasksPerPage)

  const startIndex = (currentPage - 1) * tasksPerPage

  const paginatedTasks = filteredTasks.slice(
    startIndex,
    startIndex + tasksPerPage
  )

  // Status colors
  const getStatusStyle = (status) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800',
      in_progress: 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
    }

    return styles[status] || 'bg-gray-100 text-gray-800'
  }

  // Priority colors
  const getPriorityStyle = (priority) => {
    const styles = {
      low: 'bg-gray-100 text-gray-700',
      medium: 'bg-orange-100 text-orange-800',
      high: 'bg-red-100 text-red-800',
    }

    return styles[priority] || 'bg-gray-100 text-gray-800'
  }

  // Category colors
  const getCategoryStyle = (category) => {
    const styles = {
      work: 'bg-blue-100 text-blue-800',
      personal: 'bg-green-100 text-green-800',
      study: 'bg-purple-100 text-purple-800',
      other: 'bg-gray-100 text-gray-700',
    }

    return styles[category] || 'bg-gray-100 text-gray-700'
  }

  return (
    <div className="min-h-screen bg-slate-100">

      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-wrap justify-between items-center gap-4">

          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Task Management
            </h1>

            <p className="text-sm text-slate-500">
              Manage your daily activities
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <TaskReminder tasks={tasks} />

            <button
              onClick={handleLogout}
              className="bg-red-500 text-white px-5 py-2 rounded-lg hover:bg-red-600"
            >
              Logout
            </button>
          </div>

        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">

        {/* Messages */}
        {error && (
          <p className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
            {error}
          </p>
        )}

        {success && (
          <p className="mb-4 p-3 bg-green-100 text-green-700 rounded-lg">
            {success}
          </p>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">

          {[
            {
              label: 'Total Tasks',
              value: totalTasks,
              color: 'text-slate-800',
            },
            {
              label: 'Pending',
              value: pendingTasks,
              color: 'text-yellow-600',
            },
            {
              label: 'In Progress',
              value: progressTasks,
              color: 'text-blue-600',
            },
            {
              label: 'Completed',
              value: completedTasks,
              color: 'text-green-600',
            },
            {
              label: 'Overdue',
              value: overdueTasks,
              color: 'text-red-600',
            },
          ].map((item) => (
            <div
              key={item.label}
              className="bg-white p-5 rounded-xl shadow-sm"
            >
              <p className="text-sm text-slate-500">
                {item.label}
              </p>

              <h2 className={`text-3xl font-bold mt-2 ${item.color}`}>
                {item.value}
              </h2>
            </div>
          ))}

        </div>

        {/* Completion Progress */}
        <section className="bg-white p-6 rounded-xl shadow-sm mb-8">

          <div className="flex justify-between items-center mb-3">

            <div>
              <h2 className="text-xl font-bold text-slate-800">
                Task Completion Progress
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                Track your overall productivity
              </p>
            </div>

            <span className="text-2xl font-bold text-blue-600">
              {completionPercentage}%
            </span>

          </div>

          <div className="w-full bg-slate-200 rounded-full h-4 overflow-hidden">
            <div
              className="bg-blue-600 h-4 rounded-full transition-all duration-500"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>

          <div className="flex flex-wrap justify-between gap-3 mt-4 text-sm">

            <p className="text-green-600 font-medium">
              Completed: {completedTasks}
            </p>

            <p className="text-yellow-600 font-medium">
              Remaining: {totalTasks - completedTasks}
            </p>

            <p className="text-slate-500">
              Total: {totalTasks}
            </p>

          </div>
        </section>

        {/* Create / Edit Form */}
        <section className="bg-white p-6 rounded-xl shadow-sm mb-8">

          <h2 className="text-xl font-bold text-slate-800 mb-5">
            {editingId ? 'Edit Task' : 'Create New Task'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">

            <div>
              <label className="block mb-2 font-medium">
                Task Title
              </label>

              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                className="w-full border rounded-lg p-3"
                placeholder="Enter task title"
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Description
              </label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="3"
                className="w-full border rounded-lg p-3"
                placeholder="Enter task description"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

              <div>
                <label className="block mb-2 font-medium">
                  Status
                </label>

                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full border rounded-lg p-3"
                >
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div>
                <label className="block mb-2 font-medium">
                  Priority
                </label>

                <select
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                  className="w-full border rounded-lg p-3"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div>
                <label className="block mb-2 font-medium">
                  Category
                </label>

                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full border rounded-lg p-3"
                >
                  <option value="work">Work</option>
                  <option value="personal">Personal</option>
                  <option value="study">Study</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block mb-2 font-medium">
                  Due Date
                </label>

                <input
                  type="date"
                  name="due_date"
                  value={formData.due_date}
                  onChange={handleChange}
                  className="w-full border rounded-lg p-3"
                />
              </div>

            </div>

            <div className="flex gap-3">

              <button
                type="submit"
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
              >
                {editingId ? 'Update Task' : 'Create Task'}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg"
                >
                  Cancel
                </button>
              )}

            </div>
          </form>
        </section>

        {/* Search and Filters */}
        <section className="bg-white p-6 rounded-xl shadow-sm mb-6">

          <h2 className="text-xl font-bold mb-5">
            Search and Filter Tasks
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks..."
              className="border rounded-lg p-3"
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border rounded-lg p-3"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="border rounded-lg p-3"
            >
              <option value="all">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="border rounded-lg p-3"
            >
              <option value="all">All Categories</option>
              <option value="work">Work</option>
              <option value="personal">Personal</option>
              <option value="study">Study</option>
              <option value="other">Other</option>
            </select>

            <select
              value={deadlineFilter}
              onChange={(e) => setDeadlineFilter(e.target.value)}
              className="border rounded-lg p-3"
            >
              <option value="all">All Deadlines</option>
              <option value="overdue">Overdue</option>
              <option value="today">Due Today</option>
              <option value="upcoming">Upcoming</option>
              <option value="none">No Deadline</option>
            </select>

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="border rounded-lg p-3"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>

          </div>
        </section>

        {/* Task List */}
        <section>

          <h2 className="text-xl font-bold text-slate-800 mb-5">
            Your Tasks ({filteredTasks.length})
          </h2>

          {loading ? (
            <p className="text-center py-10 text-slate-500">
              Loading tasks...
            </p>
          ) : filteredTasks.length === 0 ? (
            <div className="bg-white p-10 rounded-xl text-center shadow-sm">
              <p className="text-slate-500">
                No tasks found. Try changing your filters.
              </p>
            </div>
          ) : (

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">

              {paginatedTasks.map((task) => (

                <div
                  key={task.id}
                  className="bg-white p-5 rounded-xl shadow-sm border border-slate-200"
                >

                  <div className="flex justify-between items-start gap-3">

                    <h3 className="text-lg font-bold text-slate-800 break-words">
                      {task.title}
                    </h3>

                    {isOverdue(task) && (
                      <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded-full whitespace-nowrap">
                        Overdue
                      </span>
                    )}

                  </div>

                  <p className="text-slate-600 text-sm mt-3 whitespace-pre-wrap break-words">
                    {task.description || 'No description'}
                  </p>

                  {/* Quick Status Update */}
                  <div className="mt-4">

                    <label className="block text-sm font-medium text-slate-600 mb-2">
                      Quick Status Update
                    </label>

                    <select
                      value={task.status}
                      disabled={updatingId === task.id}
                      onChange={(e) =>
                        handleQuickStatusUpdate(task.id, e.target.value)
                      }
                      className={`w-full border-0 rounded-lg p-3 text-sm font-medium ${getStatusStyle(task.status)} disabled:opacity-50`}
                    >
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>

                    {updatingId === task.id && (
                      <p className="text-xs text-blue-600 mt-1">
                        Updating status...
                      </p>
                    )}

                  </div>

                  {/* Priority and Category */}
                  <div className="flex flex-wrap gap-2 mt-4">

                    <span className={`text-xs px-3 py-1 rounded-full ${getPriorityStyle(task.priority)}`}>
                      {task.priority} priority
                    </span>

                    <span className={`text-xs px-3 py-1 rounded-full ${getCategoryStyle(task.category || 'other')}`}>
                      {task.category || 'other'}
                    </span>

                  </div>

                  <div className="mt-4 text-sm text-slate-500">
                    Due date: {task.due_date || 'No deadline set'}
                  </div>

                  {/* Task Actions */}
                  <div className="grid grid-cols-3 gap-2 mt-5">

                    <button
                      onClick={() => setSelectedTaskId(task.id)}
                      className="bg-slate-100 text-slate-700 py-2 rounded-lg hover:bg-slate-200 text-sm font-medium"
                    >
                      View Details
                    </button>

                    <button
                      onClick={() => handleEdit(task)}
                      className="bg-blue-100 text-blue-700 py-2 rounded-lg hover:bg-blue-200 text-sm font-medium"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(task.id)}
                      className="bg-red-100 text-red-700 py-2 rounded-lg hover:bg-red-200 text-sm font-medium"
                    >
                      Delete
                    </button>

                  </div>

                </div>

              ))}

            </div>
          )}

          {/* Pagination */}
          {!loading && totalPages > 1 && (

            <div className="flex justify-center items-center gap-4 mt-8">

              <button
                onClick={() => setCurrentPage((page) => page - 1)}
                disabled={currentPage === 1}
                className="px-4 py-2 bg-white border rounded-lg disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-sm font-medium text-slate-600">
                Page {currentPage} of {totalPages}
              </span>

              <button
                onClick={() => setCurrentPage((page) => page + 1)}
                disabled={currentPage === totalPages}
                className="px-4 py-2 bg-white border rounded-lg disabled:opacity-40"
              >
                Next
              </button>

            </div>
          )}

        </section>

      </main>

      {/* Task Details Modal */}
      {selectedTask && (

        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6"
          onClick={() => setSelectedTaskId(null)}
        >

          <div
            className="bg-white w-full max-w-lg rounded-2xl shadow-2xl p-6 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="flex justify-between items-start gap-4 mb-6">

              <div>
                <p className="text-sm text-blue-600 font-semibold mb-1">
                  TASK DETAILS
                </p>

                <h2 className="text-2xl font-bold text-slate-800 break-words">
                  {selectedTask.title}
                </h2>
              </div>

              <button
                onClick={() => setSelectedTaskId(null)}
                className="text-slate-500 hover:text-red-600 text-2xl leading-none"
                aria-label="Close task details"
              >
                &times;
              </button>

            </div>

            {/* Description */}
            <div className="mb-5">

              <h3 className="font-semibold text-slate-700 mb-2">
                Description
              </h3>

              <p className="text-slate-600 whitespace-pre-wrap break-words bg-slate-50 p-4 rounded-lg">
                {selectedTask.description || 'No description provided.'}
              </p>

            </div>

            {/* Status, Priority and Category */}
            <div className="grid grid-cols-3 gap-3 mb-5">

              <div>
                <h3 className="text-sm font-medium text-slate-500 mb-2">
                  Status
                </h3>

                <span className={`inline-block px-2 py-2 rounded-lg text-xs font-medium ${getStatusStyle(selectedTask.status)}`}>
                  {selectedTask.status.replace('_', ' ')}
                </span>
              </div>

              <div>
                <h3 className="text-sm font-medium text-slate-500 mb-2">
                  Priority
                </h3>

                <span className={`inline-block px-2 py-2 rounded-lg text-xs font-medium ${getPriorityStyle(selectedTask.priority)}`}>
                  {selectedTask.priority}
                </span>
              </div>

              <div>
                <h3 className="text-sm font-medium text-slate-500 mb-2">
                  Category
                </h3>

                <span className={`inline-block px-2 py-2 rounded-lg text-xs font-medium ${getCategoryStyle(selectedTask.category || 'other')}`}>
                  {selectedTask.category || 'other'}
                </span>
              </div>

            </div>

            {/* Due Date */}
            <div className="mb-5">

              <h3 className="text-sm font-medium text-slate-500 mb-2">
                Due Date
              </h3>

              <p className="text-slate-700">
                {selectedTask.due_date || 'No deadline set'}
              </p>

              {isOverdue(selectedTask) && (
                <span className="inline-block mt-2 text-xs bg-red-100 text-red-700 px-3 py-1 rounded-full">
                  This task is overdue
                </span>
              )}

            </div>

            {/* Created and Updated Dates */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-200 pt-5 mb-6">

              <div>
                <h3 className="text-sm font-medium text-slate-500 mb-1">
                  Created At
                </h3>

                <p className="text-sm text-slate-700">
                  {formatDateTime(selectedTask.created_at)}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-medium text-slate-500 mb-1">
                  Last Updated
                </h3>

                <p className="text-sm text-slate-700">
                  {formatDateTime(selectedTask.updated_at)}
                </p>
              </div>

            </div>

            {/* Modal Actions */}
            <div className="flex gap-3">

              <button
                onClick={() => handleEdit(selectedTask)}
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 font-medium"
              >
                Edit Task
              </button>

              <button
                onClick={() => handleDelete(selectedTask.id)}
                className="flex-1 bg-red-100 text-red-700 py-3 rounded-lg hover:bg-red-200 font-medium"
              >
                Delete Task
              </button>

            </div>

            <button
              onClick={() => setSelectedTaskId(null)}
              className="w-full mt-3 bg-slate-100 text-slate-700 py-3 rounded-lg hover:bg-slate-200"
            >
              Close
            </button>

          </div>
        </div>

      )}

    </div>
  )
}

export default Dashboard
