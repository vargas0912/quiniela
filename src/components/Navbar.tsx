import { Link, useLocation } from 'react-router-dom'
import { LogOut, Trophy, Target, LayoutDashboard } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export function Navbar() {
  const { player, logout } = useAuth()
  const { pathname } = useLocation()

  const links = [
    { to: '/predictions', label: 'Predicciones', icon: Target },
    { to: '/leaderboard', label: 'Clasificación', icon: Trophy },
    ...(player?.is_admin ? [{ to: '/admin', label: 'Admin', icon: LayoutDashboard }] : []),
  ]

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-pitch-900/80 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg shrink-0">
          <span className="text-2xl">⚽</span>
          <span className="hidden sm:block text-white">
            Quiniela <span className="text-gold-400">2026</span>
          </span>
        </Link>

        {player && (
          <nav className="flex items-center gap-1">
            {links.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors
                  ${pathname === to
                    ? 'bg-gold-500/20 text-gold-400'
                    : 'text-gray-400 hover:text-white hover:bg-white/10'
                  }`}
              >
                <Icon size={15} />
                <span className="hidden sm:block">{label}</span>
              </Link>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-3">
          {player ? (
            <>
              <span className="text-sm text-gray-400 hidden sm:block">
                Hola, <span className="text-white font-medium">{player.nickname}</span>
              </span>
              <button
                onClick={logout}
                className="flex items-center gap-1.5 text-gray-400 hover:text-white transition-colors text-sm"
                title="Salir"
              >
                <LogOut size={16} />
                <span className="hidden sm:block">Salir</span>
              </button>
            </>
          ) : (
            <Link to="/login" className="btn-primary text-sm py-2">
              Ingresar
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
