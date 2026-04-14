import { useRef, useMemo } from 'react'
import { useBox } from '@react-three/cannon'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface AICarProps {
  position: [number, number, number]
  color: string
  skill: number
}

export function AICar({ position, color, skill }: AICarProps) {
  const [chassisBody, chassisApi] = useBox(() => ({
    mass: 200,
    position,
    args: [1.8, 0.8, 4.2],
    allowSleep: false,
    linearDamping: 0.05,
    angularDamping: 0.05,
  }))

  // AI waypoints
  const waypoints = useMemo(() => [
    new THREE.Vector3(0, 0, 120),
    new THREE.Vector3(120, 0, 60),
    new THREE.Vector3(140, 0, 0),
    new THREE.Vector3(120, 0, -60),
    new THREE.Vector3(0, 0, -120),
    new THREE.Vector3(-120, 0, -60),
    new THREE.Vector3(-140, 0, 0),
    new THREE.Vector3(-120, 0, 60),
  ], [])

  const currentWaypoint = useRef(0)
  const frameCount = useRef(0)

  useFrame(() => {
    frameCount.current++
    // AI update every 3 frames for performance
    if (frameCount.current % 3 !== 0) return
    
    if (!chassisBody.current) return

    try {
      const body = chassisBody.current
      const carPosition = new THREE.Vector3()
      body.getWorldPosition(carPosition)

      const target = waypoints[currentWaypoint.current]
      const direction = new THREE.Vector3().subVectors(target, carPosition)
      const distance = direction.length()

      if (distance < 25) {
        currentWaypoint.current = (currentWaypoint.current + 1) % waypoints.length
      }

      // Get car rotation
      const carRotation = new THREE.Quaternion()
      body.getWorldQuaternion(carRotation)
      const carDirection = new THREE.Vector3(0, 0, 1).applyQuaternion(carRotation)
      const targetDirection = direction.normalize()

      // Calculate steering
      const cross = new THREE.Vector3().crossVectors(carDirection, targetDirection)
      const steerAngle = Math.asin(Math.min(1, Math.max(-1, cross.y)))

      // Speed control
      const maxSpeed = 12 + skill * 10
      const velocity = (body as any).velocity
      const speed = Math.sqrt(velocity.x ** 2 + velocity.z ** 2)
      
      // Apply forward force
      const forward = new THREE.Vector3(0, 0, 1).applyQuaternion(carRotation)
      const force = speed < maxSpeed ? 15 : 2
      
      chassisApi.applyImpulse(
        [forward.x * force * 0.1, 0, forward.z * force * 0.1],
        [0, 0, 0]
      )
      
      // Apply steering torque
      if (Math.abs(steerAngle) > 0.1) {
        chassisApi.angularVelocity.set(0, steerAngle * 2, 0)
      }
    } catch (err) {
      // Silent fail
    }
  })

  return (
    <group ref={chassisBody as any}>
      {/* Car body */}
      <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.8, 0.6, 4.2]} />
        <meshStandardMaterial color={color} metalness={0.5} roughness={0.4} />
      </mesh>

      {/* Cabin */}
      <mesh position={[0, 0.9, -0.2]} castShadow>
        <boxGeometry args={[1.5, 0.5, 2.0]} />
        <meshStandardMaterial color="#111" />
      </mesh>

      {/* Headlights */}
      <mesh position={[-0.6, 0.4, 2.05]}>
        <boxGeometry args={[0.3, 0.2, 0.05]} />
        <meshStandardMaterial color="#fff" emissive="#fff" emissiveIntensity={2} />
      </mesh>
      <mesh position={[0.6, 0.4, 2.05]}>
        <boxGeometry args={[0.3, 0.2, 0.05]} />
        <meshStandardMaterial color="#fff" emissive="#fff" emissiveIntensity={2} />
      </mesh>

      {/* Taillights */}
      <mesh position={[-0.6, 0.5, -2.1]}>
        <boxGeometry args={[0.3, 0.15, 0.05]} />
        <meshStandardMaterial color="#f00" emissive="#f00" emissiveIntensity={1} />
      </mesh>
      <mesh position={[0.6, 0.5, -2.1]}>
        <boxGeometry args={[0.3, 0.15, 0.05]} />
        <meshStandardMaterial color="#f00" emissive="#f00" emissiveIntensity={1} />
      </mesh>

      {/* Simple wheels */}
      <mesh position={[-0.9, 0.35, 1.4]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.35, 0.35, 0.25, 12]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh position={[0.9, 0.35, 1.4]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.35, 0.35, 0.25, 12]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh position={[-0.9, 0.35, -1.4]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.35, 0.35, 0.25, 12]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      <mesh position={[0.9, 0.35, -1.4]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.35, 0.35, 0.25, 12]} />
        <meshStandardMaterial color="#222" />
      </mesh>
    </group>
  )
}
