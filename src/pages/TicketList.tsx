import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getTickets } from '../api/tickets'
import { getErrorMessage } from '../api/errors'
import { StatusBadge } from '../components/StatusBadge'
import { PriorityBadge } from '../components/PriorityBadge'
import type { Ticket } from '../types'

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleString()
  } catch {
    return iso
  }
}

export function TicketList() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    getTickets()
      .then((data) => {
        if (!cancelled) setTickets(data)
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
  }, [])

  if (loading) {
    return (
      <div className="text-gray-500">
        Loading tickets…
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-md bg-red-50 border border-red-200 text-red-700 px-4 py-3">
        {error}
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-xl font-semibold text-gray-900 mb-4">Tickets</h1>
      <div className="overflow-x-auto hidden md:block">
        <table className="min-w-full divide-y divide-gray-200 border border-gray-200 rounded-lg overflow-hidden bg-white">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                ID
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Title
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Priority
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Assignee
              </th>
              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Created
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {tickets.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                  No tickets yet. Create one to get started.
                </td>
              </tr>
            ) : (
              tickets.map((t) => (
                <tr key={t.id} className="hover:bg-gray-50">
                  <td className="px-4 py-2 text-sm text-gray-900">{t.id}</td>
                  <td className="px-4 py-2 text-sm">
                    <Link
                      to={`/tickets/${t.id}`}
                      className="text-blue-600 hover:underline font-medium"
                    >
                      {t.title}
                    </Link>
                  </td>
                  <td className="px-4 py-2">
                    <StatusBadge status={t.status} />
                  </td>
                  <td className="px-4 py-2">
                    <PriorityBadge priority={t.priority} />
                  </td>
                  <td className="px-4 py-2 text-sm text-gray-600">
                    {t.assignedToUsername ?? '—'}
                  </td>
                  <td className="px-4 py-2 text-sm text-gray-500">
                    {formatDate(t.createdAt)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="md:hidden space-y-3">
        {tickets.length === 0 ? (
          <p className="text-gray-500">No tickets yet. Create one to get started.</p>
        ) : (
          tickets.map((t) => (
            <Link
              key={t.id}
              to={`/tickets/${t.id}`}
              className="block p-4 bg-white border border-gray-200 rounded-lg shadow-sm hover:border-gray-300"
            >
              <div className="font-medium text-gray-900">{t.title}</div>
              <div className="mt-1 flex flex-wrap gap-2">
                <StatusBadge status={t.status} />
                <PriorityBadge priority={t.priority} />
              </div>
              <div className="mt-1 text-sm text-gray-500">
                Assignee: {t.assignedToUsername ?? '—'} · {formatDate(t.createdAt)}
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  )
}
