import { Link, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function Layout() {
  const { logout, username } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-4">
            <Link
              to="/tickets"
              className="text-lg font-semibold text-gray-800 hover:text-gray-600"
            >
              TicketEase
            </Link>
            <Link
              to="/tickets"
              className="text-gray-600 hover:text-gray-900"
            >
              Tickets
            </Link>
            <Link
              to="/tickets/new"
              className="text-gray-600 hover:text-gray-900"
            >
              New ticket
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">{username ?? 'User'}</span>
            <button
              type="button"
              onClick={handleLogout}
              className="text-sm text-gray-600 hover:text-gray-900 underline"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>
      <main className="max-w-6xl mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
