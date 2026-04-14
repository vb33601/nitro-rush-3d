import { motion } from 'framer-motion'
import { Trophy, Clock, ChevronLeft, RotateCcw, Play, Star } from 'lucide-react'
import { useGameStore } from '../../stores/gameStore'

export function ResultsScreen() {
  const { race, setScreen } = useGameStore()

  // Calculate rewards
  const positionReward = race.position === 1 ? 5000 : race.position === 2 ? 3000 : 1000
  const timeBonus = Math.max(0, 10000 - race.totalTime * 10)
  const totalReward = positionReward + Math.floor(timeBonus)

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    const ms = Math.floor((seconds % 1) * 1000)
    return `${mins}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(3, '0')}`
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-8 safe-area-top safe-area-bottom">
      {/* Background effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-racing-accent/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-racing-accent2/10 rounded-full blur-3xl" />
      </div>

      {/* Trophy */}
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', duration: 0.8 }}
        className="mb-8"
      >
        <Trophy className={`w-24 h-24 ${
          race.position === 1 ? 'text-racing-gold' :
          race.position === 2 ? 'text-racing-silver' :
          race.position === 3 ? 'text-racing-bronze' :
          'text-gray-500'
        }`} />
      </motion.div>

      {/* Position */}
      <motion.h1
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="text-6xl font-black racing-font text-glow mb-2"
      >
        {race.position === 1 ? 'VICTORY!' :
         race.position === 2 ? '2nd PLACE' :
         race.position === 3 ? '3rd PLACE' :
         `${race.position}th PLACE`}
      </motion.h1>

      <motion.p
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="text-xl text-gray-400 mb-8"
      >
        Race Complete!
      </motion.p>

      {/* Stats */}
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="panel-glass p-8 w-full max-w-md mb-8"
      >
        <div className="grid grid-cols-2 gap-6 mb-6">
          <div className="text-center">
            <Clock className="w-6 h-6 text-racing-accent mx-auto mb-2" />
            <p className="text-sm text-gray-400">Total Time</p>
            <p className="text-2xl font-bold racing-font font-mono">
              {formatTime(race.totalTime)}
            </p>
          </div>
          <div className="text-center">
            <Star className="w-6 h-6 text-racing-gold mx-auto mb-2" />
            <p className="text-sm text-gray-400">Best Lap</p>
            <p className="text-2xl font-bold racing-font font-mono">
              {race.lapTimes.length > 0
                ? formatTime(Math.min(...race.lapTimes))
                : '--:--'}
            </p>
          </div>
        </div>

        {/* Rewards */}
        <div className="border-t border-white/10 pt-6">
          <h3 className="text-sm text-gray-400 uppercase tracking-wider mb-4 text-center">
            Rewards
          </h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-400">Position Bonus</span>
              <span className="font-bold text-racing-gold">+{positionReward} CR</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Time Bonus</span>
              <span className="font-bold text-racing-gold">+{Math.floor(timeBonus)} CR</span>
            </div>
            <div className="border-t border-white/10 pt-2 flex justify-between">
              <span className="font-bold">Total</span>
              <span className="font-bold text-racing-accent text-xl">+{totalReward} CR</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Buttons */}
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="flex gap-4"
      >
        <button
          onClick={() => setScreen('track-select')}
          className="btn-secondary flex items-center gap-2"
        >
          <ChevronLeft className="w-5 h-5" />
          Tracks
        </button>
        
        <button
          onClick={() => setScreen('race')}
          className="btn-primary flex items-center gap-2"
        >
          <RotateCcw className="w-5 h-5" />
          Retry
        </button>
        
        <button
          onClick={() => setScreen('race')}
          className="btn-primary flex items-center gap-2"
        >
          <Play className="w-5 h-5" />
          Next
        </button>
      </motion.div>
    </div>
  )
}
