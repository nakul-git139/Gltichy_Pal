import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Network, Server, Database, Brain, Sparkles, Code, ShieldAlert, Cpu } from 'lucide-react';

const NODE_DEFS = [
  { id: 'frontend', name: 'Frontend Client Layer', tech: 'React / Router / CSS', pos: new THREE.Vector3(-6, 0, 0), color: 0x00f2fe, details: 'Implements the user interface, manages client routing, maintains domain selection state, and mounts the 3D visualizer using WebGL canvas.' },
  { id: 'backend', name: 'Express API Gateway', tech: 'Express / Node.js / Cors', pos: new THREE.Vector3(0, 0, 0), color: 0x4facfe, details: 'Exposes HTTP routes for authorization, project blueprint compilation, and analytic tracking. Runs middleware checks and bridges to AI services.' },
  { id: 'database', name: 'MongoDB Data Store', tech: 'Mongoose / JSON Fallback', pos: new THREE.Vector3(5, -3, 2), color: 0x00ff87, details: 'Stores user accounts, saved project specifications, and logs. Gracefully falls back to local file JSON database when server is offline.' },
  { id: 'ai', name: 'AI Reasoning Service', tech: 'Gemini / Scoring Engines', pos: new THREE.Vector3(5, 3, -2), color: 0x7f00ff, details: 'Leverages Google Gemini API to write codebases, MongoDB collections, and hack pitches. Runs local complexity and risk matrix calculations.' }
];

const CONNECTIONS = [
  { source: 'frontend', target: 'backend' },
  { source: 'backend', target: 'database' },
  { source: 'backend', target: 'ai' }
];

