import { useEffect, useCallback } from 'react'
import { useGameStore } from '../stores/gameStore'

export function useKeyboardControls() {
  const { setControl } = useGameStore()

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Prevent default for game keys to avoid page scrolling
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'w', 'a', 's', 'd', 'W', 'A', 'S', 'D'].includes(e.key)) {
      e.preventDefault()
    }

    switch (e.key.toLowerCase()) {
      case 'w':
      case 'arrowup':
        setControl('accelerate', true)
        break
      case 's':
      case 'arrowdown':
        setControl('brake', true)
        break
      case 'a':
      case 'arrowleft':
        setControl('steerLeft', true)
        break
      case 'd':
      case 'arrowright':
        setControl('steerRight', true)
        break
      case ' ':
        setControl('handbrake', true)
        break
      case 'shift':
      case 'n':
        setControl('nitro', true)
        break
    }
  }, [setControl])

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    switch (e.key.toLowerCase()) {
      case 'w':
      case 'arrowup':
        setControl('accelerate', false)
        break
      case 's':
      case 'arrowdown':
        setControl('brake', false)
        break
      case 'a':
      case 'arrowleft':
        setControl('steerLeft', false)
        break
      case 'd':
      case 'arrowright':
        setControl('steerRight', false)
        break
      case ' ':
        setControl('handbrake', false)
        break
      case 'shift':
      case 'n':
        setControl('nitro', false)
        break
    }
  }, [setControl])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [handleKeyDown, handleKeyUp])
}

// Gamepad support
export function useGamepadControls() {
  const { setControl } = useGameStore()

  useEffect(() => {
    const handleGamepad = () => {
      const gamepads = navigator.getGamepads()

      for (const gamepad of gamepads) {
        if (!gamepad) continue

        // Left stick for steering (axis 0)
        const steerValue = gamepad.axes[0]
        if (steerValue < -0.2) {
          setControl('steerLeft', true)
          setControl('steerRight', false)
        } else if (steerValue > 0.2) {
          setControl('steerLeft', false)
          setControl('steerRight', true)
        } else {
          setControl('steerLeft', false)
          setControl('steerRight', false)
        }

        // Right trigger for accelerate (usually button 7 or axis 5)
        const accelerate = gamepad.buttons[7]?.pressed || gamepad.axes[5] > 0.1
        setControl('accelerate', accelerate)

        // Left trigger for brake (usually button 6 or axis 4)
        const brake = gamepad.buttons[6]?.pressed || gamepad.axes[4] > 0.1
        setControl('brake', brake)

        // A button or B button for handbrake/nitro
        setControl('handbrake', gamepad.buttons[0]?.pressed || false)
        setControl('nitro', gamepad.buttons[1]?.pressed || false)
      }
    }

    const interval = setInterval(handleGamepad, 16) // ~60fps

    return () => clearInterval(interval)
  }, [setControl])
}
