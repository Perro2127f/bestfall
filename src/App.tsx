import { Canvas } from '@react-three/fiber'
import Player from './components/Player'
import World from './components/World'

export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', margin: 0, overflow: 'hidden' }}>
      <Canvas camera={{ position: [0, 5, 15], fov: 75 }}>
        <color attach="background" args={['#87CEEB']} />
        <ambientLight intensity={0.8} />
        <directionalLight position={[10, 20, 10]} intensity={1} />
        
        {/* Suelo */}
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[100, 100]} />
          <meshStandardMaterial color="#4a7c59" />
        </mesh>
        
        <World />
        <Player />
      </Canvas>
      
      {/* Instrucciones */}
      <div style={{
        position: 'absolute',
        top: 20,
        left: 20,
        color: 'white',
        fontFamily: 'Arial',
        fontSize: '16px',
        backgroundColor: 'rgba(0,0,0,0.7)',
        padding: '15px',
        borderRadius: '8px',
        maxWidth: '300px'
      }}>
        <p style={{ margin: '0 0 10px 0', fontWeight: 'bold', fontSize: '18px' }}>🎮 Controles</p>
        <p style={{ margin: '5px 0' }}><strong>WASD</strong> - Mover</p>
        <p style={{ margin: '5px 0' }}><strong>Espacio</strong> - Saltar</p>
        <p style={{ margin: '5px 0' }}><strong>Mouse</strong> - Girar cámara</p>
        <p style={{ margin: '10px 0 0 0', color: '#ffeb3b' }}><em>⚠️ Haz clic en la pantalla para activar el mouse</em></p>
      </div>
    </div>
  )
}