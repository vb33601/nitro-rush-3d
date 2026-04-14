import { useRef, useCallback } from 'react'
import { useGameStore } from '../../stores/gameStore'
import { Zap } from 'lucide-react'

export function TouchControls() {
  const { setControl, controls } = useGameStore()
  const touchStartY = useRef<number>(0)
  const touchStartX = useRef<number>(0)

  // Steering zone handlers
  const handleSteeringStart = useCallback((e: React.TouchEvent | React.MouseEvent) => {
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY
    touchStartX.current = clientX
    touchStartY.current = clientY
  }, [])

  const handleSteeringMove = useCallback((e: React.TouchEvent | React.MouseEvent) => {
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
    const deltaX = clientX - touchStartX.current

    if (deltaX < -30) {
      setControl('steerLeft', true)
      setControl('steerRight', false)
    } else if (deltaX > 30) {
      setControl('steerLeft', false)
      setControl('steerRight', true)
    } else {
      setControl('steerLeft', false)
      setControl('steerRight', false)
    }
  }, [setControl])

  const handleSteeringEnd = useCallback(() => {
    setControl('steerLeft', false)
    setControl('steerRight', false)
  }, [setControl])

  // Pedal handlers
  const handleAccelerateStart = useCallback(() => {
    setControl('accelerate', true)
  }, [setControl])

  const handleAccelerateEnd = useCallback(() => {
    setControl('accelerate', false)
  }, [setControl])

  const handleBrakeStart = useCallback(() => {
    setControl('brake', true)
  }, [setControl])

  const handleBrakeEnd = useCallback(() => {
    setControl('brake', false)
  }, [setControl])

  const handleNitroStart = useCallback(() => {
    setControl('nitro', true)
  }, [setControl])

  const handleNitroEnd = useCallback(() => {
    setControl('nitro', false)
  }, [setControl])

  return (
    <>
      {/* Left side - Steering */}
      <div
        className="absolute left-0 top-0 bottom-0 w-1/3 z-20 touch-control-zone"
        onTouchStart={handleSteeringStart}
        onTouchMove={handleSteeringMove}
        onTouchEnd={handleSteeringEnd}
        onMouseDown={handleSteeringStart}
        onMouseMove={handleSteeringMove}
        onMouseUp={handleSteeringEnd}
        onMouseLeave={handleSteeringEnd}
      >
        {/* Steering indicator */}
        <div className="absolute bottom-32 left-8 flex flex-col items-center gap-4 pointer-events-none">
          <div className={`w-20 h-20 rounded-full border-4 flex items-center justify-center transition-all ${
            controls.steerLeft ? 'border-racing-accent bg-racing-accent/20' : 'border-white/20'
          }`}>
            <span className="text-3xl">←</span>
          </div>
          <div className={`w-20 h-20 rounded-full border-4 flex items-center justify-center transition-all ${
            controls.steerRight ? 'border-racing-accent bg-racing-accent/20' : 'border-white/20'
          }`}>
            <span className="text-3xl">→</span>
          </div>
        </div>
      </div>

      {/* Right side - Pedals */}
      <div className="absolute right-0 top-0 bottom-0 w-1/3 z-20 pointer-events-none">
        {/* Accelerate button */}
        <button
          className={`absolute bottom-32 right-8 w-24 h-24 rounded-full pointer-events-auto transition-all ${
            controls.accelerate
              ? 'bg-racing-accent scale-95'
              : 'bg-white/10 hover:bg-white/20'
          }`}
          onTouchStart={handleAccelerateStart}
          onTouchEnd={handleAccelerateEnd}
          onMouseDown={handleAccelerateStart}
          onMouseUp={handleAccelerateEnd}
          onMouseLeave={handleAccelerateEnd}
        >
          <span className="text-3xl">⬆</span>
        </button>

        {/* Brake button */}
        <button
          className={`absolute bottom-32 right-36 w-20 h-20 rounded-full pointer-events-auto transition-all ${
            controls.brake
              ? 'bg-red-600 scale-95'
              : 'bg-white/10 hover:bg-white/20'
          }`}
          onTouchStart={handleBrakeStart}
          onTouchEnd={handleBrakeEnd}
          onMouseDown={handleBrakeStart}
          onMouseUp={handleBrakeEnd}
          onMouseLeave={handleBrakeEnd}
        >
          <span className="text-2xl">⬇</span>
        </button>

        {/* Nitro button */}
        <button
          className={`absolute top-32 right-8 w-16 h-16 rounded-full pointer-events-auto transition-all ${
            controls.nitro
              ? 'bg-cyan-400 scale-95 animate-pulse'
              : 'bg-cyan-600/50 hover:bg-cyan-600'
          }`}
          onTouchStart={handleNitroStart}
          onTouchEnd={handleNitroEnd}
          onMouseDown={handleNitroStart}
          onMouseUp={handleNitroEnd}
          onMouseLeave={handleNitroEnd}
        >
          <Zap className="w-8 h-8 text-white" />
        </button>
      </div>

      {/* Center - Handbrake hint */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-xs text-gray-500 pointer-events-none">
        Tap anywhere with 2 fingers for handbrake
      </div>
    </>
  )
}
