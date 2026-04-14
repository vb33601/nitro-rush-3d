import { useEffect, useState } from 'react'
import { Smartphone } from 'lucide-react'

export function LandscapeWarning() {
  const [isMobile, setIsMobile] = useState(false)
  const [isPortrait, setIsPortrait] = useState(false)

  useEffect(() => {
    // Check if mobile device
    const checkMobile = () => {
      const isTouchDevice = window.matchMedia('(pointer: coarse)').matches
      const isSmallScreen = window.innerWidth <= 768
      setIsMobile(isTouchDevice && isSmallScreen)
    }

    // Check orientation
    const checkOrientation = () => {
      setIsPortrait(window.innerHeight > window.innerWidth)
    }

    checkMobile()
    checkOrientation()

    window.addEventListener('resize', () => {
      checkMobile()
      checkOrientation()
    })
    window.addEventListener('orientationchange', checkOrientation)

    return () => {
      window.removeEventListener('resize', checkOrientation)
      window.removeEventListener('orientationchange', checkOrientation)
    }
  }, [])

  // Only show on mobile devices in portrait mode
  if (!isMobile || !isPortrait) {
    return null
  }

  return (
    <div className="fixed inset-0 z-50 bg-racing-bg flex flex-col items-center justify-center p-8 landscape-only">
      <Smartphone className="w-16 h-16 text-racing-accent mb-4 animate-pulse" />
      <h2 className="text-2xl font-bold racing-font mb-2">Rotate Device</h2>
      <p className="text-gray-400 text-center">
        Please rotate your device to landscape mode for the best racing experience
      </p>
    </div>
  )
}
