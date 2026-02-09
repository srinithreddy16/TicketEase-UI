import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  getTicket,
  updateTicket,
  deleteTicket,
  assignTicket,
} from '../api/tickets'
import { getErrorMessage } from '../api/errors'
import { useAuth } from '../context/AuthContext'
import { StatusBadge } from '../components/StatusBadge'
import { PriorityBadge } from '../components/PriorityBadge'
import type { Ticket, TicketStatus, TicketPriority } from '../types'

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleString()
  } catch {
    return iso
  }
}

const NEXT_STATUS: Record<TicketStatus, TicketStatus[]> = {
  OPEN: ['IN_PROGRESS'],
  IN_PROGRESS: ['RESOLVED'],
  RESOLVED: [],
}

export function TicketDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { isAdmin } = useAuth()
  const [ticket, setTicket] = useState<Ticket | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editTitle, setEditTitle] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editStatus, setEditStatus] = useState<TicketStatus | ''>('')
  const [editPriority, setEditPriority] = useState<TicketPriority | ''>('')
  const [assignUserId, setAssignUserId] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [assignError, setAssignError] = useState('')
  const [updating, setUpdating] = useState(false)
  const [assigning, setAssigning] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (!id) return
    let cancelled = false
    setLoading(true)
    getTicket(id)
      .then((data) => {
        if (!cancelled) {
          setTicket(data)
          setEditTitle(data.title)
          setEditDescription(data.description)
          setEditStatus(data.status)
          setEditPriority(data.priority)
        }
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [id])

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!id || !ticket) return
    setSubmitError('')
    const t = editTitle.trim()
    if (t.length < 5 || t.length > 100) {
      setSubmitError('Title must be between 5 and 100 characters.')
      return
    }
    if (editDescription.length > 500) {
      setSubmitError('Description must be at most 500 characters.')
      return
    }
    setUpdating(true)
    try {
      const payload: { title?: string; description?: string; status?: TicketStatus; priority?: TicketPriority } = {
        title: t,
        description: editDescription,
      }
      if (editStatus) payload.status = editStatus as TicketStatus
      if (editPriority) payload.priority = editPriority as TicketPriority
      const updated = await updateTicket(id, payload)
      setTicket(updated)
    } catch (err) {
      setSubmitError(getErrorMessage(err))
    } finally {
      setUpdating(false)
    }
  }

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!id) return
    const uid = parseInt(assignUserId, 10)
    if (Number.isNaN(uid) || uid < 1) {
      setAssignError('Enter a valid user ID (positive number).')
      return
    }
    setAssignError('')
    setAssigning(true)
    try {
      const updated = await assignTicket(id, { userId: uid })
      setTicket(updated)
      setAssignUserId('')
    } catch (err) {
      setAssignError(getErrorMessage(err))
    } finally {
      setAssigning(false)
    }
  }

  const handleDelete = async () => {
    if (!id || !window.confirm('Delete this ticket?')) return
    setDeleting(true)
    try {
      await deleteTicket(id)
      navigate('/tickets', { replace: true })
    } catch (err) {
      setSubmitError(getErrorMessage(err))
    } finally {
      setDeleting(false)
    }
  }

  if (loading) {
    return <div className="text-gray-500">Loading…</div>
  }

  if (error || !ticket) {
    return (
      <div className="rounded-md bg-red-50 border border-red-200 text-red-700 px-4 py-3">
        {error || 'Ticket not found.'}
      </div>
    )
  }

  const nextStatuses = NEXT_STATUS[ticket.status]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-semibold text-gray-900">Ticket #{ticket.id}</h1>
        <div className="flex gap-2">
          <StatusBadge status={ticket.status} />
          <PriorityBadge priority={ticket.priority} />
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-2">
        <div>
          <span className="text-sm font-medium text-gray-500">Assignee</span>
          <p className="text-gray-900">{ticket.assignedToUsername ?? 'Unassigned'}</p>
        </div>
        <div>
          <span className="text-sm font-medium text-gray-500">Created</span>
          <p className="text-gray-900">{formatDate(ticket.createdAt)}</p>
        </div>
      </div>

      <form onSubmit={handleUpdate} className="max-w-xl space-y-4">
        <h2 className="text-lg font-medium text-gray-900">Edit ticket</h2>
        {submitError && (
          <div className="rounded-md bg-red-50 border border-red-200 text-red-700 px-3 py-2 text-sm">
            {submitError}
          </div>
        )}
        <div>
          <label htmlFor="edit-title" className="block text-sm font-medium text-gray-700 mb-1">
            Title (5–100 characters)
          </label>
          <input
            id="edit-title"
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
        <div>
          <label htmlFor="edit-description" className="block text-sm font-medium text-gray-700 mb-1">
            Description (max 500)
          </label>
          <textarea
            id="edit-description"
            rows={4}
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <p className="mt-1 text-xs text-gray-500">{editDescription.length}/500</p>
        </div>
        <div className="flex flex-wrap gap-4">
          <div>
            <label htmlFor="edit-status" className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              id="edit-status"
              value={editStatus}
              onChange={(e) => setEditStatus(e.target.value as TicketStatus)}
              className="rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value={ticket.status}>{ticket.status.replace('_', ' ')}</option>
              {nextStatuses.filter((s) => s !== ticket.status).map((s) => (
                <option key={s} value={s}>
                  {s.replace('_', ' ')}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="edit-priority" className="block text-sm font-medium text-gray-700 mb-1">
              Priority
            </label>
            <select
              id="edit-priority"
              value={editPriority}
              onChange={(e) => setEditPriority(e.target.value as TicketPriority)}
              className="rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="LOW">LOW</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HIGH">HIGH</option>
            </select>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={updating}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
          >
            {updating ? 'Saving…' : 'Save changes'}
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="rounded-md border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
          >
            {deleting ? 'Deleting…' : 'Delete ticket'}
          </button>
        </div>
      </form>

      {isAdmin && (
        <form onSubmit={handleAssign} className="max-w-xl p-4 bg-gray-50 rounded-lg border border-gray-200">
          <h2 className="text-lg font-medium text-gray-900 mb-2">Assign to user (ADMIN)</h2>
          {assignError && (
            <div className="rounded-md bg-red-50 border border-red-200 text-red-700 px-3 py-2 text-sm mb-2">
              {assignError}
            </div>
          )}
          <div className="flex flex-wrap gap-2 items-end">
            <div>
              <label htmlFor="assign-userId" className="block text-sm font-medium text-gray-700 mb-1">
                User ID
              </label>
              <input
                id="assign-userId"
                type="number"
                min={1}
                value={assignUserId}
                onChange={(e) => setAssignUserId(e.target.value)}
                placeholder="e.g. 2"
                className="rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 w-28"
              />
            </div>
            <button
              type="submit"
              disabled={assigning}
              className="rounded-md bg-gray-700 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
            >
              {assigning ? 'Assigning…' : 'Assign'}
            </button>
          </div>
        </form>
      )}

      <p>
        <button
          type="button"
          onClick={() => navigate('/tickets')}
          className="text-blue-600 hover:underline text-sm"
        >
          Back to tickets
        </button>
      </p>
    </div>
  )
}
