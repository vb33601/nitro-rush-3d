import { useRef, useState, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGameStore } from '../../stores/gameStore'
import { RaceHUD } from '../hud/RaceHUD'
import * as THREE from 'three'
import { EffectComposer, Bloom, ChromaticAberration } from '@react-three/postprocessing'

// High-quality lighting setup
function Lighting() {
  return (
    <>
      {/* Ambient light for base visibility */}
      <ambientLight intensity={0.3} color="#ffffff" />
      
      {/* Main sun light */}
      <directionalLight
        position={[100, 200, 100]}
        intensity={2}
        color="#fff8e7"
        castShadow
        shadow-mapSize={[4096, 4096]}
        shadow-camera-left={-200}
        shadow-camera-right={200}
        shadow-camera-top={200}
        shadow-camera-bottom={-200}
        shadow-camera-far={500}
        shadow-bias={-0.0001}
      />
      
      {/* Fill light from opposite side */}
      <directionalLight
        position={[-100, 100, -100]}
        intensity={0.5}
        color="#87CEEB"
      />
      
      {/* Hemisphere for natural ground/sky gradient */}
      <hemisphereLight
        groundColor="#1a3d1a"
        color="#60a5fa"
        intensity={0.6}
      />
      
      {/* Rim light for car edges */}
      <spotLight
        position={[0, 50, -50]}
        target-position={[0, 0, 0]}
        angle={Math.PI / 3}
        penumbra={0.5}
        intensity={1}
        color="#4488ff"
      />
    </>
  )
}

// High-quality asphalt texture
function createAsphaltTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 1024
  const ctx = canvas.getContext('2d')!
  
  // Base dark gray
  ctx.fillStyle = '#1a1a1a'
  ctx.fillRect(0, 0, 1024, 1024)
  
  // Add noise for asphalt grain
  for (let i = 0; i < 100000; i++) {
    const x = Math.random() * 1024
    const y = Math.random() * 1024
    const gray = Math.random() * 30 + 20
    ctx.fillStyle = `rgb(${gray},${gray},${gray})`
    ctx.fillRect(x, y, 2, 2)
  }
  
  // Add aggregate stones
  for (let i = 0; i < 20000; i++) {
    const x = Math.random() * 1024
    const y = Math.random() * 1024
    const size = Math.random() * 3 + 1
    const gray = Math.random() * 40 + 40
    ctx.fillStyle = `rgb(${gray},${gray},${gray})`
    ctx.beginPath()
    ctx.arc(x, y, size, 0, Math.PI * 2)
    ctx.fill()
  }
  
  // Center white line
  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 16
  ctx.setLineDash([80, 80])
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(512, 0)
  ctx.lineTo(512, 1024)
  ctx.stroke()
  
  // Edge lines
  ctx.setLineDash([])
  ctx.lineWidth = 20
  ctx.strokeStyle = '#dc2626'
  ctx.beginPath()
  ctx.moveTo(30, 0)
  ctx.lineTo(30, 1024)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(994, 0)
  ctx.lineTo(994, 1024)
  ctx.stroke()
  
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(20, 4)
  texture.anisotropy = 16
  
  return texture
}

