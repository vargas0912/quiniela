import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Target, Trophy, BarChart3, ArrowRight, Star, Shield, Zap } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

function useCountdown(targetDate: Date) {
  const [time, setTime] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 })

  useEffect(() => {
    function tick() {
      const diff = targetDate.getTime() - Date.now()
      if (diff <= 0) { setTime({ days: 0, hours: 0, minutes: 0, seconds: 0 }); return }
      setTime({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      })
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [targetDate])

  return time
}

const WC_START = new Date('2026-06-11T14:00:00-05:00')

export function Home() {
  const { player } = useAuth()
  const countdown = useCountdown(WC_START)

  const pads = (n: number) => String(n).padStart(2, '0')

  return (
    <div className="min-h-screen field-bg">
      {/* Hero */}
      <div className="relative overflow-hidden">
        {/* Radial glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-pitch-600/30 blur-3xl" />
          <div className="absolute top-1/4 right-1/4 w-[300px] h-[300px] rounded-full bg-gold-500/10 blur-3xl" />
        </div>

        <div className="max-w-6xl mx-auto px-4 pt-16 pb-20 text-center relative">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border-gold-500/30 border mb-8">
            <span className="w-2 h-2 rounded-full bg-gold-400 animate-pulse-slow" />
            <span className="text-gold-400 text-sm font-medium">USA · Canada · Mexico 2026</span>
          </div>

          {/* Ball */}
          <div className="text-7xl mb-4 inline-block animate-bounce-ball select-none">⚽</div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-6xl font-black text-white mb-3 tracking-tight leading-none">
            QUINIELA
            <br />
            <span className="text-gold-400">MUNDIAL 2026</span>
          </h1>
          <p className="text-gray-400 text-lg mb-10 max-w-lg mx-auto">
            Predice los marcadores, acumula puntos y demuestra que eres el mejor analista de tu trabajo.
          </p>

          {/* Countdown */}
          <div className="flex items-center justify-center gap-3 sm:gap-6 mb-10">
            {[
              { value: countdown.days, label: 'Días' },
              { value: countdown.hours, label: 'Horas' },
              { value: countdown.minutes, label: 'Min' },
              { value: countdown.seconds, label: 'Seg' },
            ].map(({ value, label }) => (
              <div key={label} className="flex flex-col items-center">
                <div className="glass rounded-xl w-16 sm:w-20 h-16 sm:h-20 flex items-center justify-center">
                  <span className="text-2xl sm:text-3xl font-black text-white tabular-nums">
                    {pads(value)}
                  </span>
                </div>
                <span className="text-xs text-gray-500 mt-1.5 uppercase tracking-wider">{label}</span>
              </div>
            ))}
          </div>

          {/* CTA */}
          {player ? (
            <Link to="/predictions" className="btn-primary inline-flex items-center gap-2 text-base">
              Ver mis predicciones <ArrowRight size={18} />
            </Link>
          ) : (
            <Link to="/login" className="btn-primary inline-flex items-center gap-2 text-base">
              Únete a la quiniela <ArrowRight size={18} />
            </Link>
          )}
        </div>
      </div>

      {/* How it works */}
      <div className="max-w-6xl mx-auto px-4 pb-16">
        <h2 className="text-center text-2xl font-bold text-white mb-2">¿Cómo funciona?</h2>
        <p className="text-center text-gray-500 mb-10 text-sm">Simple y divertido, en 3 pasos</p>

        <div className="grid sm:grid-cols-3 gap-6 mb-16">
          {[
            {
              icon: Target,
              color: 'text-gold-400 bg-gold-400/10',
              step: '01',
              title: 'Predice los marcadores',
              desc: 'Ingresa tu predicción exacta para cada partido antes de que empiece.',
            },
            {
              icon: BarChart3,
              color: 'text-green-400 bg-green-400/10',
              step: '02',
              title: 'Acumula puntos',
              desc: 'Resultado exacto = 3 pts. Ganador correcto = 1 pt. En fases eliminatorias los puntos se multiplican.',
            },
            {
              icon: Trophy,
              color: 'text-amber-400 bg-amber-400/10',
              step: '03',
              title: 'Gana la quiniela',
              desc: 'Sigue la clasificación en tiempo real y lidera el ranking de tu grupo.',
            },
          ].map(({ icon: Icon, color, step, title, desc }) => (
            <div key={step} className="glass rounded-2xl p-6 relative overflow-hidden">
              <div className="absolute top-4 right-4 text-4xl font-black text-white/5">{step}</div>
              <div className={`inline-flex p-3 rounded-xl ${color} mb-4`}>
                <Icon size={22} />
              </div>
              <h3 className="font-bold text-white mb-2">{title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>

        {/* Scoring table */}
        <div className="glass rounded-2xl p-6 max-w-2xl mx-auto">
          <h3 className="font-bold text-white mb-4 text-center flex items-center justify-center gap-2">
            <Star size={16} className="text-gold-400" /> Sistema de puntuación
          </h3>
          <div className="space-y-2">
            {[
              { scenario: 'Marcador exacto', points: '3 pts', color: 'text-gold-400', icon: '🎯' },
              { scenario: 'Ganador o empate correcto', points: '1 pt', color: 'text-green-400', icon: '✅' },
              { scenario: 'Predicción incorrecta', points: '0 pts', color: 'text-gray-500', icon: '❌' },
            ].map(({ scenario, points, color, icon }) => (
              <div key={scenario} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                <div className="flex items-center gap-2 text-sm text-gray-300">
                  <span>{icon}</span> {scenario}
                </div>
                <span className={`font-bold text-sm ${color}`}>{points}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 p-3 bg-gold-500/10 rounded-xl border border-gold-500/20">
            <div className="flex items-center gap-2 text-sm text-gold-300">
              <Zap size={14} />
              <span className="font-medium">Multiplicador de fase:</span>
              <span className="text-gray-400">×2 Octavos · ×3 Cuartos · ×4 Semis · ×6 Final</span>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="grid sm:grid-cols-3 gap-4 mt-8">
          {[
            { icon: Shield, text: 'Sin registro de email — solo tu nombre y un PIN de 4 dígitos' },
            { icon: Zap, text: 'Clasificación en tiempo real — siempre actualizada' },
            { icon: Trophy, text: 'Seguimiento de todos los partidos del Mundial 2026' },
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-3 p-4 rounded-xl bg-white/3 border border-white/5">
              <Icon size={18} className="text-gold-400 shrink-0" />
              <span className="text-gray-400 text-sm">{text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
