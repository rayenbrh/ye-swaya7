import { Bench, GlassCase, Pedestal, Plaque, Spotlight, Stage, brassMaterial, pearlMaterial, type ProjectProps } from '../../kit'

// Quiet 3D backdrop for « Contenir l'épidémie » (La Santé, 2041).
export default function Scene({ ctx }: ProjectProps) {
  const memory = ctx.unlock ? 1 : 0.7
  return (
    <group>
      <Stage memory={memory}>
        <mesh position={[0, 0.42, 0]} material={pearlMaterial(memory)} castShadow receiveShadow>
          <boxGeometry args={[2.1, 0.84, 1.3]} />
        </mesh>
        <mesh position={[0, 0.86, 0]} material={brassMaterial(memory)}>
          <boxGeometry args={[1.95, 0.03, 1.15]} />
        </mesh>
      </Stage>
      <Spotlight position={[0, 5.8, 0.4]} target={[0, 0.86, 0]} intensity={32} angle={0.38} />
      <Bench position={[-3.8, 0, 1.8]} rotation={[0, Math.PI / 2.6, 0]} memory={memory} />
      <Pedestal position={[-4.2, 0, -2.2]} memory={memory} />
      <Plaque
        position={[-4.2, 1.25, -2.2]}
        rotation={[-0.45, 0.55, 0]}
        title="Veille de 2041"
        text="Capteurs, génome partagé, vaccin."
        width={0.7}
        memory={memory}
      />
      <GlassCase position={[4.2, 0, -2.2]} memory={memory}>
        <mesh position={[0, 0.14, 0]} material={pearlMaterial(memory)}>
          <cylinderGeometry args={[0.08, 0.08, 0.24, 24]} />
        </mesh>
      </GlassCase>
    </group>
  )
}