export default function Visualizer3D() {
  const mountRef = useRef(null);
  const [selectedNode, setSelectedNode] = useState(NODE_DEFS[1]); // Default to backend
  const [hoveredNodeName, setHoveredNodeName] = useState(null);

  useEffect(() => {
    const currentMount = mountRef.current;
    const width = currentMount.clientWidth;
    const height = currentMount.clientHeight;

    // 1. Scene setup
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x080b11, 0.025);

    // 2. Camera setup
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100);
    camera.position.set(0, 5, 12);

    // 3. Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    currentMount.appendChild(renderer.domElement);

    // 4. Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxDistance = 20;
    controls.minDistance = 5;

    // 5. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight1.position.set(10, 20, 10);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x7f00ff, 0.5);
    dirLight2.position.set(-10, -10, -10);
    scene.add(dirLight2);

    // 6. Grid Helper (cyber theme)
    const gridHelper = new THREE.GridHelper(30, 30, 0x1f2d47, 0x131a2c);
    gridHelper.position.y = -6;
    scene.add(gridHelper);

    // 7. Render Nodes
    const nodeMeshes = [];
    const nodeGroup = new THREE.Group();
    scene.add(nodeGroup);

    NODE_DEFS.forEach(def => {
      // Outer glowing wireframe
      const outerGeo = new THREE.SphereGeometry(1.2, 16, 16);
      const outerMat = new THREE.MeshBasicMaterial({
        color: def.color,
        wireframe: true,
        transparent: true,
        opacity: 0.2
      });
      const outerMesh = new THREE.Mesh(outerGeo, outerMat);
      outerMesh.position.copy(def.pos);
      nodeGroup.add(outerMesh);

      // Core Solid Sphere
      const geo = new THREE.SphereGeometry(0.6, 32, 32);
      const mat = new THREE.MeshStandardMaterial({
        color: def.color,
        roughness: 0.1,
        metalness: 0.8,
        emissive: def.color,
        emissiveIntensity: 0.4
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(def.pos);
      mesh.userData = { def, outerMesh };
      nodeGroup.add(mesh);
      nodeMeshes.push(mesh);
    });

    // 8. Render Connection Lines
    const lineGroup = new THREE.Group();
    scene.add(lineGroup);

    const linePaths = [];

    CONNECTIONS.forEach(conn => {
      const srcNode = NODE_DEFS.find(n => n.id === conn.source);
      const tgtNode = NODE_DEFS.find(n => n.id === conn.target);

      if (srcNode && tgtNode) {
        // Draw straight lines
        const points = [srcNode.pos, tgtNode.pos];
        const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
        const lineMat = new THREE.LineBasicMaterial({
          color: 0x1f2d47,
          transparent: true,
          opacity: 0.6
        });
        const line = new THREE.Line(lineGeo, lineMat);
        lineGroup.add(line);

        // Keep vectors for data packet calculations
        linePaths.push({
          start: srcNode.pos,
          end: tgtNode.pos,
          color: srcNode.color
        });
      }
    });

    // 9. Floating Data Packets (glowing particles traveling down path)
    const packetGeo = new THREE.SphereGeometry(0.12, 8, 8);
    const packets = [];
    const packetCount = 6;

    for (let i = 0; i < packetCount; i++) {
      const path = linePaths[i % linePaths.length];
      const packetMat = new THREE.MeshBasicMaterial({
        color: path.color,
        transparent: true,
        opacity: 0.9
      });
      const packetMesh = new THREE.Mesh(packetGeo, packetMat);
      scene.add(packetMesh);
      packets.push({
        mesh: packetMesh,
        path,
        progress: Math.random() // Start at random progress (0 to 1)
      });
    }

    // 10. Raycasting & Mouse Events
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const onPointerMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(nodeMeshes);

      if (intersects.length > 0) {
        document.body.style.cursor = 'pointer';
        const hit = intersects[0].object;
        setHoveredNodeName(hit.userData.def.name);
      } else {
        document.body.style.cursor = 'default';
        setHoveredNodeName(null);
      }
    };

    const onClick = (e) => {
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(nodeMeshes);

      if (intersects.length > 0) {
        const hitNode = intersects[0].object.userData.def;
        setSelectedNode(hitNode);
        
        // Tween camera to look closer
        const targetCamPos = new THREE.Vector3()
          .copy(hitNode.pos)
          .add(new THREE.Vector3(0, 3, 6));
        
        // Basic animation transition variables
        let step = 0;
        const animateCamera = () => {
          if (step < 30) {
            camera.position.lerp(targetCamPos, 0.1);
            controls.target.lerp(hitNode.pos, 0.1);
            step++;
            requestAnimationFrame(animateCamera);
          }
        };
        animateCamera();
      }
    };

    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('click', onClick);

    // 11. Animation Loop
    let animationFrameId;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      
      const time = clock.getElapsedTime();

      // Rotate nodes slightly
      nodeMeshes.forEach(mesh => {
        mesh.rotation.y += 0.015;
        mesh.userData.outerMesh.rotation.y -= 0.005;
        // Small floating bounce
        mesh.position.y = mesh.userData.def.pos.y + Math.sin(time + mesh.userData.def.pos.x) * 0.1;
        mesh.userData.outerMesh.position.y = mesh.position.y;
      });

      // Animate packet particles
      packets.forEach(p => {
        p.progress += 0.006;
        if (p.progress > 1.0) {
          p.progress = 0;
        }
        p.mesh.position.lerpVectors(p.path.start, p.path.end, p.progress);
        // Add tiny float offset to packets
        p.mesh.position.y += Math.sin(time * 5 + p.progress) * 0.05;
      });

      controls.update();
      renderer.render(scene, camera);
    };
    
    animate();

    // 12. Handle Resize
    const handleResize = () => {
      if (!mountRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    // Clean up
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('click', onClick);
      window.removeEventListener('resize', handleResize);
      if (currentMount && renderer.domElement) {
        currentMount.removeChild(renderer.domElement);
      }
      scene.clear();
    };
  }, []);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '24px', height: '480px', marginTop: '24px' }}>
      
      {/* 3D Canvas Panel */}
      <div className="glass-panel" style={{ position: 'relative', overflow: 'hidden', height: '100%', minHeight: '400px' }}>
        
        {/* Help tooltip overlays */}
        <div style={{ position: 'absolute', top: '16px', left: '16px', pointerEvents: 'none', zIndex: 10 }}>
          <span className="badge badge-cyan" style={{ fontSize: '0.65rem' }}>ACTIVE 3D BLUEPRINT</span>
          <p style={{ color: '#fff', fontSize: '0.9rem', fontWeight: 600, marginTop: '4px' }}>Drag to rotate • Scroll to zoom</p>
        </div>

        {hoveredNodeName && (
          <div style={{
            position: 'absolute',
            bottom: '24px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(5, 7, 12, 0.85)',
            border: '1px solid var(--accent-cyan)',
            padding: '8px 16px',
            borderRadius: '8px',
            pointerEvents: 'none',
            zIndex: 10,
            fontSize: '0.85rem',
            color: '#fff',
            fontFamily: 'var(--font-display)',
            boxShadow: 'var(--shadow-neon-cyan)'
          }}>
            Hovering: {hoveredNodeName}
          </div>
        )}

        <div ref={mountRef} style={{ width: '100%', height: '100%' }} />
      </div>

      {/* Node Inspector Side Panel */}
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%' }}>
        <div>
          <span className="badge badge-purple" style={{ fontSize: '0.65rem', marginBottom: '12px' }}>NODE INSPECTOR</span>
          
          <h3 style={{ 
            fontSize: '1.35rem', 
            color: '#fff', 
            marginBottom: '4px', 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px',
            textShadow: `0 0 10px rgba(${(selectedNode.color >> 16) & 255}, ${(selectedNode.color >> 8) & 255}, ${selectedNode.color & 255}, 0.2)`
          }}>
            <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: `#${selectedNode.color.toString(16).padStart(6, '0')}` }} />
            {selectedNode.name}
          </h3>
          
          <span style={{ fontSize: '0.8rem', color: 'var(--accent-cyan)', fontWeight: 600, display: 'block', marginBottom: '18px' }}>
            TECHNOLOGY: {selectedNode.tech}
          </span>
          
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.5' }}>
            {selectedNode.details}
          </p>
        </div>

        {/* Structural Metrics */}
        <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '20px', marginTop: '20px' }}>
          <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '12px' }}>Layer Telemetry</span>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div style={{ background: 'rgba(255, 255, 255, 0.01)', border: '1px solid var(--border-glass)', padding: '10px', borderRadius: '6px' }}>
              <span style={{ display: 'block', fontSize: '0.65rem', color: 'var(--text-secondary)' }}>LATENCY</span>
              <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--accent-green)' }}>
                {selectedNode.id === 'ai' ? '120ms' : selectedNode.id === 'database' ? '8ms' : '15ms'}
              </span>
            </div>
            
            <div style={{ background: 'rgba(255, 255, 255, 0.01)', border: '1px solid var(--border-glass)', padding: '10px', borderRadius: '6px' }}>
              <span style={{ display: 'block', fontSize: '0.65rem', color: 'var(--text-secondary)' }}>STATUS</span>
              <span style={{ fontSize: '1rem', fontWeight: 700, color: '#fff' }}>Online</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