// High-quality track environment
function TrackEnvironment() {
  const asphaltTexture = createAsphaltTexture()
  
  return (
    <group>
      {/* Ground plane with grass */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1000, 1000]} />
        <meshStandardMaterial 
          color="#1a3d1a" 
          roughness={1}
          metalness={0}
        />
      </mesh>
      
      {/* Race track surface */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <planeGeometry args={[16, 400]} />
        <meshStandardMaterial 
          map={asphaltTexture}
          roughness={0.9}
          metalness={0.1}
          envMapIntensity={0.5}
        />
      </mesh>
      
      {/* Track barriers */}
      {Array.from({ length: 50 }).map((_, i) => (
        <group key={i}>
          <mesh 
            position={[-9, 1, i * 8 - 200]} 
            castShadow
          >
            <boxGeometry args={[1, 2, 4]} />
            <meshStandardMaterial 
              color={i % 2 === 0 ? '#dc2626' : '#ffffff'}
              roughness={0.4}
              metalness={0.2}
            />
          </mesh>
          <mesh 
            position={[9, 1, i * 8 - 200]} 
            castShadow
          >
            <boxGeometry args={[1, 2, 4]} />
            <meshStandardMaterial 
              color={i % 2 === 0 ? '#dc2626' : '#ffffff'}
              roughness={0.4}
              metalness={0.2}
            />
          </mesh>
        </group>
      ))}
      
      {/* Trees */}
      {Array.from({ length: 30 }).map((_, i) => {
        const angle = (i / 30) * Math.PI * 2
        const radius = 60 + Math.random() * 100
        const x = Math.cos(angle) * radius
        const z = Math.sin(angle) * radius
        const scale = 0.8 + Math.random() * 0.6
        
        return (
          <group key={i} position={[x, 0, z]} scale={scale}>
            {/* Trunk */}
            <mesh position={[0, 2, 0]} castShadow>
              <cylinderGeometry args={[0.3, 0.5, 4, 8]} />
              <meshStandardMaterial color="#4a3728" roughness={0.9} />
            </mesh>
            {/* Foliage */}
            <mesh position={[0, 5, 0]} castShadow>
              <coneGeometry args={[3, 6, 8]} />
              <meshStandardMaterial color="#1e4d1e" roughness={0.8} />
            </mesh>
            <mesh position={[0, 7, 0]} castShadow>
              <coneGeometry args={[2.5, 5, 8]} />
              <meshStandardMaterial color="#2d6b20" roughness={0.8} />
            </mesh>
          </group>
        )
      })}
      
      {/* Mountains in distance */}
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i / 12) * Math.PI * 2
        const distance = 400 + Math.random() * 100
        return (
          <mesh
            key={i}
            position={[
              Math.cos(angle) * distance,
              -50,
              Math.sin(angle) * distance,
            ]}
          >
            <coneGeometry args={[80, 150, 8]} />
            <meshStandardMaterial color="#1a2f1a" roughness={1} />
          </mesh>
        )
      })}
      
      {/* Start/Finish line */}
      <group position={[0, 0.03, 180]}>
        {Array.from({ length: 8 }).map((_, i) => (
          <mesh key={i} position={[i * 1.5 - 6, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.5, 14]} />
            <meshBasicMaterial color={i % 2 === 0 ? '#ffffff' : '#000000'} />
          </mesh>
        ))}
        {/* Arch */}
        <group position={[0, 6, 0]}>
          <mesh position={[-7, 0, 0]} castShadow>
            <cylinderGeometry args={[0.3, 0.3, 12]} />
            <meshStandardMaterial color="#dc2626" metalness={0.6} />
          </mesh>
          <mesh position={[7, 0, 0]} castShadow>
            <cylinderGeometry args={[0.3, 0.3, 12]} />
            <meshStandardMaterial color="#dc2626" metalness={0.6} />
          </mesh>
          <mesh position={[0, 6, 0]} castShadow>
            <boxGeometry args={[16, 0.8, 0.8]} />
            <meshStandardMaterial color="#dc2626" metalness={0.6} />
          </mesh>
        </group>
      </group>
    </group>
  )
}

