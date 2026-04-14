import { useMemo } from 'react'
import { usePlane } from '@react-three/cannon'
import * as THREE from 'three'

export function Track() {
  // Ground physics
  const [groundRef] = usePlane(() => ({
    rotation: [-Math.PI / 2, 0, 0],
    position: [0, 0, 0],
    material: { friction: 0.7, restitution: 0.05 },
  }))

  // High-quality asphalt texture generation
  const asphaltTexture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = 1024
    const ctx = canvas.getContext('2d')!

    // Base asphalt color
    const gradient = ctx.createLinearGradient(0, 0, 0, 1024)
    gradient.addColorStop(0, '#2a2a2a')
    gradient.addColorStop(0.5, '#333333')
    gradient.addColorStop(1, '#2a2a2a')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 1024, 1024)

    // Add realistic noise
    for (let i = 0; i < 80000; i++) {
      const x = Math.random() * 1024
      const y = Math.random() * 1024
      const size = Math.random() * 3 + 1
      const gray = Math.floor(Math.random() * 40 + 30)
      ctx.fillStyle = `rgb(${gray},${gray},${gray})`
      ctx.fillRect(x, y, size, size)
    }

    // Add small stones/aggregate
    for (let i = 0; i < 15000; i++) {
      const x = Math.random() * 1024
      const y = Math.random() * 1024
      const size = Math.random() * 2 + 0.5
      const gray = Math.floor(Math.random() * 60 + 60)
      ctx.fillStyle = `rgb(${gray},${gray},${gray})`
      ctx.beginPath()
      ctx.arc(x, y, size, 0, Math.PI * 2)
      ctx.fill()
    }

    // Center white dashed line
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 12
    ctx.setLineDash([60, 60])
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(512, 0)
    ctx.lineTo(512, 1024)
    ctx.stroke()

    // Solid white lines on edges
    ctx.setLineDash([])
    ctx.lineWidth = 16
    ctx.beginPath()
    ctx.moveTo(40, 0)
    ctx.lineTo(40, 1024)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(984, 0)
    ctx.lineTo(984, 1024)
    ctx.stroke()

    // Red/white curbs on the very edge
    for (let i = 0; i < 1024; i += 80) {
      ctx.fillStyle = '#cc0000'
      ctx.fillRect(10, i, 30, 40)
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(10, i + 40, 30, 40)
      
      ctx.fillStyle = '#cc0000'
      ctx.fillRect(984, i, 30, 40)
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(984, i + 40, 30, 40)
    }

    const texture = new THREE.CanvasTexture(canvas)
    texture.wrapS = THREE.RepeatWrapping
    texture.wrapT = THREE.RepeatWrapping
    texture.repeat.set(25, 2)
    texture.anisotropy = 16
    
    return texture
  }, [])

  // Grass texture
  const grassTexture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 512
    const ctx = canvas.getContext('2d')!

    // Base grass
    ctx.fillStyle = '#2d5016'
    ctx.fillRect(0, 0, 512, 512)

    // Add grass blades/noise
    for (let i = 0; i < 30000; i++) {
      const x = Math.random() * 512
      const y = Math.random() * 512
      const green = Math.floor(Math.random() * 40 + 40)
      ctx.fillStyle = `rgb(${green + 20},${green + 60},${green})`
      ctx.fillRect(x, y, 2, 3)
    }

    const texture = new THREE.CanvasTexture(canvas)
    texture.wrapS = THREE.RepeatWrapping
    texture.wrapT = THREE.RepeatWrapping
    texture.repeat.set(50, 50)
    
    return texture
  }, [])

  // Track curve points for a nice oval with curves
  const trackPoints = useMemo(() => [
    new THREE.Vector3(0, 0, 120),
    new THREE.Vector3(60, 0, 100),
    new THREE.Vector3(120, 0, 60),
    new THREE.Vector3(140, 0, 0),
    new THREE.Vector3(120, 0, -60),
    new THREE.Vector3(60, 0, -100),
    new THREE.Vector3(0, 0, -120),
    new THREE.Vector3(-60, 0, -100),
    new THREE.Vector3(-120, 0, -60),
    new THREE.Vector3(-140, 0, 0),
    new THREE.Vector3(-120, 0, 60),
    new THREE.Vector3(-60, 0, 100),
  ], [])

  const curve = useMemo(() => new THREE.CatmullRomCurve3(trackPoints, true), [trackPoints])
  const points = useMemo(() => curve.getPoints(60), [curve])

  return (
    <group>
      {/* Large ground plane */}
      <mesh ref={groundRef as any} receiveShadow>
        <planeGeometry args={[800, 800]} />
        <meshStandardMaterial 
          map={grassTexture} 
          roughness={0.9} 
          metalness={0}
        />
      </mesh>

      {/* Track segments */}
      {points.map((point, i) => {
        const tangent = curve.getTangent(i / points.length)
        const angle = Math.atan2(tangent.x, tangent.z)

        return (
          <group key={i}>
            {/* Main road */}
            <mesh
              position={[point.x, 0.02, point.z]}
              rotation={[-Math.PI / 2, 0, angle]}
              receiveShadow
            >
              <planeGeometry args={[16, 8]} />
              <meshStandardMaterial 
                map={asphaltTexture} 
                roughness={0.85} 
                metalness={0.1}
              />
            </mesh>
          </group>
        )
      })}

      {/* Track barriers/walls */}
      <TrackBarriers curve={curve} points={points} />

      {/* Start/Finish Line */}
      <StartFinishLine position={[0, 0.03, 120]} rotation={[0, Math.PI, 0]} />

      {/* Checkpoints with glow */}
      <Checkpoint position={[120, 0, 60]} rotation={-Math.PI / 4} />
      <Checkpoint position={[0, 0, -120]} rotation={Math.PI} />
      <Checkpoint position={[-120, 0, 60]} rotation={Math.PI / 4} />

      {/* Environment - Trees and details */}
      <Environment />

      {/* Grandstand */}
      <Grandstand position={[25, 0, 105]} rotation={[0, Math.PI, 0]} />
    </group>
  )
}

