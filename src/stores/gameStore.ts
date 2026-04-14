import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { GameStore, PlayerState, RaceState, ControlState, CameraView } from '../types'

const defaultPlayer: PlayerState = {
  money: 5000,
  xp: 0,
  level: 1,
  selectedCar: 'sport-1',
  unlockedCars: ['sport-1'],
  careerProgress: {},
}

const defaultRace: RaceState = {
  isRacing: false,
  isPaused: false,
  isFinished: false,
  position: 1,
  lap: 1,
  totalLaps: 3,
  lapTimes: [],
  currentLapTime: 0,
  totalTime: 0,
  speed: 0,
  rpm: 0,
  gear: 1,
  nitroAmount: 100,
  nitroActive: false,
}

const defaultControls: ControlState = {
  accelerate: false,
  brake: false,
  steerLeft: false,
  steerRight: false,
  nitro: false,
  handbrake: false,
}

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      // Screen
      screen: { current: 'menu' },
      setScreen: (screen) => set({ screen: { current: screen as any, previous: get().screen.current } }),
      
      // Player
      player: defaultPlayer,
      updatePlayer: (updates) => set((state) => ({
        player: { ...state.player, ...updates }
      })),
      addMoney: (amount) => set((state) => ({
        player: { ...state.player, money: state.player.money + amount }
      })),
      unlockCar: (carId) => set((state) => ({
        player: {
          ...state.player,
          unlockedCars: [...state.player.unlockedCars, carId]
        }
      })),
      
      // Race
      race: defaultRace,
      startRace: (_, mode) => set({
        race: {
          ...defaultRace,
          isRacing: true,
          totalLaps: mode === 'time-trial' ? 1 : 3,
        },
        screen: { current: 'race', previous: 'track-select' }
      }),
      pauseRace: () => set((state) => ({
        race: { ...state.race, isPaused: true }
      })),
      resumeRace: () => set((state) => ({
        race: { ...state.race, isPaused: false }
      })),
      finishRace: () => set((state) => ({
        race: { ...state.race, isRacing: false, isFinished: true },
        screen: { current: 'results', previous: 'race' }
      })),
      updateRaceState: (updates) => set((state) => ({
        race: { ...state.race, ...updates }
      })),
      resetRace: () => set({ race: defaultRace }),
      
      // Controls
      controls: defaultControls,
      setControl: (key, value) => set((state) => ({
        controls: { ...state.controls, [key]: value }
      })),
      resetControls: () => set({ controls: defaultControls }),
      
      // Camera
      cameraView: 'chase',
      setCameraView: (view) => set({ cameraView: view }),
      cycleCamera: () => {
        const views: CameraView[] = ['chase', 'cockpit', 'bumper', 'drone']
        const current = get().cameraView
        const nextIndex = (views.indexOf(current) + 1) % views.length
        set({ cameraView: views[nextIndex] })
      },
    }),
    {
      name: 'nitro-rush-storage',
      partialize: (state) => ({ player: state.player }),
    }
  )
)