// High-quality sports car model
function SportsCar({ position, rotation, color = '#dc2626' }: { 
  position: [number, number, number]
  rotation?: number
  color?: string 
}) {
  const carRef = useRef<THREE.Group>(null)
  
  // Car paint material with clear coat effect
  const paintMaterial = (
    <meshStandardMaterial 
      color={color}
      metalness={0.6}
      roughness={0.2}
      envMapIntensity={1}
    />
  )
  
  return (
    <group ref={carRef} position={position} rotation={[0, rotation || 0, 0]}>
      {/* Main chassis with curved shape */}
      <mesh position={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[1.9, 0.7, 4.4]} />
        {paintMaterial}
      </mesh>
      
      {/* Hood bulge */}
      <mesh position={[0, 0.9, 1.5]} castShadow>
        <boxGeometry args={[1.7, 0.2, 1.4]} />
        {paintMaterial}
      </mesh>
      
      {/* Cabin/aero roof */}
      <mesh position={[0, 1.1, -0.3]} castShadow>
        <boxGeometry args={[1.6, 0.6, 2.4]} />
        <meshStandardMaterial color="#111" roughness={0.3} metalness={0.1} />
      </mesh>
      
      {/* Windshield */}
      <mesh position={[0, 1.15, 0.95]}>
        <boxGeometry args={[1.5, 0.5, 0.1]} />
        <meshPhysicalMaterial
          color="#4488ff"
          transmission={0.7}
          opacity={0.3}
          transparent
          roughness={0}
          metalness={0.1}
          thickness={0.2}
        />
      </mesh>
      
      {/* Rear window */}
      <mesh position={[0, 1.15, -1.55]}>
        <boxGeometry args={[1.5, 0.5, 0.1]} />
        <meshPhysicalMaterial
          color="#4488ff"
          transmission={0.7}
          opacity={0.3}
          transparent
          roughness={0}
          metalness={0.1}
          thickness={0.2}
        />
      </mesh>
      
      {/* Side windows */}
      <mesh position={[-0.81, 1.15, -0.3]}>
        <boxGeometry args={[0.05, 0.4, 2.2]} />
        <meshPhysicalMaterial color="#4488ff" transmission={0.7} opacity={0.3} transparent />
      </mesh>
      <mesh position={[0.81, 1.15, -0.3]}>
        <boxGeometry args={[0.05, 0.4, 2.2]} />
        <meshPhysicalMaterial color="#4488ff" transmission={0.7} opacity={0.3} transparent />
      </mesh>
      
      {/* Spoiler with supports */}
      <group position={[0, 1.4, -2.3]}>
        <mesh position={[-0.7, -0.2, 0]} castShadow>
          <boxGeometry args={[0.15, 0.4, 0.4]} />
          <meshStandardMaterial color="#111" metalness={0.5} />
        </mesh>
        <mesh position={[0.7, -0.2, 0]} castShadow>
          <boxGeometry args={[0.15, 0.4, 0.4]} />
          <meshStandardMaterial color="#111" metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.1, 0]} castShadow>
          <boxGeometry args={[2, 0.15, 0.5]} />
          <meshStandardMaterial color="#111" metalness={0.3} />
        </mesh>
      </group>
      
      {/* Front bumper/air intake */}
      <mesh position={[0, 0.4, 2.25]} castShadow>
        <boxGeometry args={[1.8, 0.4, 0.2]} />
        <meshStandardMaterial color="#111" metalness={0.5} />
      </mesh>
      
      {/* Headlights with LED strips */}
      <mesh position={[-0.7, 0.55, 2.15]} castShadow>
        <boxGeometry args={[0.4, 0.2, 0.15]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={3}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0.7, 0.55, 2.15]} castShadow>
        <boxGeometry args={[0.4, 0.2, 0.15]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#ffffff"
          emissiveIntensity={3}
          toneMapped={false}
        />
      </mesh>
      
      {/* Taillights */}
      <mesh position={[-0.7, 0.65, -2.25]} castShadow>
        <boxGeometry args={[0.35, 0.2, 0.1]} />
        <meshStandardMaterial
          color="#ff0000"
          emissive="#ff0000"
          emissiveIntensity={2}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0.7, 0.65, -2.25]} castShadow>
        <boxGeometry args={[0.35, 0.2, 0.1]} />
        <meshStandardMaterial
          color="#ff0000"
          emissive="#ff0000"
          emissiveIntensity={2}
          toneMapped={false}
        />
      </mesh>
      
      {/* Exhaust pipes */}
      <mesh position={[-0.5, 0.25, -2.3]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.12, 0.4]} />
        <meshStandardMaterial color="#444" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[0.5, 0.25, -2.3]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.12, 0.4]} />
        <meshStandardMaterial color="#444" metalness={0.9} roughness={0.2} />
      </mesh>
      
      {/* High-quality wheels with rims */}
      <Wheel position={[-0.95, 0.35, 1.4]} />
      <Wheel position={[0.95, 0.35, 1.4]} />
      <Wheel position={[-0.95, 0.35, -1.4]} />
      <Wheel position={[0.95, 0.35, -1.4]} />
      
      {/* Headlight beams */}
      <spotLight
        position={[-0.7, 0.6, 2.3]}
        target-position={[-0.7, 0, 10]}
        angle={Math.PI / 5}
        penumbra={0.4}
        intensity={5}
        distance={60}
        castShadow
        color="#fff"
      />
      <spotLight
        position={[0.7, 0.6, 2.3]}
        target-position={[0.7, 0, 10]}
        angle={Math.PI / 5}
        penumbra={0.4}
        intensity={5}
        distance={60}
        castShadow
        color="#fff"
      />
      
      {/* Underglow effect */}
      <pointLight position={[0, 0.3, 0]} distance={6} intensity={0.8} color="#ff4444" />
    </group>
  )
}