function TrackBarriers({ curve, points }: { curve: THREE.CatmullRomCurve3; points: THREE.Vector3[] }) {
  return (
    <>
      {points.map((point, i) => {
        if (i % 2 !== 0) return null // Skip for performance
        
        const tangent = curve.getTangent(i / points.length)
        const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize()
        const angle = Math.atan2(tangent.x, tangent.z)

        return (
          <group key={i}>
            {/* Left barrier */}
            <mesh
              position={[
                point.x - normal.x * 9,
                1,
                point.z - normal.z * 9,
              ]}
              rotation={[0, angle, 0]}
              castShadow
            >
              <boxGeometry args={[3, 2, 0.3]} />
              <meshStandardMaterial 
                color={i % 4 < 2 ? '#dc2626' : '#ffffff'} 
                roughness={0.4}
                metalness={0.1}
              />
            </mesh>
            {/* Right barrier */}
            <mesh
              position={[
                point.x + normal.x * 9,
                1,
                point.z + normal.z * 9,
              ]}
              rotation={[0, angle, 0]}
              castShadow
            >
              <boxGeometry args={[3, 2, 0.3]} />
              <meshStandardMaterial 
                color={i % 4 < 2 ? '#dc2626' : '#ffffff'} 
                roughness={0.4}
                metalness={0.1}
              />
            </mesh>
          </group>
        )
      })}
    </>
  )
}

function StartFinishLine({ position, rotation }: { position: [number, number, number]; rotation: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Checkered pattern on ground */}
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={i} position={[i * 1.5 - 6, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.5, 10]} />
          <meshBasicMaterial color={(i % 2 === 0) ? '#ffffff' : '#000000'} />
        </mesh>
      ))}

      {/* Arch structure */}
      <group position={[0, 6, 0]}>
        <mesh position={[-7, 0, 0]} castShadow>
          <cylinderGeometry args={[0.3, 0.3, 12]} />
          <meshStandardMaterial color="#dc2626" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[7, 0, 0]} castShadow>
          <cylinderGeometry args={[0.3, 0.3, 12]} />
          <meshStandardMaterial color="#dc2626" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, 6, 0]} castShadow>
          <boxGeometry args={[16, 0.8, 0.8]} />
          <meshStandardMaterial color="#dc2626" metalness={0.6} roughness={0.3} />
        </mesh>
        {/* Banner */}
        <mesh position={[0, 4, 0]}>
          <boxGeometry args={[12, 3, 0.2]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
      </group>
    </group>
  )
}

function Checkpoint({ position, rotation }: { position: [number, number, number]; rotation: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Glowing arch */}
      <mesh position={[0, 4, 0]}>
        <torusGeometry args={[8, 0.4, 16, 100, Math.PI]} />
        <meshStandardMaterial 
          color="#22c55e" 
          emissive="#22c55e" 
          emissiveIntensity={2}
          toneMapped={false}
        />
      </mesh>
      {/* Posts */}
      <mesh position={[-8, 2, 0]} castShadow>
        <cylinderGeometry args={[0.25, 0.25, 4]} />
        <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[8, 2, 0]} castShadow>
        <cylinderGeometry args={[0.25, 0.25, 4]} />
        <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={0.5} />
      </mesh>
      {/* Point light for glow */}
      <pointLight position={[0, 4, 0]} color="#22c55e" intensity={2} distance={20} />
    </group>
  )
}

