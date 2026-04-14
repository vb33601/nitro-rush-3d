import { useEffect } from 'react'
import { useGameStore } from './stores/gameStore'
import { MenuScreen } from './components/screens/MenuScreen'
import { CarSelectScreen } from './components/screens/CarSelectScreen'
import { TrackSelectScreen } from './components/screens/TrackSelectScreen'
import { RaceScreen } from './components/screens/RaceScreen'
import { ResultsScreen } from './components/screens/ResultsScreen'
import { SettingsScreen } from './components/screens/SettingsScreen'
import { LandscapeWarning } from './components/LandscapeWarning'
import './index.css'

function App() {
  const { screen } = useGameStore()

  // Register service worker for PWA
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then((reg) => console.log('SW registered:', reg.scope))
        .catch((err) => console.log('SW registration failed:', err))
    }
  }, [])

  // Prevent context menu on right click
  useEffect(() => {
    const preventContextMenu = (e: Event) => e.preventDefault()
    document.addEventListener('contextmenu', preventContextMenu)
    return () => document.removeEventListener('contextmenu', preventContextMenu)
  }, [])

  const renderScreen = () => {
    switch (screen.current) {
      case 'menu':
        return <MenuScreen />
      case 'car-select':
        return <CarSelectScreen />
      case 'track-select':
        return <TrackSelectScreen />
      case 'race':
        return <RaceScreen />
      case 'results':
        return <ResultsScreen />
      case 'settings':
        return <SettingsScreen />
      default:
        return <MenuScreen />
    }
  }

  return (
    <div className="relative w-full h-full overflow-hidden bg-racing-bg">
      {/* Portrait orientation warning - only on mobile */}
      <LandscapeWarning />
      
      {/* Main game container */}
      <div className="w-full h-full">
        {renderScreen()}
      </div>
    </div>
  )
}

export default App
