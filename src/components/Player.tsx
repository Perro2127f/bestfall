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
  
  // Estado de teclas
  const [keys, setKeys] = useState({
    w: false, a: false, s: false, d: false
  })
  
  // Variables de física de salto
  const isJumping = useRef(false)
  const velocityY = useRef(0)
  const playerHeight = useRef(0)
  const groundLevel = 0 // Nivel del suelo
  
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
  
  // Nombrar animaciones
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
  
  // Aplicar skeleton UNA SOLA VEZ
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
  
  // Configurar modelo UNA SOLA VEZ
  useEffect(() => {
    if (model && actions && !modelConfigured.current) {
      model.scale.set(0.01, 0.01, 0.01)

      // Calcular offset de pies para que el modelo esté sobre el suelo
      const box = new THREE.Box3().setFromObject(model)
      const feetOffset = -box.min.y
      playerHeight.current = feetOffset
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
  
  // Manejo de teclado
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase()
      if (key === 'w') setKeys(k => ({ ...k, w: true }))
      if (key === 'a') setKeys(k => ({ ...k, a: true }))
      if (key === 's') setKeys(k => ({ ...k, s: true }))
      if (key === 'd') setKeys(k => ({ ...k, d: true }))
      if (key === ' ') {
        e.preventDefault()
        // Solo saltar si está en el suelo
        if (!isJumping.current && groupRef.current) {
          isJumping.current = true
          velocityY.current = 10 // Fuerza de salto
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
  }, [])
  
  // Control de cámara con mouse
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
  
  // Loop principal del juego
  useFrame((_, delta) => {
    if (!groupRef.current || !modelRef.current) return
    
    const moveSpeed = 8 * delta
    
    // Calcular dirección basada en la cámara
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
    
    // Movimiento horizontal (siempre activo, incluso saltando)
    if (isMoving) {
      direction.normalize()
      groupRef.current.position.x += direction.x * moveSpeed
      groupRef.current.position.z += direction.z * moveSpeed
      
      // Rotar modelo hacia la dirección de movimiento
      const targetRotation = Math.atan2(direction.x, direction.z)
      modelRef.current.rotation.y = targetRotation
      
      // Animación de correr solo si no está saltando
      if (!isJumping.current && currentAnimRef.current !== 'Run') {
        playAnimation('Run', 0.5)
      }
    } else if (!isMoving && !isJumping.current) {
      if (currentAnimRef.current !== 'Idle') {
        playAnimation('Idle', 0.5)
      }
    }
    
    // Física de salto CORREGIDA
    if (isJumping.current) {
      // Aplicar gravedad
      const gravity = 25 // Gravedad más fuerte para salto más natural
      velocityY.current -= gravity * delta
      
      // Actualizar posición Y del grupo completo (no solo del modelo)
      groupRef.current.position.y += velocityY.current * delta
      
      // Detectar colisión con el suelo
      if (groupRef.current.position.y <= groundLevel) {
        // Aterrizar
        groupRef.current.position.y = groundLevel
        isJumping.current = false
        velocityY.current = 0
        
        // Volver a animación de correr o idle
        if (isMoving) {
          playAnimation('Run', 0.5)
        } else {
          playAnimation('Idle', 0.5)
        }
      }
    }
    
    // Asegurar que el modelo mantenga su offset vertical correcto
    if (model && playerHeight.current > 0) {
      model.position.y = playerHeight.current
    }
    
    // Cámara orbital siguiendo al jugador
    const playerPos = groupRef.current.position.clone()
    
    const cameraX = playerPos.x + cameraDistance * Math.sin(cameraAngle.current.yaw) * Math.cos(cameraAngle.current.pitch)
    const cameraY = playerPos.y + cameraHeight + cameraDistance * Math.sin(cameraAngle.current.pitch)
    const cameraZ = playerPos.z + cameraDistance * Math.cos(cameraAngle.current.yaw) * Math.cos(cameraAngle.current.pitch)
    
    // Evitar que la cámara vaya debajo del suelo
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