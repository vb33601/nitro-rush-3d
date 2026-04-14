import { forwardRef, useImperativeHandle, useRef } from 'react'
import { useBox } from '@react-three/cannon'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface PlayerCarProps {
  position?: [number, number, number]
}

export const PlayerCar = forwardRef<any, PlayerCarProps>(function PlayerCar(
  { position = [0, 2, 0] },
  ref
) {
  // SIMPLIFIED PHYSICS: Just use a box collider without complex raycast vehicle
  // This eliminates the shivering/jittering issue
  const [chassisBody, chassisApi] = useBox(() => ({
    mass: 200,
    position,
    args: [1.8, 0.8, 4.2],
    allowSleep: false,
    linearDamping: 0.05,
    angularDamping: 0.05,
  }))

  // Expose the API for controls
  useImperativeHandle(ref, () => ({
    chassisBody,
    chassisApi,
    // Simulate vehicle API for compatibility
    applyEngineForce: (force: number, _wheelIndex: number) => {
      // Apply force to chassis based on its rotation
      const body = chassisBody.current
      if (!body) return
      
      const q = body.quaternion as THREE.Quaternion
      const forward = new THREE.Vector3(0, 0, 1)
      forward.applyQuaternion(q)
      
      chassisApi.applyImpulse(
        [forward.x * force * 0.1, 0, forward.z * force * 0.1],
        [0, 0, 0]
      )
    },
    setSteeringValue: (value: number, _wheelIndex: number) => {
      // Apply torque for steering
      chassisApi.angularVelocity.set(0, value * 3, 0)
    },
  }))

  // Wheel visual refs (not physics bodies - just visuals)
  const wheelFL = useRef<THREE.Group>(null)
  const wheelFR = useRef<THREE.Group>(null)
  const wheelRL = useRef<THREE.Group>(null)
  const wheelRR = useRef<THREE.Group>(null)

  // Animate wheels based on movement
  useFrame(() => {
    const body = chassisBody.current
    if (!body) return
    
    const vel = (body as any).velocity as { x: number; y: number; z: number }
    const speed = Math.sqrt(vel.x ** 2 + vel.z ** 2)
    
    // Rotate wheels based on speed
    const rotationSpeed = speed * 0.3
    wheelFL.current?.rotateX(-rotationSpeed)
    wheelFR.current?.rotateX(-rotationSpeed)
    wheelRL.current?.rotateX(-rotationSpeed)
    wheelRR.current?.rotateX(-rotationSpeed)
  })

  return (
    <group ref={chassisBody as any}>
      {/* CAR BODY - Detailed Sports Car */}
      <group>
        {/* Main body - lower */}
        <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.8, 0.6, 4.2]} />
          <meshStandardMaterial 
            color="#dc2626" 
            metalness={0.6} 
            roughness={0.3}
            envMapIntensity={1}
          />
        </mesh>

        {/* Hood */}
        <mesh position={[0, 0.7, 1.3]} castShadow>
          <boxGeometry args={[1.6, 0.15, 1.4]} />
          <meshStandardMaterial color="#b91c1c" metalness={0.5} roughness={0.3} />
        </mesh>

        {/* Trunk */}
        <mesh position={[0, 0.7, -1.8]} castShadow>
          <boxGeometry args={[1.6, 0.15, 1]} />
          <meshStandardMaterial color="#b91c1c" metalness={0.5} roughness={0.3} />
        </mesh>

        {/* Cabin */}
        <mesh position={[0, 0.9, -0.3]} castShadow receiveShadow>
          <boxGeometry args={[1.5, 0.6, 2.2]} />
          <meshStandardMaterial color="#1a1a1a" metalness={0.2} roughness={0.5} />
        </mesh>

        {/* Windshield */}
        <mesh position={[0, 0.95, 0.85]}>
          <boxGeometry args={[1.4, 0.45, 0.05]} />
          <meshPhysicalMaterial
            color="#88ccff"
            transmission={0.6}
            opacity={0.4}
            transparent
            roughness={0.1}
            thickness={0.1}
            metalness={0.1}
          />
        </mesh>

        {/* Rear window */}
        <mesh position={[0, 0.95, -1.45]}>
          <boxGeometry args={[1.4, 0.45, 0.05]} />
          <meshPhysicalMaterial
            color="#88ccff"
            transmission={0.6}
            opacity={0.4}
            transparent
            roughness={0.1}
            thickness={0.1}
            metalness={0.1}
          />
        </mesh>

        {/* Side windows */}
        <mesh position={[-0.76, 0.95, -0.3]}>
          <boxGeometry args={[0.05, 0.4, 2]} />
          <meshPhysicalMaterial color="#88ccff" transmission={0.6} opacity={0.4} transparent />
        </mesh>
        <mesh position={[0.76, 0.95, -0.3]}>
          <boxGeometry args={[0.05, 0.4, 2]} />
          <meshPhysicalMaterial color="#88ccff" transmission={0.6} opacity={0.4} transparent />
        </mesh>

        {/* Side skirts */}
        <mesh position={[-0.95, 0.2, 0]} castShadow>
          <boxGeometry args={[0.1, 0.3, 3.8]} />
          <meshStandardMaterial color="#991b1b" metalness={0.4} />
        </mesh>
        <mesh position={[0.95, 0.2, 0]} castShadow>
          <boxGeometry args={[0.1, 0.3, 3.8]} />
          <meshStandardMaterial color="#991b1b" metalness={0.4} />
        </mesh>

        {/* Spoiler */}
        <group position={[0, 1.2, -2.2]}>
          {/* Stands */}
          <mesh position={[-0.6, -0.15, 0]} castShadow>
            <boxGeometry args={[0.15, 0.4, 0.3]} />
            <meshStandardMaterial color="#111" metalness={0.5} />
          </mesh>
          <mesh position={[0.6, -0.15, 0]} castShadow>
            <boxGeometry args={[0.15, 0.4, 0.3]} />
            <meshStandardMaterial color="#111" metalness={0.5} />
          </mesh>
          {/* Wing */}
          <mesh position={[0, 0.15, 0]} castShadow>
            <boxGeometry args={[2, 0.12, 0.5]} />
            <meshStandardMaterial color="#111" metalness={0.3} />
          </mesh>
        </group>

        {/* Front grill */}
        <mesh position={[0, 0.35, 2.11]}>
          <boxGeometry args={[1.4, 0.4, 0.05]} />
          <meshStandardMaterial color="#111" metalness={0.8} roughness={0.4} />
        </mesh>

        {/* Headlights */}
        <mesh position={[-0.65, 0.45, 2.05]} castShadow>
          <boxGeometry args={[0.35, 0.25, 0.1]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#ffffff"
            emissiveIntensity={3}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0.65, 0.45, 2.05]} castShadow>
          <boxGeometry args={[0.35, 0.25, 0.1]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#ffffff"
            emissiveIntensity={3}
            toneMapped={false}
          />
        </mesh>

        {/* Taillights */}
        <mesh position={[-0.65, 0.55, -2.11]} castShadow>
          <boxGeometry args={[0.35, 0.2, 0.05]} />
          <meshStandardMaterial
            color="#ff0000"
            emissive="#ff0000"
            emissiveIntensity={2}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0.65, 0.55, -2.11]} castShadow>
          <boxGeometry args={[0.35, 0.2, 0.05]} />
          <meshStandardMaterial
            color="#ff0000"
            emissive="#ff0000"
            emissiveIntensity={2}
            toneMapped={false}
          />
        </mesh>

        {/* Exhaust pipes */}
        <mesh position={[-0.5, 0.15, -2.15]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.1, 0.4]} />
          <meshStandardMaterial color="#444" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0.5, 0.15, -2.15]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.1, 0.4]} />
          <meshStandardMaterial color="#444" metalness={0.9} roughness={0.2} />
        </mesh>

        {/* Headlight beams */}
        <spotLight
          position={[-0.65, 0.5, 2.2]}
          target-position={[-0.65, 0, 15]}
          angle={Math.PI / 5}
          penumbra={0.4}
          intensity={4}
          distance={60}
          castShadow
          color="#fff"
        />
        <spotLight
          position={[0.65, 0.5, 2.2]}
          target-position={[0.65, 0, 15]}
          angle={Math.PI / 5}
          penumbra={0.4}
          intensity={4}
          distance={60}
          castShadow
          color="#fff"
        />

        {/* Underglow */}
        <pointLight
          position={[0, 0.2, 0]}
          distance={6}
          intensity={0.8}
          color="#ff4444"
        />
      </group>

      {/* WHEELS - Visual only */}
      {/* Front Left */}
      <group ref={wheelFL} position={[-0.9, 0.35, 1.4]}>
        <WheelMesh />
      </group>
      {/* Front Right */}
      <group ref={wheelFR} position={[0.9, 0.35, 1.4]}>
        <WheelMesh />
      </group>
      {/* Rear Left */}
      <group ref={wheelRL} position={[-0.9, 0.35, -1.4]}>
        <WheelMesh />
      </group>
      {/* Rear Right */}
      <group ref={wheelRR} position={[0.9, 0.35, -1.4]}>
        <WheelMesh />
      </group>
    </group>
  )
})

function WheelMesh() {
  return (
    <group rotation={[0, 0, Math.PI / 2]}>
      {/* Tire */}
      <mesh castShadow>
        <cylinderGeometry args={[0.35, 0.35, 0.28, 24]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.9} />
      </mesh>
      
      {/* Rim */}
      <mesh>
        <cylinderGeometry args={[0.22, 0.22, 0.3, 16]} />
        <meshStandardMaterial color="#cccccc" metalness={0.9} roughness={0.1} />
      </mesh>
      
      {/* Spokes */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
        <mesh key={i} rotation={[0, 0, (angle * Math.PI) / 180]}>
          <boxGeometry args={[0.04, 0.38, 0.3]} />
          <meshStandardMaterial color="#999" metalness={0.8} />
        </mesh>
      ))}
      
      {/* Brake caliper */}
      <mesh position={[0.1, 0.15, 0]}>
        <boxGeometry args={[0.1, 0.2, 0.15]} />
        <meshStandardMaterial color="#dc2626" />
      </mesh>
    </group>
  )
}
