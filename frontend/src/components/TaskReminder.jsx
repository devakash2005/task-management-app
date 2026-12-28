
import { useEffect, useRef } from 'react'

function TaskReminder({ tasks }) {
  const notifiedTasks = useRef(new Set())

  const enableNotifications = async () => {
    if (!('Notification' in window)) {
      alert('Your browser does not support notifications.')
      return
    }

    const permission = await Notification.requestPermission()

    if (permission === 'granted') {
      alert('Task reminders enabled!')
    } else {
      alert('Please allow notifications in your browser.')
    }
  }

  useEffect(() => {
    const checkTasks = () => {
      if (!('Notification' in window)) return
      if (Notification.permission !== 'granted') return

      const today = new Date()
      today.setHours(0, 0, 0, 0)

      tasks.forEach((task) => {
        if (!task.due_date || task.status === 'completed') return

        const dueDate = new Date(`${task.due_date}T00:00:00`)

        if (
          dueDate <= today &&
          !notifiedTasks.current.has(task.id)
        ) {
          new Notification('Task Reminder', {
            body: `${task.title} is due or overdue!`,
            icon: '/vite.svg',
          })

          notifiedTasks.current.add(task.id)
        }
      })
    }

    checkTasks()

    const interval = setInterval(checkTasks, 60000)

    return () => clearInterval(interval)
  }, [tasks])

  return (
    <button
      onClick={enableNotifications}
      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
    >
      Enable Task Reminders
    </button>
  )
}

export default TaskReminder
