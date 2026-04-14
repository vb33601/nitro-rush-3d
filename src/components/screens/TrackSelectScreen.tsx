import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, MapPin, Clock, Star, Lock, Play } from 'lucide-react'
import { useGameStore } from '../../stores/gameStore'
import { tracks, getTrackById } from '../../data/tracks'
import type { GameMode } from '../../types'

const difficultyColors = {
  easy: 'text-green-400',
  medium: 'text-yellow-400',
  hard: 'text-orange-400',
  extreme: 'text-red-500',
}

export function TrackSelectScreen() {
  const { player, setScreen, startRace } = useGameStore()
  const [selectedTrack, setSelectedTrack] = useState(tracks[0].id)
  const [, setSelectedMode] = useState<GameMode>('quick-race')
  const [showModeSelect, setShowModeSelect] = useState(false)

  const currentTrack = getTrackById(selectedTrack)
  const isUnlocked = currentTrack?.unlocked || player.careerProgress[selectedTrack]

  const handleStart = () => {
    if (isUnlocked && currentTrack) {
      setShowModeSelect(true)
    }
  }

  const handleModeSelect = (mode: GameMode) => {
    setSelectedMode(mode)
    startRace(selectedTrack, mode)
  }

  return (
    <div className="w-full h-full flex flex-col p-4 sm:p-6 safe-area-top safe-area-bottom overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <button
          onClick={() => setScreen('menu')}
          className="p-2 hover:bg-white/10 rounded-lg transition-colors"
        >
          <ChevronLeft className="w-6 h-6 sm:w-8 sm:h-8" />
        </button>
        <h1 className="text-xl sm:text-2xl font-bold racing-font">SELECT TRACK</h1>
        <div className="w-10 sm:w-12" />
      </div>

      {/* Track Grid - Scrollable */}
      <div className="flex-1 overflow-y-auto min-h-0 mb-4 pr-1">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 pb-4">
          {tracks.map((track, index) => {
            const unlocked = track.unlocked || player.careerProgress[track.id]
            const isSelected = track.id === selectedTrack

            return (
              <motion.button
                key={track.id}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: index * 0.03 }}
                onClick={() => unlocked && setSelectedTrack(track.id)}
                disabled={!unlocked}
                className={`
                  relative rounded-xl overflow-hidden p-3 sm:p-4 text-left
                  transition-all duration-300 flex flex-col
                  ${isSelected ? 'ring-2 sm:ring-4 ring-racing-accent' : 'ring-1 sm:ring-2 ring-white/10'}
                  ${!unlocked ? 'opacity-50 cursor-not-allowed' : 'hover:ring-white/30'}
                `}
                style={{
                  background: `linear-gradient(135deg, ${getTrackColor(track.type)}30, #1a1a2e)`,
                  minHeight: '120px',
                  maxHeight: '160px',
                }}
              >
                {!unlocked && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-10">
                    <div className="flex flex-col items-center">
                      <Lock className="w-6 h-6 sm:w-8 sm:h-8 text-gray-500 mb-1" />
                      <span className="text-xs text-gray-500 uppercase tracking-wider">Locked</span>
                    </div>
                  </div>
                )}

                {/* Track Info */}
                <div className="relative z-0 flex flex-col h-full justify-between">
                  <div>
                    <div className="flex items-center gap-1.5 sm:gap-2 mb-1">
                      <MapPin className="w-3 h-3 sm:w-4 sm:h-4 text-racing-accent" />
                      <span className="text-xs uppercase tracking-wider text-gray-400">
                        {track.type}
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold racing-font mb-0.5 leading-tight">{track.name}</h3>
                    <p className="text-xs text-gray-400 line-clamp-1 sm:line-clamp-2">{track.description}</p>
                  </div>

                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-gray-400">
                        {(track.length / 1000).toFixed(1)}km
                      </span>
                      <span className="text-gray-600">|</span>
                      <span className="text-gray-400">
                        {track.laps} laps
                      </span>
                    </div>
                    <span className={`text-xs font-bold uppercase ${difficultyColors[track.difficulty]}`}>
                      {track.difficulty}
                    </span>
                  </div>
                </div>
              </motion.button>
            )
          })}
        </div>
      </div>

      {/* Start Race Button - Fixed at bottom */}
      <div className="flex-shrink-0 pb-2">
        <button
          onClick={handleStart}
          disabled={!isUnlocked}
          className={`
            w-full py-3 sm:py-4 rounded-xl font-bold racing-font text-lg sm:text-xl transition-all
            ${isUnlocked 
              ? 'bg-racing-accent hover:bg-racing-accent/80 shadow-lg shadow-racing-accent/30' 
              : 'bg-gray-700 text-gray-500 cursor-not-allowed'
            }
          `}
        >
          {isUnlocked ? 'START RACE' : 'TRACK LOCKED'}
        </button>
      </div>

      {/* Mode Selection Modal */}
      <AnimatePresence>
        {showModeSelect && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="panel-glass p-6 sm:p-8 max-w-md w-full mx-4"
            >
              <h2 className="text-2xl sm:text-3xl font-bold racing-font text-center mb-6 sm:mb-8">
                SELECT MODE
              </h2>

              <div className="space-y-3 sm:space-y-4">
                <button
                  onClick={() => handleModeSelect('quick-race')}
                  className="w-full p-4 sm:p-6 rounded-xl bg-white/5 hover:bg-white/10 transition-all text-left"
                >
                  <div className="flex items-center gap-3 sm:gap-4">
                    <Play className="w-6 h-6 sm:w-8 sm:h-8 text-racing-accent" />
                    <div>
                      <h3 className="text-lg sm:text-xl font-bold mb-0.5">Quick Race</h3>
                      <p className="text-xs sm:text-sm text-gray-400">Jump right into the action</p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => handleModeSelect('time-trial')}
                  className="w-full p-4 sm:p-6 rounded-xl bg-white/5 hover:bg-white/10 transition-all text-left"
                >
                  <div className="flex items-center gap-3 sm:gap-4">
                    <Clock className="w-6 h-6 sm:w-8 sm:h-8 text-racing-accent2" />
                    <div>
                      <h3 className="text-lg sm:text-xl font-bold mb-0.5">Time Trial</h3>
                      <p className="text-xs sm:text-sm text-gray-400">Beat your best lap time</p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => handleModeSelect('career')}
                  className="w-full p-4 sm:p-6 rounded-xl bg-white/5 hover:bg-white/10 transition-all text-left"
                >
                  <div className="flex items-center gap-3 sm:gap-4">
                    <Star className="w-6 h-6 sm:w-8 sm:h-8 text-racing-gold" />
                    <div>
                      <h3 className="text-lg sm:text-xl font-bold mb-0.5">Career</h3>
                      <p className="text-xs sm:text-sm text-gray-400">Complete championship season</p>
                    </div>
                  </div>
                </button>
              </div>

              <button
                onClick={() => setShowModeSelect(false)}
                className="w-full mt-4 sm:mt-6 py-3 text-gray-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function getTrackColor(type: string): string {
  const colors: Record<string, string> = {
    city: '#ff2d2d',
    coastal: '#0099ff',
    mountain: '#00cc66',
    desert: '#ffaa00',
    neon: '#ff00ff',
    snow: '#00ffff',
  }
  return colors[type] || '#ff2d2d'
}
