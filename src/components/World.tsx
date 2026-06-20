import { useFBX } from '@react-three/drei'

function WorldObject({ 
  url, 
  position, 
  rotation = [0, 0, 0], 
  scale = 0.01 
}: { 
  url: string
  position: [number, number, number]
  rotation?: [number, number, number]
  scale?: number
}) {
  const fbx = useFBX(url)
  return (
    <primitive 
      object={fbx.clone()} 
      position={position} 
      rotation={rotation} 
      scale={scale}
    />
  )
}

export default function World() {
  return (
    <group>
      {/* Edificio principal - al fondo */}
      <WorldObject 
        url="/models/world/Building_01.fbx" 
        position={[0, 0, -20]} 
        scale={0.01}
      />
      
      {/* Cajas - dispersas */}
      <WorldObject 
        url="/models/world/Box_01.fbx" 
        position={[8, 0, -8]} 
        scale={0.01}
      />
      <WorldObject 
        url="/models/world/Box_01.fbx" 
        position={[-8, 0, -5]} 
        scale={0.01}
      />
      <WorldObject 
        url="/models/world/Box_01.fbx" 
        position={[12, 0, 5]} 
        scale={0.01}
      />
      
      {/* Muros - formando un perímetro */}
      <WorldObject 
        url="/models/world/Wall_01.fbx" 
        position={[15, 0, 0]} 
        rotation={[0, Math.PI / 2, 0]}
        scale={0.01}
      />
      <WorldObject 
        url="/models/world/Wall_02.fbx" 
        position={[-15, 0, 0]} 
        rotation={[0, Math.PI / 2, 0]}
        scale={0.01}
      />
      <WorldObject 
        url="/models/world/Wall_03.fbx" 
        position={[0, 0, 15]} 
        rotation={[0, 0, 0]}
        scale={0.01}
      />
      
      {/* Escaleras - cerca del edificio */}
      <WorldObject 
        url="/models/world/Stairs_01.fbx" 
        position={[0, 0, -15]} 
        scale={0.01}
      />
      
      {/* Jarras - decorativas */}
      <WorldObject 
        url="/models/world/Jug_01.fbx" 
        position={[5, 0, 3]} 
        scale={0.01}
      />
      <WorldObject 
        url="/models/world/Jug_02.fbx" 
        position={[-5, 0, 3]} 
        scale={0.01}
      />
      
      {/* Ladrillos - esparcidos */}
      <WorldObject 
        url="/models/world/Brick_01.fbx" 
        position={[10, 0, 10]} 
        scale={0.01}
      />
      <WorldObject 
        url="/models/world/Brick_01.fbx" 
        position={[-10, 0, 10]} 
        scale={0.01}
      />
      
      {/* Tablas de madera */}
      <WorldObject 
        url="/models/world/WoodPlank_01.fbx" 
        position={[-12, 0, 8]} 
        rotation={[0, 0.5, 0]}
        scale={0.01}
      />
      <WorldObject 
        url="/models/world/WoodPlank_02.fbx" 
        position={[12, 0, -12]} 
        rotation={[0, -0.3, 0]}
        scale={0.01}
      />
      <WorldObject 
        url="/models/world/WoodPlank_03.fbx" 
        position={[0, 0, 10]} 
        rotation={[0, 0, 0]}
        scale={0.01}
      />
      
      {/* Parte de muro */}
      <WorldObject 
        url="/models/world/WallPart_01.fbx" 
        position={[7, 0, -12]} 
        scale={0.01}
      />
    </group>
  )
}