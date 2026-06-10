import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, Lock, ArrowRight, Eye, EyeOff, Info } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [nickname, setNickname] = useState('')
  const [pin, setPin] = useState('')
  const [showPin, setShowPin] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const { error: err } = await login(nickname, pin)
    setLoading(false)
    if (err) { setError(err); return }
    navigate('/predictions')
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] field-bg flex items-center justify-center px-4">
      <div className="w-full max-w-md animate-slide-up">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-4">⚽</div>
          <h1 className="text-3xl font-black text-white mb-2">Entrar a la quiniela</h1>
          <p className="text-gray-400 text-sm">
            Si es tu primera vez, tu cuenta se crea automáticamente.
          </p>
        </div>

        {/* Card */}
        <div className="glass rounded-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Nickname */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Tu nombre o apodo
              </label>
              <div className="relative">
                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  type="text"
                  value={nickname}
                  onChange={e => setNickname(e.target.value)}
                  placeholder="Ej: Messi10, Capitán Crack..."
                  maxLength={30}
                  autoComplete="username"
                  className="w-full bg-pitch-800 border border-white/20 rounded-xl pl-9 pr-4 py-3
                             text-white placeholder-gray-600 focus:outline-none focus:border-gold-500
                             focus:ring-1 focus:ring-gold-500 transition-colors"
                />
              </div>
            </div>

            {/* PIN */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                PIN de 4 dígitos
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  type={showPin ? 'text' : 'password'}
                  value={pin}
                  onChange={e => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="• • • •"
                  inputMode="numeric"
                  autoComplete="current-password"
                  className="w-full bg-pitch-800 border border-white/20 rounded-xl pl-9 pr-10 py-3
                             text-white placeholder-gray-600 focus:outline-none focus:border-gold-500
                             focus:ring-1 focus:ring-gold-500 transition-colors tracking-widest text-center text-lg"
                />
                <button
                  type="button"
                  onClick={() => setShowPin(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                >
                  {showPin ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
                <Info size={15} className="shrink-0" />
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || !nickname.trim() || pin.length !== 4}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-pitch-900 border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  Entrar <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Info */}
          <div className="mt-6 p-4 bg-pitch-800/50 rounded-xl border border-white/5">
            <p className="text-xs text-gray-500 leading-relaxed">
              <span className="text-gray-400 font-medium">¿Primera vez?</span> Tu cuenta se crea al instante con ese nombre y PIN.{' '}
              <span className="text-gray-400 font-medium">¿Ya tienes cuenta?</span> Ingresa el mismo nombre y PIN desde cualquier dispositivo.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
