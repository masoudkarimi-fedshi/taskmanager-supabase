import { useEffect, useState } from 'react'
import './App.css'
import { supabase } from './supabase-client'

interface Task {
  id: string
  title: string
  description: string
  created_at: string
}

function App() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)


  const fetchTasks = async () => {
    const { data, error } = await supabase.from('tasks')
      .select('*')
      .order('created_at', { ascending: true })

    if (error) {
      console.error('Error fetching tasks', error)
      return
    }
    setTasks(data)
  }
  useEffect(() => {
    fetchTasks()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    setIsSubmitting(true)
    try {
      const { error } = await supabase.from('tasks').insert({
        title: title.trim(),
        description: description.trim(),
      })
      if (error) {
        console.error('Error adding task', error)
        return
      }
      
      setTitle('')
      setDescription('')
    } finally {
      setIsSubmitting(false)
      fetchTasks()
    }
  }

  const handleDelete = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id))
  }

  return (
    <div className="todo-screen">
      <h1>Task Manager CRUD</h1>

      <form className="todo-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-label="Task title"
        />
        <input
          type="text"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          aria-label="Task description"
        />
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Adding…' : 'Add task'}
        </button>
      </form>

      <ul className="task-list">
        {tasks.map((task) => (
          <li key={task.id} className="task-item">
            <div className="task-content">
              <strong>{task.title}</strong>
              {task.description && (
                <span className="task-description">{task.description}</span>
              )}
              <time className="task-created" dateTime={task.created_at}>
                {new Date(task.created_at).toLocaleString(undefined, {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
              </time>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(task.id)}
              className="delete-btn"
              aria-label={`Delete ${task.title}`}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>

      {tasks.length === 0 && (
        <p className="empty-state">No tasks yet. Add one above.</p>
      )}
    </div>
  )
}

export default App
