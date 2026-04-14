import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, Lock, Check, Zap } from 'lucide-react'
import { useGameStore } from '../../stores/gameStore'
import { cars, getCarById } from '../../data/cars'

export function CarSelectScreen() {
  const { player, setScreen, updatePlayer, addMoney, unlockCar } = useGameStore()
  const [selectedCar, setSelectedCar] = useState(player.selectedCar)
  const [showConfirm, setShowConfirm] = useState(false)

  const currentCar = getCarById(selectedCar)
  const isUnlocked = player.unlockedCars.includes(selectedCar)
  const canAfford = player.money >= (currentCar?.price || 0)

  const handleSelect = () => {
    if (isUnlocked) {
      updatePlayer({ selectedCar })
      setScreen('menu')
    } else if (canAfford) {
      setShowConfirm(true)
    }
  }

  const handlePurchase = () => {
    if (currentCar && canAfford) {
      addMoney(-currentCar.price)
      unlockCar(currentCar.id)
      updatePlayer({ selectedCar: currentCar.id })
      setShowConfirm(false)
    }
  }

  const getStatPercentage = (value: number) => `${value}%`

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
        <h1 className="text-xl sm:text-2xl font-bold racing-font">SELECT CAR</h1>
        <div className="w-10 sm:w-12" />
      </div>

      {/* Car List - Horizontal Scroll */}
      <div className="flex-shrink-0 h-48 sm:h-56 mb-4 overflow-x-auto overflow-y-hidden">
        <div className="flex gap-3 sm:gap-4 h-full items-center px-2">
          {cars.map((car, index) => {
            const isSelected = car.id === selectedCar
            const unlocked = player.unlockedCars.includes(car.id)

            return (
              <motion.button
                key={car.id}
                initial={{ x: 100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => setSelectedCar(car.id)}
                className={`
                  relative flex-shrink-0 w-36 sm:w-44 h-40 sm:h-48 rounded-xl overflow-hidden
                  transition-all duration-300
                  ${isSelected ? 'ring-2 sm:ring-4 ring-racing-accent scale-105' : 'ring-1 sm:ring-2 ring-white/10'}
                  ${!unlocked ? 'opacity-70' : ''}
                `}
                style={{ background: `linear-gradient(135deg, ${car.color}20, #1a1a2e)` }}
              >
                {/* Car Preview */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div
                    className="w-20 h-10 sm:w-24 sm:h-12 rounded-lg transform rotate-12"
                    style={{ backgroundColor: car.color, boxShadow: `0 0 30px ${car.color}50` }}
                  />
                </div>

                {/* Info */}
                <div className="absolute bottom-0 left-0 right-0 p-2 sm:p-3 bg-gradient-to-t from-black/90 to-transparent">
                  <h3 className="text-sm sm:text-base font-bold racing-font mb-0.5 leading-tight">{car.name}</h3>
                  <p className="text-xs text-gray-400 capitalize">{car.type} Class</p>
                  
                  {!unlocked && (
                    <div className="flex items-center gap-1 mt-1 text-racing-gold">
                      <Lock className="w-3 h-3" />
                      <span className="font-bold text-xs">{car.price.toLocaleString()} CR</span>
                    </div>
                  )}
                  
                  {unlocked && isSelected && (
                    <div className="flex items-center gap-1 mt-1 text-green-400">
                      <Check className="w-3 h-3" />
                      <span className="font-bold text-xs">SELECTED</span>
                    </div>
                  )}
                </div>
              </motion.button>
            )
          })}
        </div>
      </div>

      {/* Stats Panel - Always at bottom */}
      {currentCar && (
        <motion.div
          key={currentCar.id}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex-1 flex flex-col min-h-0 panel-glass p-3 sm:p-4 rounded-xl overflow-y-auto"
        >
          <div className="grid grid-cols-2 gap-2 sm:gap-3 mb-3">
            <div>
              <div className="flex justify-between text-xs sm:text-sm mb-0.5">
                <span className="text-gray-400">Speed</span>
                <span className="font-bold">{currentCar.stats.speed}</span>
              </div>
              <div className="stat-bar h-1.5 sm:h-2">
                <div
                  className="stat-bar-fill"
                  style={{ width: getStatPercentage(currentCar.stats.speed) }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs sm:text-sm mb-0.5">
                <span className="text-gray-400">Acceleration</span>
                <span className="font-bold">{currentCar.stats.acceleration}</span>
              </div>
              <div className="stat-bar h-1.5 sm:h-2">
                <div
                  className="stat-bar-fill"
                  style={{ width: getStatPercentage(currentCar.stats.acceleration) }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs sm:text-sm mb-0.5">
                <span className="text-gray-400">Handling</span>
                <span className="font-bold">{currentCar.stats.handling}</span>
              </div>
              <div className="stat-bar h-1.5 sm:h-2">
                <div
                  className="stat-bar-fill"
                  style={{ width: getStatPercentage(currentCar.stats.handling) }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs sm:text-sm mb-0.5">
                <span className="text-gray-400">Nitro</span>
                <span className="font-bold">{currentCar.stats.nitro}</span>
              </div>
              <div className="stat-bar h-1.5 sm:h-2">
                <div
                  className="stat-bar-fill"
                  style={{ width: getStatPercentage(currentCar.stats.nitro) }}
                />
              </div>
            </div>
          </div>

          <button
            onClick={handleSelect}
            disabled={!isUnlocked && !canAfford}
            className={`
              w-full py-3 sm:py-4 rounded-xl font-bold racing-font text-sm sm:text-lg transition-all mt-auto flex-shrink-0
              ${isUnlocked 
                ? 'bg-racing-accent hover:bg-racing-accent/80 shadow-lg shadow-racing-accent/30' 
                : canAfford 
                  ? 'bg-racing-gold hover:bg-racing-gold/80 text-black'
                  : 'bg-gray-700 text-gray-500 cursor-not-allowed'
              }
            `}
          >
            {isUnlocked 
              ? 'SELECT CAR' 
              : canAfford 
                ? `BUY FOR ${currentCar.price.toLocaleString()} CR`
                : `NEED ${(currentCar.price - player.money).toLocaleString()} CR MORE`
            }
          </button>
        </motion.div>
      )}

      {/* Purchase Confirmation */}
      <AnimatePresence>
        {showConfirm && currentCar && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="panel-glass p-6 sm:p-8 max-w-sm w-full text-center mx-4"
            >
              <Zap className="w-12 h-12 sm:w-16 sm:h-16 text-racing-gold mx-auto mb-4" />
              <h2 className="text-xl sm:text-2xl font-bold racing-font mb-2">Confirm Purchase</h2>
              <p className="text-gray-400 mb-6 text-sm sm:text-base">
                Buy {currentCar.name} for {currentCar.price.toLocaleString()} CR?
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowConfirm(false)}
                  className="flex-1 btn-secondary text-sm sm:text-base py-2 sm:py-3"
                >
                  Cancel
                </button>
                <button
                  onClick={handlePurchase}
                  className="flex-1 btn-primary text-sm sm:text-base py-2 sm:py-3"
                >
                  Buy Now
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