function Wheel({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Tire */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.35, 0.35, 0.28, 32]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
      </mesh>
      
      {/* Rim */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.24, 0.24, 0.3, 24]} />
        <meshStandardMaterial color="#c0c0c0" metalness={0.95} roughness={0.1} />
      </mesh>
      
      {/* Spokes */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
        <mesh key={i} rotation={[0, 0, (angle * Math.PI) / 180]}>
          <boxGeometry args={[0.05, 0.42, 0.3]} />
          <meshStandardMaterial color="#a0a0a0" metalness={0.8} roughness={0.2} />
        </mesh>
      ))}
      
      {/* Brake caliper */}
      <mesh position={[0.1, 0.1, 0]}>
        <boxGeometry args={[0.12, 0.25, 0.2]} />
        <meshStandardMaterial color="#dc2626" />
      </mesh>
    </group>
  )
}

// Player-controlled car with arcade physics
function PlayerCar() {
  const carRef = useRef<THREE.Group>(null)
  const { controls, updateRaceState, race } = useGameStore()
  
  useFrame((_, delta) => {
    if (!carRef.current) return
    
    const car = carRef.current
    let speed = race.speed
    let steering = 0
    
    // Input handling
    if (controls.accelerate) speed += delta * 100
    if (controls.brake) speed -= delta * 80
    
    // Natural deceleration
    speed *= 0.97
    
    // Steering
    if (controls.steerLeft) steering = 1
    if (controls.steerRight) steering = -1
    
    // Nitro boost
    if (controls.nitro && race.nitroAmount > 0) {
      speed += delta * 150
    }
    
    // Clamp speed
    speed = Math.max(-30, Math.min(350, speed))
    
    // Apply movement
    const moveDistance = speed * delta * 0.15
    car.translateZ(moveDistance)
    car.rotateY(steering * delta * (speed > 0 ? 2.5 : -2.5) * (Math.abs(speed) / 100 + 0.3))
    
    // Calculate RPM and gear
    const rpm = Math.min(8000, (Math.abs(speed) / 300) * 7000 + 1000)
    let gear = 1
    if (Math.abs(speed) > 50) gear = 2
    if (Math.abs(speed) > 90) gear = 3
    if (Math.abs(speed) > 140) gear = 4
    if (Math.abs(speed) > 190) gear = 5
    if (Math.abs(speed) > 240) gear = 6
    
    // Update nitro
    if (controls.nitro && race.nitroAmount > 0) {
      updateRaceState({ 
        nitroActive: true, 
        nitroAmount: Math.max(0, race.nitroAmount - delta * 25) 
      })
    } else {
      updateRaceState({ nitroActive: false })
      if (!controls.nitro && race.nitroAmount < 100) {
        updateRaceState({ nitroAmount: Math.min(100, race.nitroAmount + delta * 8) })
      }
    }
    
    updateRaceState({
      speed: Math.round(Math.abs(speed)),
      rpm: Math.round(rpm),
      gear,
    })
  })
  
  return (
    <group ref={carRef}>
      <SportsCar position={[0, 0.5, 180]} color="#dc2626" />
    </group>
  )
}

// AI opponent cars
function AICar({ offset, color, speedOffset }: { offset: number; color: string; speedOffset: number }) {
  const carRef = useRef<THREE.Group>(null)
  
  useFrame((state) => {
    if (!carRef.current) return
    const time = state.clock.elapsedTime + offset
    const speed = 80 + speedOffset
    const distance = time * speed * 0.15
    
    // Move forward
    carRef.current.position.z = 180 - (distance % 400)
    carRef.current.position.x = Math.sin(time * 0.5) * 3 + (offset * 2)
  })
  
  return (
    <group ref={carRef}>
      <SportsCar position={[offset * 3, 0.5, 180 - offset * 5]} color={color} />
    </group>
  )
}

