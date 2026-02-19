import { useEffect, useState } from 'react'
import { supabase } from '../supabase-client'
import type { Session } from '@supabase/supabase-js'

interface Task {
  id: string
  title: string
  description: string
  created_at: string
}

function EditIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
      <path d="m15 5 4 4" />
    </svg>
  )
}

export function TasksScreen({session}: {session: Session}) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [isUpdating, setIsUpdating] = useState(false)

  const fetchTasks = async () => {
    const { data, error } = await supabase.from('tasks')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching tasks', error)
      return
    }
    setTasks(data ?? [])
  }

  useEffect(() => {
    fetchTasks()
  }, [])

  useEffect(() => {
    const channel = supabase.channel('tasks-channel')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, (payload) => {
        console.log('Task changed', payload)
        fetchTasks()
      })
      .subscribe((status)=> {
        console.log('Subscription status', status)
      })
   
    return () => {
      channel.unsubscribe()
    }
  }, [session])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    setIsSubmitting(true)
    try {
      const { error } = await supabase.from('tasks')
        .insert({
          title: title.trim(),
          description: description.trim(),
          email: session.user.email,
        })
      if (error) {
        console.error('Error adding task', error)
        return
      }
      setTitle('')
      setDescription('')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('tasks').delete().eq('id', id)
    if (error) {
      console.error('Error deleting task', error)
      return
    }
  }

  const openEdit = (task: Task) => {
    setEditingTask(task)
    setEditTitle(task.title)
    setEditDescription(task.description ?? '')
  }

  const closeEdit = () => {
    setEditingTask(null)
    setEditTitle('')
    setEditDescription('')
  }

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingTask || !editTitle.trim()) return
    setIsUpdating(true)
    try {
      const { error } = await supabase
        .from('tasks')
        .update({
          title: editTitle.trim(),
          description: editDescription.trim(),
        })
        .eq('id', editingTask.id)
        .eq('email', session.user.email)
      if (error) {
        console.error('Error updating task', error)
        return
      }
      closeEdit()
    } finally {
      setIsUpdating(false)
    }
  }

  return (
    <div className="todo-screen">
      <form className="todo-form" onSubmit={handleSubmit}>
        <p className="todo-form-intro">What do you need to get done? Add a task below.</p>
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
            <div className="task-header">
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
                onClick={() => openEdit(task)}
                className="edit-btn"
                aria-label={`Edit ${task.title}`}
              >
                <EditIcon />
              </button>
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

      {editingTask && (
        <div className="dialog-backdrop" onClick={closeEdit}>
          <div className="dialog" onClick={(e) => e.stopPropagation()}>
            <h2 className="dialog-title">Edit task</h2>
            <form className="dialog-form" onSubmit={handleEditSubmit}>
              <input
                type="text"
                placeholder="Title"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                aria-label="Task title"
                autoFocus
              />
              <input
                type="text"
                placeholder="Description"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                aria-label="Task description"
              />
              <div className="dialog-actions">
                <button type="button" onClick={closeEdit} className="dialog-cancel">
                  Cancel
                </button>
                <button type="submit" disabled={isUpdating} className="dialog-submit">
                  {isUpdating ? 'Saving…' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {tasks.length === 0 && (
        <p className="empty-state">No tasks yet. Add one above.</p>
      )}
    </div>
  )
}
