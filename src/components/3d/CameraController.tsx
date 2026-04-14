import { useRef, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { CameraView } from '../../types'

interface CameraControllerProps {
  target: React.RefObject<any>
  view: CameraView
}

export function CameraController({ target, view }: CameraControllerProps) {
  const { camera } = useThree()
  const currentPosition = useRef(new THREE.Vector3())
  const currentLookAt = useRef(new THREE.Vector3())
  const velocityRef = useRef(new THREE.Vector3())

  useEffect(() => {
    // Reset camera position when view changes
    currentPosition.current.copy(camera.position)
  }, [view, camera])

  useFrame((state, delta) => {
    if (!target.current) return

    const vehicle = target.current
    const chassisBody = vehicle.chassisBody?.current

    if (!chassisBody) return

    const targetPosition = new THREE.Vector3()
    const targetRotation = new THREE.Quaternion()

    // Get target position and rotation
    chassisBody.getWorldPosition(targetPosition)
    chassisBody.getWorldQuaternion(targetRotation)

    // Calculate camera position based on view
    let idealPosition = new THREE.Vector3()
    let idealLookAt = new THREE.Vector3()
    const forward = new THREE.Vector3(0, 0, 1).applyQuaternion(targetRotation)
    const up = new THREE.Vector3(0, 1, 0)

    switch (view) {
      case 'chase':
        // Behind and above the car with smooth follow
        const chaseDistance = 12
        const chaseHeight = 4
        const chaseOffset = forward.clone().multiplyScalar(-chaseDistance)
          .add(up.clone().multiplyScalar(chaseHeight))

        idealPosition.copy(targetPosition).add(chaseOffset)
        idealLookAt.copy(targetPosition).add(forward.clone().multiplyScalar(10))
        break

      case 'cockpit':
        // Inside the car, driver's view
        const cockpitOffset = new THREE.Vector3(0, 1.2, 0.5).applyQuaternion(targetRotation)
        idealPosition.copy(targetPosition).add(cockpitOffset)
        idealLookAt.copy(targetPosition).add(forward.clone().multiplyScalar(100))
        break

      case 'bumper':
        // Front bumper view
        const bumperOffset = new THREE.Vector3(0, 1, 2.5).applyQuaternion(targetRotation)
        idealPosition.copy(targetPosition).add(bumperOffset)
        idealLookAt.copy(targetPosition).add(forward.clone().multiplyScalar(100))
        break

      case 'drone':
        // Drone view - rotating around car
        const time = state.clock.elapsedTime * 0.3
        const radius = 20
        const droneOffset = new THREE.Vector3(
          Math.cos(time) * radius,
          10,
          Math.sin(time) * radius
        )
        idealPosition.copy(targetPosition).add(droneOffset)
        idealLookAt.copy(targetPosition).add(new THREE.Vector3(0, 2, 0))
        break
    }

    // Smooth camera movement with velocity-based damping
    const smoothFactor = view === 'cockpit' ? 12 : 4

    // Calculate velocity for prediction
    const targetVelocity = idealPosition.clone().sub(currentPosition.current)
    velocityRef.current.lerp(targetVelocity, delta * smoothFactor)

    // Apply position with smoothing
    currentPosition.current.lerp(idealPosition, delta * smoothFactor)
    currentLookAt.current.lerp(idealLookAt, delta * smoothFactor)

    // Apply position and look at
    camera.position.copy(currentPosition.current)
    camera.lookAt(currentLookAt.current)

    // Add camera shake at high speeds
    if (view === 'chase') {
      const speed = (chassisBody.velocity as any)?.length() || 0
      if (speed > 25) {
        const shakeIntensity = (speed - 25) * 0.001
        camera.position.x += (Math.random() - 0.5) * shakeIntensity
        camera.position.y += (Math.random() - 0.5) * shakeIntensity
      }
    }
  })

  return null
}
