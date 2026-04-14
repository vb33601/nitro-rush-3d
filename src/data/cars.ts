import type { Car } from '../types'

export const cars: Car[] = [
  {
    id: 'sport-1',
    name: 'Velocity GT',
    type: 'sport',
    stats: { speed: 75, acceleration: 70, handling: 80, braking: 75, nitro: 60 },
    color: '#ff2d2d',
    unlocked: true,
    price: 0,
  },
  {
    id: 'sport-2',
    name: 'Crimson Blade',
    type: 'sport',
    stats: { speed: 80, acceleration: 75, handling: 75, braking: 70, nitro: 65 },
    color: '#cc0000',
    unlocked: false,
    price: 15000,
  },
  {
    id: 'super-1',
    name: 'Thunderbolt S',
    type: 'super',
    stats: { speed: 90, acceleration: 85, handling: 70, braking: 75, nitro: 80 },
    color: '#0066ff',
    unlocked: false,
    price: 35000,
  },
  {
    id: 'super-2',
    name: 'Azure Storm',
    type: 'super',
    stats: { speed: 88, acceleration: 82, handling: 75, braking: 80, nitro: 85 },
    color: '#0099ff',
    unlocked: false,
    price: 40000,
  },
  {
    id: 'hyper-1',
    name: 'Venom X',
    type: 'hyper',
    stats: { speed: 100, acceleration: 95, handling: 65, braking: 70, nitro: 90 },
    color: '#ffaa00',
    unlocked: false,
    price: 75000,
  },
  {
    id: 'hyper-2',
    name: 'Midnight Phantom',
    type: 'hyper',
    stats: { speed: 98, acceleration: 92, handling: 70, braking: 75, nitro: 95 },
    color: '#6600cc',
    unlocked: false,
    price: 85000,
  },
  {
    id: 'drift-1',
    name: 'Sideways King',
    type: 'drift',
    stats: { speed: 70, acceleration: 65, handling: 95, braking: 90, nitro: 70 },
    color: '#00cc66',
    unlocked: false,
    price: 25000,
  },
  {
    id: 'muscle-1',
    name: 'American Beast',
    type: 'muscle',
    stats: { speed: 85, acceleration: 90, handling: 50, braking: 60, nitro: 75 },
    color: '#ff6600',
    unlocked: false,
    price: 30000,
  },
]

export const getCarById = (id: string): Car | undefined => cars.find(c => c.id === id)
export const getStartingCar = (): Car => cars[0]
export const getUnlockedCars = (unlockedIds: string[]): Car[] => 
  cars.filter(c => unlockedIds.includes(c.id))
export const getLockedCars = (unlockedIds: string[]): Car[] => 
  cars.filter(c => !unlockedIds.includes(c.id))
