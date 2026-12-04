import { Bench, Pedestal, Plaque, Spotlight, Stage, brassMaterial, pearlMaterial, type ProjectProps } from '../../kit'

// Quiet 3D backdrop for « La chaise vide » (Le Climat, 2039 / 2100).
export default function Scene({ ctx }: ProjectProps) {
  const memory = ctx.unlock ? 1 : 0.7
  return (
    <group>
      <Stage memory={memory}>
        {/* Negotiating table */}
        <mesh position={[0, 0.42, 0]} material={pearlMaterial(memory)} castShadow receiveShadow>
          <cylinderGeometry args={[1.35, 1.35, 0.08, 36]} />
        </mesh>
        <mesh position={[0, 0.21, 0]} material={brassMaterial(memory)}>
          <cylinderGeometry args={[0.16, 0.28, 0.42, 24]} />
        </mesh>
        {/* The small chair at the table */}
        <group position={[0, 0, 1.55]}>
          <mesh position={[0, 0.34, 0]} material={pearlMaterial(memory)} castShadow>
            <boxGeometry args={[0.42, 0.05, 0.42]} />
          </mesh>
          <mesh position={[0, 0.62, 0.19]} material={pearlMaterial(memory)} castShadow>
            <boxGeometry args={[0.42, 0.52, 0.05]} />
          </mesh>
        </group>
      </Stage>
      <Spotlight position={[0, 5.8, 0.5]} target={[0, 0.5, 0]} intensity={32} angle={0.4} />
      <Bench position={[-4.0, 0, 1.6]} rotation={[0, Math.PI / 2.5, 0]} memory={memory} />
      <Pedestal position={[-4.2, 0, -2.2]} memory={memory} />
      <Plaque
        position={[-4.2, 1.25, -2.2]}
        rotation={[-0.45, 0.55, 0]}
        title="Siège de 2100"
        text="Trois motions pour ceux qui viennent après."
        width={0.7}
        memory={memory}
      />
    </group>
  )
}