// Camera that follows the player
function FollowCamera() {
  const { camera } = useThree()
  const targetPos = useRef(new THREE.Vector3(0, 0.5, 180))
  const currentPos = useRef(new THREE.Vector3(0, 10, 220))
  
  useFrame(() => {
    const idealOffset = new THREE.Vector3(0, 6, 16)
    const idealPos = targetPos.current.clone().add(idealOffset)
    
    currentPos.current.lerp(idealPos, 0.05)
    camera.position.copy(currentPos.current)
    camera.lookAt(targetPos.current)
  })
  
  return null
}

// Main game scene
function GameScene() {
  return (
    <>
      <Lighting />
      <TrackEnvironment />
      <PlayerCar />
      <AICar offset={0} color="#2563eb" speedOffset={10} />
      <AICar offset={2} color="#f59e0b" speedOffset={-5} />
      <AICar offset={4} color="#16a34a" speedOffset={0} />
      <FollowCamera />
      
      {/* Post-processing effects */}
      <EffectComposer>
        <Bloom intensity={0.5} width={300} height={300} kernelSize={5} luminanceThreshold={0.3} />
        <ChromaticAberration offset={[0.001, 0.001]} />
      </EffectComposer>
    </>
  )
}

// Loading screen
function LoadingScreen() {
  return (
    <div className="w-full h-screen bg-gradient-to-b from-sky-500 to-sky-700 flex items-center justify-center">
      <div className="text-center">
        <div className="w-20 h-20 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-6" />
        <p className="text-white font-bold text-2xl tracking-wider">LOADING RACE...</p>
        <p className="text-white/60 text-sm mt-2">Initializing 3D Engine</p>
      </div>
    </div>
  )
}

// Main race screen component
export function RaceScreen() {
  const { race } = useGameStore()
  const [isLoading, setIsLoading] = useState(true)
  const [countdown, setCountdown] = useState(3)
  
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1500)
    return () => clearTimeout(timer)
  }, [])
  
  useEffect(() => {
    if (!isLoading && countdown > 0) {
      const timer = setTimeout(() => setCountdown(c => c - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [isLoading, countdown])
  
  if (isLoading) return <LoadingScreen />
  
  return (
    <div className="relative w-full h-screen bg-black">
      {/* Countdown overlay */}
      {countdown > 0 && (
        <div className="absolute inset-0 flex items-center justify-center z-50 bg-black/40">
          <span className="text-[150px] font-black text-white drop-shadow-[0_0_30px_rgba(255,255,255,0.5)]">
            {countdown === 1 ? 'GO!' : countdown}
          </span>
        </div>
      )}
      
      {/* 3D Canvas */}
      <Canvas
        shadows
        camera={{ position: [0, 10, 200], fov: 60, near: 0.1, far: 1000 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          stencil: false,
        }}
        dpr={[1, 2]}
        onCreated={({ gl, scene }) => {
          gl.setClearColor('#60a5fa', 1)
          gl.shadowMap.enabled = true
          gl.shadowMap.type = THREE.PCFSoftShadowMap
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.2
          scene.fog = new THREE.Fog('#60a5fa', 80, 500)
        }}
      >
        <GameScene />
      </Canvas>
      
      {/* HUD Overlay */}
      <RaceHUD
        speed={race.speed}
        rpm={race.rpm}
        gear={race.gear}
        lap={race.lap}
        totalLaps={race.totalLaps}
        position={race.position}
        lapTime={race.currentLapTime}
        totalTime={race.totalTime}
        nitro={race.nitroAmount}
        nitroActive={race.nitroActive}
      />
      
      {/* Controls hint */}
      <div className="absolute bottom-4 left-4 text-xs text-white/70 bg-black/50 px-3 py-2 rounded-lg backdrop-blur-sm">
        WASD/Arrows: Drive • SPACE: Brake • SHIFT: Nitro
      </div>
    </div>
  )
}
