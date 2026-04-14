import { motion, AnimatePresence } from 'framer-motion'
import { Play, RotateCcw, Home, Settings } from 'lucide-react'

interface PauseMenuProps {
  isOpen: boolean
  onResume: () => void
  onRestart: () => void
  onQuit: () => void
}

export function PauseMenu({ isOpen, onResume, onRestart, onQuit }: PauseMenuProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="panel-glass p-8 max-w-sm w-full"
          >
            <h2 className="text-4xl font-black racing-font text-center mb-8 text-glow">
              PAUSED
            </h2>

            <div className="space-y-4">
              <button
                onClick={onResume}
                className="w-full btn-primary flex items-center justify-center gap-3"
              >
                <Play className="w-6 h-6" />
                RESUME
              </button>

              <button
                onClick={onRestart}
                className="w-full btn-secondary flex items-center justify-center gap-3"
              >
                <RotateCcw className="w-6 h-6" />
                RESTART
              </button>

              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => {}}
                  className="btn-secondary flex flex-col items-center gap-2 py-4"
                >
                  <Settings className="w-6 h-6" />
                  <span className="text-xs">Settings</span>
                </button>

                <button
                  onClick={onQuit}
                  className="btn-secondary flex flex-col items-center gap-2 py-4"
                >
                  <Home className="w-6 h-6" />
                  <span className="text-xs">Quit</span>
                </button>
              </div>
            </div>

            <div className="mt-8 text-center text-sm text-gray-500">
              <p>Press ESC to resume</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
