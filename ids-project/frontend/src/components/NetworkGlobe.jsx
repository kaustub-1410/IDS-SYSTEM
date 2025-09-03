import React, { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';

const NetworkGlobe = ({ alerts = [] }) => {
  const points = useMemo(() => {
    const points = [];
    
    // Generate random points for the globe
    alerts.forEach((alert, i) => {
      // Generate random points on a sphere
      const phi = Math.acos(-1 + (2 * i) / alerts.length);
      const theta = Math.sqrt(alerts.length * Math.PI) * phi;
      const radius = 5 + Math.random() * 0.5; // Slight variation in radius
      
      points.push({
        position: [
          radius * Math.sin(phi) * Math.cos(theta),
          radius * Math.sin(phi) * Math.sin(theta),
          radius * Math.cos(phi),
        ],
        color: alert.is_attack ? '#ef4444' : '#06b6d4',
        size: alert.is_attack ? 0.2 : 0.1,
      });
    });
    
    return points;
  }, [alerts]);

  return (
    <div className="w-full h-full">
      <Canvas camera={{ position: [0, 0, 10], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} />
        <Globe points={points} />
        <OrbitControls 
          enableZoom={true}
          enablePan={false}
          enableRotate={true}
          zoomSpeed={0.6}
          panSpeed={0.5}
          rotateSpeed={0.4}
        />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      </Canvas>
    </div>
  );
};

const Globe = ({ points }) => {
  const groupRef = useRef();
  const globeRef = useRef();
  
  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = clock.getElapsedTime() * 0.1;
    }
  });

  // Create sphere geometry for the globe
  const sphereGeometry = useMemo(() => new THREE.SphereGeometry(5, 32, 32), []);
  
  // Create material with wireframe effect
  const wireframeMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#1e40af',
        wireframe: true,
        transparent: true,
        opacity: 0.3,
      }),
    []
  );

  return (
    <group ref={groupRef}>
      {/* Wireframe globe */}
      <mesh geometry={sphereGeometry} material={wireframeMaterial} ref={globeRef} />
      
      {/* Points */}
      <Points points={points} />
    </group>
  );
};

const Points = ({ points }) => {
  const pointsRef = useRef();
  
  // Create points geometry
  const pointsGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(points.length * 3);
    const colors = new Float32Array(points.length * 3);
    const sizes = new Float32Array(points.length);
    
    points.forEach((point, i) => {
      const i3 = i * 3;
      positions[i3] = point.position[0];
      positions[i3 + 1] = point.position[1];
      positions[i3 + 2] = point.position[2];
      
      const color = new THREE.Color(point.color);
      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;
      
      sizes[i] = point.size;
    });
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    
    return geometry;
  }, [points]);
  
  useFrame(({ clock }) => {
    if (pointsRef.current) {
      // Pulsing effect for points
      const elapsedTime = clock.getElapsedTime();
      pointsRef.current.material.uniforms.time.value = elapsedTime * 0.5;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry attach="geometry" {...pointsGeometry} />
      <shaderMaterial
        attach="material"
        uniforms={{
          time: { value: 0 },
        }}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        vertexColors
        transparent
      />
    </points>
  );
};

// Shaders for point rendering
const vertexShader = `
  attribute float size;
  varying vec3 vColor;
  uniform float time;
  
  void main() {
    vColor = color;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = size * (300.0 / -mvPosition.z) * (1.0 + sin(time * 2.0) * 0.2);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = `
  varying vec3 vColor;
  
  void main() {
    float r = 0.0, delta = 0.0, alpha = 1.0;
    vec2 cxy = 2.0 * gl_PointCoord - 1.0;
    r = dot(cxy, cxy);
    if (r > 1.0) {
      discard;
    }
    
    // Glow effect
    float intensity = 1.0 - r;
    vec3 glow = vec3(1.0) * intensity * 0.5;
    
    gl_FragColor = vec4(vColor + glow, 1.0);
  }
`;

export default NetworkGlobe;
