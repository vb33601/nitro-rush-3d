import { Vector3 } from 'three'

export type CarType = 'sport' | 'super' | 'hyper' | 'drift' | 'offroad' | 'muscle'
export type TrackType = 'city' | 'desert' | 'mountain' | 'coastal' | 'neon' | 'snow'
export type GameMode = 'career' | 'time-trial' | 'quick-race'
export type CameraView = 'chase' | 'cockpit' | 'bumper' | 'drone'

export interface CarStats {
  speed: number        // 0-100 max speed
  acceleration: number // 0-100
  handling: number     // 0-100
  braking: number      // 0-100
  nitro: number        // 0-100
}

export interface Car {
  id: string
  name: string
  type: CarType
  stats: CarStats
  color: string
  unlocked: boolean
  price: number
}

export interface Track {
  id: string
  name: string
  type: TrackType
  description: string
  laps: number
  length: number // in meters
  difficulty: 'easy' | 'medium' | 'hard' | 'extreme'
  bestTime?: number
  unlocked: boolean
}

export interface RaceState {
  isRacing: boolean
  isPaused: boolean
  isFinished: boolean
  position: number
  lap: number
  totalLaps: number
  lapTimes: number[]
  currentLapTime: number
  totalTime: number
  speed: number
  rpm: number
  gear: number
  nitroAmount: number
  nitroActive: boolean
}

export interface PlayerState {
  money: number
  xp: number
  level: number
  selectedCar: string
  unlockedCars: string[]
  careerProgress: Record<string, boolean>
}

export interface ControlState {
  accelerate: boolean
  brake: boolean
  steerLeft: boolean
  steerRight: boolean
  nitro: boolean
  handbrake: boolean
}

export interface GameScreen {
  current: 'menu' | 'car-select' | 'track-select' | 'race' | 'results' | 'settings'
  previous?: string
}

export type GameStore = {
  // Screen state
  screen: GameScreen
  setScreen: (screen: string) => void
  
  // Player data
  player: PlayerState
  updatePlayer: (updates: Partial<PlayerState>) => void
  addMoney: (amount: number) => void
  unlockCar: (carId: string) => void
  
  // Race state
  race: RaceState
  startRace: (trackId: string, mode: GameMode) => void
  pauseRace: () => void
  resumeRace: () => void
  finishRace: () => void
  updateRaceState: (updates: Partial<RaceState>) => void
  resetRace: () => void
  
  // Controls
  controls: ControlState
  setControl: (key: keyof ControlState, value: boolean) => void
  resetControls: () => void
  
  // Camera
  cameraView: CameraView
  setCameraView: (view: CameraView) => void
  cycleCamera: () => void
}

export interface AICar {
  id: string
  car: Car
  position: Vector3
  rotation: number
  speed: number
  waypointIndex: number
  skill: number // 0-1 AI difficulty
}