function Environment() {
  // Generate trees
  const trees = useMemo(() => {
    const items = []
    for (let i = 0; i < 50; i++) {
      const angle = Math.random() * Math.PI * 2
      const distance = 50 + Math.random() * 150
      items.push({
        x: Math.cos(angle) * distance,
        z: Math.sin(angle) * distance,
        scale: 0.8 + Math.random() * 1.2,
        type: Math.random() > 0.7 ? 'pine' : 'oak',
      })
    }
    return items
  }, [])

  return (
    <>
      {trees.map((tree, i) => (
        <Tree 
          key={i} 
          position={[tree.x, 0, tree.z]} 
          scale={tree.scale} 
          type={tree.type as 'pine' | 'oak'}
        />
      ))}
      
      {/* Distant mountains */}
      {Array.from({ length: 16 }).map((_, i) => {
        const angle = (i / 16) * Math.PI * 2
        const distance = 350 + Math.random() * 50
        return (
          <mesh
            key={i}
            position={[
              Math.cos(angle) * distance,
              -40,
              Math.sin(angle) * distance,
            ]}
          >
            <coneGeometry args={[60 + Math.random() * 30, 100, 8]} />
            <meshStandardMaterial color="#1a3a1a" roughness={1} />
          </mesh>
        )
      })}
    </>
  )
}

function Tree({ position, scale, type }: { position: [number, number, number]; scale: number; type: 'pine' | 'oak' }) {
  return (
    <group position={position} scale={scale}>
      {/* Trunk */}
      <mesh position={[0, 1.5, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.5, 3, 8]} />
        <meshStandardMaterial color="#4a3728" roughness={0.9} />
      </mesh>
      
      {type === 'pine' ? (
        <>
          {/* Pine foliage */}
          <mesh position={[0, 4, 0]} castShadow>
            <coneGeometry args={[2.5, 4, 8]} />
            <meshStandardMaterial color="#1e4d1e" roughness={0.8} />
          </mesh>
          <mesh position={[0, 6, 0]} castShadow>
            <coneGeometry args={[2, 3, 8]} />
            <meshStandardMaterial color="#2d6b20" roughness={0.8} />
          </mesh>
          <mesh position={[0, 7.5, 0]} castShadow>
            <coneGeometry args={[1.5, 2, 8]} />
            <meshStandardMaterial color="#3d8b2a" roughness={0.8} />
          </mesh>
        </>
      ) : (
        <>
          {/* Oak foliage - more rounded */}
          <mesh position={[0, 5, 0]} castShadow>
            <dodecahedronGeometry args={[3, 1]} />
            <meshStandardMaterial color="#2d6b20" roughness={0.8} />
          </mesh>
          <mesh position={[1.5, 4, 0]} castShadow>
            <dodecahedronGeometry args={[2, 1]} />
            <meshStandardMaterial color="#3d8b2a" roughness={0.8} />
          </mesh>
          <mesh position={[-1.5, 4.5, 1]} castShadow>
            <dodecahedronGeometry args={[2.2, 1]} />
            <meshStandardMaterial color="#2d6b20" roughness={0.8} />
          </mesh>
        </>
      )}
    </group>
  )
}

function Grandstand({ position, rotation }: { position: [number, number, number]; rotation: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Main structure */}
      <mesh position={[0, 2.5, -8]} castShadow receiveShadow>
        <boxGeometry args={[60, 5, 14]} />
        <meshStandardMaterial color="#444444" roughness={0.7} />
      </mesh>

      {/* Seats - colorful crowd */}
      {Array.from({ length: 120 }).map((_, i) => {
        const row = Math.floor(i / 20)
        const col = i % 20
        const colors = ['#ff4444', '#44ff44', '#4444ff', '#ffff44', '#ff44ff', '#44ffff', '#ffffff', '#ff8844']
        return (
          <mesh
            key={i}
            position={[
              -19 + col * 2,
              5.2 + row * 1.3,
              -6 + row * 1.8,
            ]}
            castShadow
          >
            <boxGeometry args={[1.4, 1, 1.4]} />
            <meshStandardMaterial color={colors[Math.floor(Math.random() * colors.length)]} />
          </mesh>
        )
      })}

      {/* Roof */}
      <mesh position={[0, 11, -6]}>
        <boxGeometry args={[65, 0.5, 20]} />
        <meshStandardMaterial color="#333333" metalness={0.3} />
      </mesh>

      {/* Support poles */}
      <mesh position={[-30, 6, -6]} castShadow>
        <cylinderGeometry args={[0.4, 0.4, 12]} />
        <meshStandardMaterial color="#666666" />
      </mesh>
      <mesh position={[30, 6, -6]} castShadow>
        <cylinderGeometry args={[0.4, 0.4, 12]} />
        <meshStandardMaterial color="#666666" />
      </mesh>
    </group>
  )
}
