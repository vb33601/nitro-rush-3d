import { motion } from 'framer-motion'
import { Play, Car, Settings, Trophy, Zap } from 'lucide-react'
import { useGameStore } from '../../stores/gameStore'
import { cars } from '../../data/cars'
import { tracks } from '../../data/tracks'

export function MenuScreen() {
  const { setScreen, player } = useGameStore()

  const unlockedCars = cars.filter(c => player.unlockedCars.includes(c.id)).length
  const totalCars = cars.length

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-4 sm:p-6 safe-area-top safe-area-bottom overflow-hidden">
      {/* Background effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 sm:w-96 h-64 sm:h-96 bg-racing-accent/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-64 sm:w-96 h-64 sm:h-96 bg-racing-accent2/20 rounded-full blur-3xl" />
      </div>

      {/* Logo */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 text-center mb-6 sm:mb-8"
      >
        <div className="flex items-center justify-center gap-2 sm:gap-3 mb-2 sm:mb-4">
          <Zap className="w-8 h-8 sm:w-12 sm:h-12 text-racing-accent" />
        </div>
        <h1 className="text-3xl sm:text-5xl md:text-7xl font-black racing-font text-glow leading-none">
          <span className="text-white">NITRO</span>
          <span className="text-racing-accent">RUSH</span>
        </h1>
        <p className="text-gray-400 mt-1 sm:mt-2 tracking-widest uppercase text-xs sm:text-sm">
          3D Racing Experience
        </p>
      </motion.div>

      {/* Stats */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="flex gap-4 sm:gap-8 mb-6 sm:mb-8 z-10"
      >
        <div className="text-center">
          <div className="text-xl sm:text-2xl font-bold racing-font text-racing-gold">
            {player.money.toLocaleString()}
          </div>
          <div className="text-xs text-gray-500 uppercase tracking-wider">Credits</div>
        </div>
        <div className="text-center">
          <div className="text-xl sm:text-2xl font-bold racing-font text-racing-accent2">
            {unlockedCars}/{totalCars}
          </div>
          <div className="text-xs text-gray-500 uppercase tracking-wider">Cars</div>
        </div>
        <div className="text-center">
          <div className="text-xl sm:text-2xl font-bold racing-font text-white">
            {tracks.filter(t => t.unlocked).length}
          </div>
          <div className="text-xs text-gray-500 uppercase tracking-wider">Tracks</div>
        </div>
      </motion.div>

      {/* Menu Buttons */}
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="flex flex-col gap-3 sm:gap-4 w-full max-w-xs sm:max-w-md z-10"
      >
        <button
          onClick={() => setScreen('track-select')}
          className="w-full py-3 sm:py-4 bg-racing-accent text-white font-bold rounded-xl
                     shadow-lg shadow-racing-accent/30 transition-all duration-200
                     hover:shadow-xl hover:shadow-racing-accent/40 active:scale-95
                     flex items-center justify-center gap-2 sm:gap-3 text-base sm:text-lg"
        >
          <Play className="w-5 h-5 sm:w-6 sm:h-6" />
          Quick Race
        </button>

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <button
            onClick={() => setScreen('car-select')}
            className="py-3 sm:py-4 bg-racing-panel text-white font-bold rounded-xl
                       border border-white/20 transition-all duration-200
                       hover:bg-white/5 active:scale-95
                       flex flex-col items-center gap-1 sm:gap-2"
          >
            <Car className="w-5 h-5 sm:w-6 sm:h-6" />
            <span className="text-xs sm:text-sm">Garage</span>
          </button>
          
          <button
            onClick={() => setScreen('settings')}
            className="py-3 sm:py-4 bg-racing-panel text-white font-bold rounded-xl
                       border border-white/20 transition-all duration-200
                       hover:bg-white/5 active:scale-95
                       flex flex-col items-center gap-1 sm:gap-2"
          >
            <Settings className="w-5 h-5 sm:w-6 sm:h-6" />
            <span className="text-xs sm:text-sm">Settings</span>
          </button>
          
          <button
            onClick={() => setScreen('track-select')}
            className="py-3 sm:py-4 bg-racing-panel text-white font-bold rounded-xl
                       border border-white/20 transition-all duration-200
                       hover:bg-white/5 active:scale-95
                       flex flex-col items-center gap-1 sm:gap-2"
          >
            <Trophy className="w-5 h-5 sm:w-6 sm:h-6" />
            <span className="text-xs sm:text-sm">Career</span>
          </button>
        </div>
      </motion.div>

      {/* Version */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="absolute bottom-4 sm:bottom-8 text-gray-600 text-xs z-10"
      >
        v1.0.0 • PWA Ready • Works Offline
      </motion.div>
    </div>
  )
}
