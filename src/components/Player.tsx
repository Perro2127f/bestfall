import { useEffect, useRef, useState } from 'react'
import { useFBX, useAnimations } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

export default function Player() {
  const groupRef = useRef<THREE.Group>(null)
  const modelRef = useRef<THREE.Group>(null)
  const { camera, gl } = useThree()
  const skeletonApplied = useRef(false)
  const currentAnimRef = useRef<string>('Idle')
  const modelConfigured = useRef(false)
  
  const [keys, setKeys] = useState({
    w: false, a: false, s: false, d: false
  })
  const [isJumping, setIsJumping] = useState(false)
  const jumpHeightRef = useRef(0)
  const velocityRef = useRef(0)
  
  // Cámara orbital
  const cameraAngle = useRef({ yaw: 0, pitch: 0.3 })
  const cameraDistance = 6
  const cameraHeight = 1.5
  
  const mouseSensitivity = 0.0015
  
  // Modelo y animaciones
  const model = useFBX('/models/rabbit.fbx')
  const idleFbx = useFBX('/models/animations/Happy_Idle.fbx')
  const gunplayFbx = useFBX('/models/animations/Gunplay.fbx')
  const jumpFbx = useFBX('/models/animations/Jumping.fbx')
  const rifleIdleFbx = useFBX('/models/animations/Rifle_Idle.fbx')
  const runFbx = useFBX('/models/animations/Running.fbx')
  
  useEffect(() => {
    if (idleFbx.animations[0]) idleFbx.animations[0].name = 'Idle'
    if (gunplayFbx.animations[0]) gunplayFbx.animations[0].name = 'Gunplay'
    if (jumpFbx.animations[0]) jumpFbx.animations[0].name = 'Jump'
    if (rifleIdleFbx.animations[0]) rifleIdleFbx.animations[0].name = 'RifleIdle'
    if (runFbx.animations[0]) runFbx.animations[0].name = 'Run'
  }, [idleFbx, gunplayFbx, jumpFbx, rifleIdleFbx, runFbx])
  
  const allAnimations = [
    idleFbx.animations[0],
    gunplayFbx.animations[0],
    jumpFbx.animations[0],
    rifleIdleFbx.animations[0],
    runFbx.animations[0]
  ].filter(Boolean)
  
  // CORRECCIÓN: Aplicar skeleton UNA SOLA VEZ
  useEffect(() => {
    if (model && idleFbx && !skeletonApplied.current) {
      let sourceSkeleton: THREE.Skeleton | null = null
      
      idleFbx.traverse((child: any) => {
        if (child.isSkinnedMesh && child.skeleton) {
          sourceSkeleton = child.skeleton
        }
      })
      
      if (sourceSkeleton) {
        model.traverse((child: any) => {
          if (child.isSkinnedMesh) {
            child.bind(sourceSkeleton!, child.matrixWorld)
          }
        })
        skeletonApplied.current = true
        console.log('✅ Skeleton aplicado UNA VEZ')
      }
    }
  }, [model, idleFbx])
  
  const { actions } = useAnimations(allAnimations, model)
  
  // CORRECCIÓN: Configurar modelo UNA SOLA VEZ
  useEffect(() => {
    if (model && actions && !modelConfigured.current) {
      model.scale.set(0.01, 0.01, 0.01)

      // Calcular offset de pies (Box3 ya incluye la escala aplicada al objeto)
      const box = new THREE.Box3().setFromObject(model)
      const feetOffset = -box.min.y
      model.position.set(0, feetOffset, 0)
      
      console.log('✅ Modelo configurado UNA VEZ, feetOffset:', feetOffset)
      
      if (actions?.Idle) {
        actions.Idle.reset().fadeIn(0.5).play()
        currentAnimRef.current = 'Idle'
      }
      
      modelConfigured.current = true
    }
  }, [model, actions])
  
  // Transición suave de animaciones
  const playAnimation = (animName: string, fadeTime: number = 0.5) => {
    if (!actions || currentAnimRef.current === animName) return
    if (!actions[animName]) return
    
    const currentAction = actions[currentAnimRef.current]
    const newAction = actions[animName]
    
    if (currentAction && newAction) {
      currentAction.fadeOut(fadeTime)
      newAction.reset().fadeIn(fadeTime).play()
      currentAnimRef.current = animName
      console.log(`🎭 Transición: ${currentAnimRef.current} -> ${animName}`)
    }
  }
  
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase()
      if (key === 'w') setKeys(k => ({ ...k, w: true }))
      if (key === 'a') setKeys(k => ({ ...k, a: true }))
      if (key === 's') setKeys(k => ({ ...k, s: true }))
      if (key === 'd') setKeys(k => ({ ...k, d: true }))
      if (key === ' ') {
        e.preventDefault()
        if (!isJumping) {
          setIsJumping(true)
          velocityRef.current = 8
          jumpHeightRef.current = 0
          playAnimation('Jump', 0.3)
        }
      }
    }
    
    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase()
      if (key === 'w') setKeys(k => ({ ...k, w: false }))
      if (key === 'a') setKeys(k => ({ ...k, a: false }))
      if (key === 's') setKeys(k => ({ ...k, s: false }))
      if (key === 'd') setKeys(k => ({ ...k, d: false }))
    }
    
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [isJumping])
  
  useEffect(() => {
    const canvas = gl.domElement
    
    const handleClick = () => {
      canvas.requestPointerLock()
    }
    
    const handleMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement === canvas) {
        cameraAngle.current.yaw -= e.movementX * mouseSensitivity
        cameraAngle.current.pitch -= e.movementY * mouseSensitivity
        cameraAngle.current.pitch = Math.max(-0.2, Math.min(1.0, cameraAngle.current.pitch))
      }
    }
    
    canvas.addEventListener('click', handleClick)
    document.addEventListener('mousemove', handleMouseMove)
    
    return () => {
      canvas.removeEventListener('click', handleClick)
      document.removeEventListener('mousemove', handleMouseMove)
    }
  }, [gl])
  
  useFrame((state, delta) => {
    if (!groupRef.current || !modelRef.current) return
    
    const moveSpeed = 5 * delta
    
    const forward = new THREE.Vector3(
      -Math.sin(cameraAngle.current.yaw),
      0,
      -Math.cos(cameraAngle.current.yaw)
    )
    
    const right = new THREE.Vector3(
      Math.cos(cameraAngle.current.yaw),
      0,
      -Math.sin(cameraAngle.current.yaw)
    )
    
    const direction = new THREE.Vector3()
    
    if (keys.w) direction.add(forward)
    if (keys.s) direction.sub(forward)
    if (keys.a) direction.sub(right)
    if (keys.d) direction.add(right)
    
    const isMoving = direction.length() > 0
    
    // CORRECCIÓN: Aplicar salto al modelo, no al grupo
    if (isMoving && !isJumping) {
      direction.normalize()
      groupRef.current.position.x += direction.x * moveSpeed
      groupRef.current.position.z += direction.z * moveSpeed
      
      const targetRotation = Math.atan2(direction.x, direction.z)
      modelRef.current.rotation.y = targetRotation
      
      if (currentAnimRef.current !== 'Run') {
        playAnimation('Run', 0.5)
      }
    } else if (!isMoving && !isJumping) {
      if (currentAnimRef.current !== 'Idle') {
        playAnimation('Idle', 0.5)
      }
    }
    
    // CORRECCIÓN: Salto aplicado al modelo, no al grupo
    if (isJumping) {
      velocityRef.current -= 20 * delta
      jumpHeightRef.current += velocityRef.current * delta
      
      // Aplicar salto al modelo (que ya tiene feetOffset)
      if (model) {
        const box = new THREE.Box3().setFromObject(model)
        const feetOffset = -box.min.y
        model.position.y = feetOffset + jumpHeightRef.current
      }
      
      if (jumpHeightRef.current <= 0) {
        jumpHeightRef.current = 0
        if (model) {
          const box = new THREE.Box3().setFromObject(model)
          const feetOffset = -box.min.y
          model.position.y = feetOffset
        }
        setIsJumping(false)
        velocityRef.current = 0
        
        if (isMoving) {
          playAnimation('Run', 0.5)
        } else {
          playAnimation('Idle', 0.5)
        }
      }
    }
    
    // Cámara orbital
    const playerPos = groupRef.current.position.clone()
    
    const cameraX = playerPos.x + cameraDistance * Math.sin(cameraAngle.current.yaw) * Math.cos(cameraAngle.current.pitch)
    const cameraY = playerPos.y + cameraHeight + cameraDistance * Math.sin(cameraAngle.current.pitch)
    const cameraZ = playerPos.z + cameraDistance * Math.cos(cameraAngle.current.yaw) * Math.cos(cameraAngle.current.pitch)
    
    const finalCameraY = Math.max(cameraY, 1.2)
    
    camera.position.lerp(new THREE.Vector3(cameraX, finalCameraY, cameraZ), 0.15)
    camera.lookAt(playerPos.clone().add(new THREE.Vector3(0, 1.2, 0)))
  })
  
  return (
    <group ref={groupRef}>
      <group ref={modelRef}>
        <primitive object={model} />
      </group>
    </group>
  )
}