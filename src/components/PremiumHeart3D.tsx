
import React, { useRef, useState } from 'react';
import { View, PanResponder, StyleSheet } from 'react-native';
import { Canvas, useFrame } from '@react-three/fiber/native';
import * as THREE from 'three';

function HeartModel({
  rotation,
}: {
  rotation: { x: number; y: number };
}) {
  const heartRef = useRef<THREE.Mesh>(null);

  const geometry = React.useMemo(() => {
    const shape = new THREE.Shape();

    shape.moveTo(0, 0.35);
    shape.bezierCurveTo(-0.1, 0.55, -0.55, 0.55, -0.55, 0.15);
    shape.bezierCurveTo(-0.55, -0.15, -0.2, -0.42, 0, -0.65);
    shape.bezierCurveTo(0.2, -0.42, 0.55, -0.15, 0.55, 0.15);
    shape.bezierCurveTo(0.55, 0.55, 0.1, 0.55, 0, 0.35);

    const heartGeometry = new THREE.ExtrudeGeometry(shape, {
      depth: 0.28,
      bevelEnabled: true,
      bevelSegments: 8,
      steps: 2,
      bevelSize: 0.08,
      bevelThickness: 0.08,
      curveSegments: 24,
    });

    heartGeometry.center();
    return heartGeometry;
  }, []);

  // Animation temporarily disabled for runtime testing.

  return (
    <mesh
      ref={heartRef}
      geometry={geometry}
      castShadow
    >
      <meshPhysicalMaterial
        color="#f20b62"
        metalness={0.3}
        roughness={0.2}
        clearcoat={1}
        clearcoatRoughness={0.12}
        reflectivity={1}
      />
    </mesh>
  );
}

export default function PremiumHeart3D() {
  const [rotation, setRotation] = useState({ x: 0, y: 0 });

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,

      onPanResponderMove: (_, gesture) => {
        setRotation({
          x: Math.max(-0.8, Math.min(0.8, -gesture.dy * 0.008)),
          y: gesture.dx * 0.008,
        });
      },
    })
  ).current;

  return (
    <View
      style={styles.container}
      {...responder.panHandlers}
    >
      <Canvas
        camera={{ position: [0, 0, 3.2], fov: 45 }}
        style={styles.canvas}
      >
        <ambientLight intensity={1.2} />

        <pointLight
          position={[2, 3, 4]}
          intensity={2.5}
          color="#ffb3d9"
        />

        <pointLight
          position={[-3, 1, 2]}
          intensity={1.8}
          color="#8d5cff"
        />

        <pointLight
          position={[0, -2, 3]}
          intensity={1.2}
          color="#ff174f"
        />

        <HeartModel rotation={rotation} />
      </Canvas>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 220,
    height: 220,
    alignSelf: 'center',
  },
  canvas: {
    flex: 1,
  },
});
