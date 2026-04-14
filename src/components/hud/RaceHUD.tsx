import { Zap, Flag, Clock, Trophy } from 'lucide-react'

interface RaceHUDProps {
  speed: number
  rpm: number
  gear: number
  lap: number
  totalLaps: number
  position: number
  lapTime: number
  totalTime: number
  nitro: number
  nitroActive: boolean
}

export function RaceHUD({
  speed,
  rpm,
  gear,
  lap,
  totalLaps,
  position,
  lapTime,
  nitro,
  nitroActive,
}: RaceHUDProps) {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    const ms = Math.floor((seconds % 1) * 100)
    return `${mins}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`
  }

  return (
    <div className="absolute inset-0 pointer-events-none z-10">
      {/* Top Info Bar */}
      <div className="absolute top-20 left-1/2 -translate-x-1/2 flex items-center gap-6">
        {/* Lap Counter */}
        <div className="flex items-center gap-2 panel-glass px-4 py-2">
          <Flag className="w-5 h-5 text-racing-accent" />
          <span className="font-bold racing-font text-lg">
            Lap {lap}/{totalLaps}
          </span>
        </div>

        {/* Position */}
        <div className="flex items-center gap-2 panel-glass px-4 py-2">
          <Trophy className="w-5 h-5 text-racing-gold" />
          <span className="font-bold racing-font text-lg">
            {position}<sup>st</sup>
          </span>
        </div>

        {/* Lap Time */}
        <div className="flex items-center gap-2 panel-glass px-4 py-2">
          <Clock className="w-5 h-5 text-racing-accent2" />
          <span className="font-bold racing-font text-lg font-mono">
            {formatTime(lapTime)}
          </span>
        </div>
      </div>

      {/* Speedometer (Bottom Left) */}
      <div className="absolute bottom-8 left-8">
        <div className="relative w-48 h-48">
          {/* SVG Speedometer */}
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <defs>
              <linearGradient id="speedGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0066ff" />
                <stop offset="50%" stopColor="#ffaa00" />
                <stop offset="100%" stopColor="#ff2d2d" />
              </linearGradient>
            </defs>
            {/* Background arc */}
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="8"
              strokeDasharray="200 264"
            />
            {/* Speed arc */}
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke="url(#speedGradient)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${(speed / 300) * 200} 264`}
              className="transition-all duration-100"
            />
          </svg>

          {/* Speed text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-black racing-font text-glow">
              {Math.round(speed)}
            </span>
            <span className="text-sm text-gray-400 font-bold">KM/H</span>
          </div>

          {/* Gear indicator */}
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-12 h-12 bg-racing-accent rounded-full flex items-center justify-center">
            <span className="text-2xl font-black racing-font">{gear}</span>
          </div>
        </div>

        {/* RPM bar */}
        <div className="mt-4 w-48">
          <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span>RPM</span>
            <span>{Math.round(rpm / 1000)}k</span>
          </div>
          <div className="h-3 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-racing-accent2 via-racing-gold to-racing-accent transition-all duration-100"
              style={{ width: `${(rpm / 8000) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Nitro (Bottom Right) */}
      <div className="absolute bottom-8 right-8">
        <div className="panel-glass p-4 rounded-2xl">
          <div className="flex items-center gap-3 mb-3">
            <Zap className={`w-6 h-6 ${nitroActive ? 'text-cyan-400 animate-pulse' : 'text-gray-400'}`} />
            <span className={`font-bold racing-font ${nitroActive ? 'text-cyan-400' : 'text-white'}`}>
              NITRO
            </span>
          </div>
          <div className="w-40 h-6 bg-gray-800 rounded-full overflow-hidden border-2 border-gray-700">
            <div
              className={`h-full transition-all duration-100 ${
                nitroActive
                  ? 'bg-gradient-to-r from-cyan-400 to-blue-500 animate-pulse'
                  : 'bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500'
              }`}
              style={{ width: `${nitro}%` }}
            />
          </div>
          <p className="text-xs text-gray-500 mt-2 text-center">
            Press SHIFT or N for boost
          </p>
        </div>

        {/* Controls hint */}
        <div className="mt-4 panel-glass p-3 rounded-xl text-xs text-gray-400">
          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
            <span>WASD / Arrows</span>
            <span>Drive</span>
            <span>SPACE</span>
            <span>Handbrake</span>
            <span>SHIFT / N</span>
            <span>Nitro</span>
            <span>C</span>
            <span>Camera</span>
          </div>
        </div>
      </div>

      {/* Position list (Right side) */}
      <div className="absolute top-1/2 right-8 -translate-y-1/2 panel-glass p-4 rounded-xl">
        <h3 className="text-sm font-bold text-gray-400 mb-2 uppercase tracking-wider">Standings</h3>
        {['You', 'Racer 1', 'Racer 2', 'Racer 3'].map((name, i) => (
          <div
            key={i}
            className={`flex items-center gap-3 py-2 ${i === 0 ? 'text-racing-accent' : 'text-gray-400'}`}
          >
            <span className="w-6 text-center font-bold">{i + 1}</span>
            <span className="text-sm">{name}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
