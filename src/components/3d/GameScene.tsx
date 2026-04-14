import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useKeyboardControls } from '../../hooks/useKeyboardControls'
import { useGameStore } from '../../stores/gameStore'
import { Track } from './Track'
import { CameraController } from './CameraController'
import type { CameraView } from '../../types'
import * as THREE from 'three'

interface GameSceneProps {
  cameraView: CameraView
  isPaused: boolean
}

// Simple car without physics - just visual representation
function SimplePlayerCar({ isPaused }: { isPaused: boolean }) {
  const carRef = useRef<THREE.Group>(null)
  const { controls, updateRaceState, race } = useGameStore()

  useKeyboardControls()

  useFrame((_, delta) => {
    if (isPaused) return
    if (!carRef.current) return

    const car = carRef.current

    // Simple arcade physics (no cannon.js)
    let speed = race.speed
    let steering = 0

    if (controls.accelerate) speed += delta * 80
    if (controls.brake) speed -= delta * 60
    
    // Friction
    speed *= 0.98

    // Clamp speed
    speed = Math.max(-50, Math.min(300, speed))

    // Steering
    if (controls.steerLeft) steering = 1
    if (controls.steerRight) steering = -1

    // Apply movement
    const moveDistance = speed * delta * 0.1
    car.translateZ(moveDistance)
    car.rotateY(steering * delta * (speed > 0 ? 2 : -2) * (speed / 100 + 0.5))

    // Update game state
    const rpm = Math.min(8000, (speed / 250) * 6000 + 1000)
    let gear = 1
    if (speed > 40) gear = 2
    if (speed > 80) gear = 3
    if (speed > 130) gear = 4
    if (speed > 180) gear = 5
    if (speed > 230) gear = 6

    updateRaceState({
      speed: Math.round(Math.abs(speed)),
      rpm: Math.round(rpm),
      gear,
    })
  })

  return (
    <group ref={carRef} position={[0, 0.5, 120]}>
      {/* Car body */}
      <mesh position={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[1.8, 0.6, 4.2]} />
        <meshStandardMaterial color="#dc2626" metalness={0.5} roughness={0.4} />
      </mesh>

      {/* Cabin */}
      <mesh position={[0, 0.9, -0.2]} castShadow>
        <boxGeometry args={[1.5, 0.5, 2]} />
        <meshStandardMaterial color="#111" />
      </mesh>

      {/* Headlights */}
      <mesh position={[-0.6, 0.4, 2.1]}>
        <boxGeometry args={[0.3, 0.2, 0.1]} />
        <meshStandardMaterial color="#fff" emissive="#fff" emissiveIntensity={2} />
      </mesh>
      <mesh position={[0.6, 0.4, 2.1]}>
        <boxGeometry args={[0.3, 0.2, 0.1]} />
        <meshStandardMaterial color="#fff" emissive="#fff" emissiveIntensity={2} />
      </mesh>

      {/* Wheels */}
      <mesh position={[-0.9, 0.35, 1.4]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.35, 0.35, 0.25, 16]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh position={[0.9, 0.35, 1.4]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.35, 0.35, 0.25, 16]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh position={[-0.9, 0.35, -1.4]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.35, 0.35, 0.25, 16]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh position={[0.9, 0.35, -1.4]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.35, 0.35, 0.25, 16]} />
        <meshStandardMaterial color="#222" />
      </mesh>

      {/* Headlight beams */}
      <spotLight position={[-0.6, 0.5, 2.2]} angle={Math.PI / 5} penumbra={0.3} intensity={2} distance={40} />
      <spotLight position={[0.6, 0.5, 2.2]} angle={Math.PI / 5} penumbra={0.3} intensity={2} distance={40} />
    </group>
  )
}

// AI Cars without physics
function SimpleAICar({ position, color, offset }: { position: [number, number, number]; color: string; offset: number }) {
  const carRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (!carRef.current) return
    const time = state.clock.elapsedTime + offset
    
    // Circular path
    const radius = 100
    const angle = time * 0.15
    carRef.current.position.x = Math.sin(angle) * radius + position[0]
    carRef.current.position.z = Math.cos(angle) * radius + position[2]
    carRef.current.rotation.y = angle + Math.PI
  })

  return (
    <group ref={carRef} position={position}>
      <mesh position={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[1.8, 0.6, 4.2]} />
        <meshStandardMaterial color={color} metalness={0.4} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.9, -0.2]} castShadow>
        <boxGeometry args={[1.5, 0.5, 2]} />
        <meshStandardMaterial color="#111" />
      </mesh>
    </group>
  )
}

export function GameScene({ cameraView, isPaused }: GameSceneProps) {
  const playerRef = useRef<THREE.Group>(null)

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.6} />
      <hemisphereLight groundColor="#2d5016" color="#87CEEB" intensity={0.5} />
      <directionalLight 
        position={[50, 100, 50]} 
        intensity={1.5} 
        castShadow 
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0001}
      />

      {/* Camera follows player */}
      {playerRef.current && <CameraController target={playerRef as any} view={cameraView} />}

      {/* Track */}
      <Track />

      {/* Cars - no physics, just visual with simple arcade movement */}
      <SimplePlayerCar isPaused={isPaused} />
      <SimpleAICar position={[5, 0.5, 115]} color="#2563eb" offset={0} />
      <SimpleAICar position={[-5, 0.5, 110]} color="#f59e0b" offset={2} />
      <SimpleAICar position={[7, 0.5, 105]} color="#16a34a" offset={4} />
    </>
  )
}
