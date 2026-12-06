import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { CelestialStarNode } from '../../services/birthdayApi';

interface ChapterOne3DSceneProps {
  progress: number;
  isHolding: boolean;
  isUnlocked: boolean;
  constellationNodes: CelestialStarNode[];
  palette?: {
    primaryHex: string;
    secondaryHex: string;
    accentHex: string;
  };
  burstTrigger: number;
  caughtStarIds: number[];
  onStarCatch?: (node: CelestialStarNode) => void;
  onBoxHoldStart?: () => void;
  onBoxHoldEnd?: () => void;
}

interface BurstParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  r: number;
  g: number;
  b: number;
}

function createGlowTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.28, 'rgba(255,245,215,0.85)');
    grad.addColorStop(0.65, 'rgba(251,191,36,0.22)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export const ChapterOne3DScene: React.FC<ChapterOne3DSceneProps> = ({
  progress,
  isHolding,
  isUnlocked,
  constellationNodes,
  palette,
  burstTrigger,
  caughtStarIds,
  onStarCatch,
  onBoxHoldStart,
  onBoxHoldEnd,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<boolean>(false);
  const [hoveredStarTag, setHoveredStarTag] = useState<string | null>(null);

  // Latest reactive props stored in refs for 60fps Three.js loop without re-creating scene
  const progressRef = useRef(progress);
  const isHoldingRef = useRef(isHolding);
  const isUnlockedRef = useRef(isUnlocked);
  const caughtIdsRef = useRef<Set<number>>(new Set(caughtStarIds));
  const callbacksRef = useRef({ onStarCatch, onBoxHoldStart, onBoxHoldEnd });
  const triggerExplosionRef = useRef<((origin?: THREE.Vector3, count?: number) => void) | null>(null);

  progressRef.current = progress;
  isHoldingRef.current = isHolding;
  isUnlockedRef.current = isUnlocked;
  caughtIdsRef.current = new Set(caughtStarIds);
  callbacksRef.current = { onStarCatch, onBoxHoldStart, onBoxHoldEnd };

  // Trigger extra 3D firework bursts when burstTrigger changes or when unlocked
  useEffect(() => {
    if (burstTrigger > 0 && triggerExplosionRef.current) {
      triggerExplosionRef.current(new THREE.Vector3(0, 0.9, 0), 140);
    }
  }, [burstTrigger]);

  useEffect(() => {
    if (isUnlocked && triggerExplosionRef.current) {
      triggerExplosionRef.current(new THREE.Vector3(0, 0.85, 0), 220);
    }
  }, [isUnlocked]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x05030a, 0.045);

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    camera.position.set(0, 1.35, 7.2);

    const primaryColor = new THREE.Color(palette?.primaryHex || '#fbbf24');
    const secondaryColor = new THREE.Color(palette?.secondaryHex || '#ec4899');
    const accentColor = new THREE.Color(palette?.accentHex || '#a855f7');

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.55);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(secondaryColor, 3.5, 18);
    rimLight.position.set(-4, 2.5, -3);
    scene.add(rimLight);

    const auraLight = new THREE.PointLight(primaryColor, 2.6, 14);
    auraLight.position.set(0, 0.4, 2.2);
    scene.add(auraLight);

    const glowTexture = createGlowTexture();

    // 1. Deep Starfield (1,500 twinkling stars)
    const starCount = 1500;
    const starGeo = new THREE.BufferGeometry();
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const paletteOptions = [primaryColor, secondaryColor, accentColor, new THREE.Color('#ffffff')];

    for (let i = 0; i < starCount; i++) {
      const r = 8 + Math.random() * 28;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.cos(phi);
      starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const c = paletteOptions[i % paletteOptions.length];
      starColors[i * 3] = c.r;
      starColors[i * 3 + 1] = c.g;
      starColors[i * 3 + 2] = c.b;
    }

    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

    const starMat = new THREE.PointsMaterial({
      size: 0.16,
      map: glowTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);

    // 2. Main 3D Birthday Vault Root Group
    const vaultRoot = new THREE.Group();
    vaultRoot.position.set(0, -0.2, 0);
    scene.add(vaultRoot);

    // Gift Base & Velvet Body
    const boxBodyGroup = new THREE.Group();
    vaultRoot.add(boxBodyGroup);

    const velvetMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#1a0b2e'),
      emissive: new THREE.Color('#240a3d'),
      emissiveIntensity: 0.45,
      roughness: 0.28,
      metalness: 0.2,
      clearcoat: 0.65,
      clearcoatRoughness: 0.2,
    });

    const goldRibbonMat = new THREE.MeshStandardMaterial({
      color: primaryColor,
      emissive: primaryColor,
      emissiveIntensity: 0.25,
      metalness: 0.88,
      roughness: 0.18,
    });

    const baseCube = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.3, 1.55), velvetMat);
    boxBodyGroup.add(baseCube);

    // Vertical Gold Ribbons on Base
    const ribbonX = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.31, 0.22), goldRibbonMat);
    const ribbonZ = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.31, 1.6), goldRibbonMat);
    boxBodyGroup.add(ribbonX, ribbonZ);

    // Glowing Energy Core Frame under lid
    const seamRing = new THREE.Mesh(
      new THREE.BoxGeometry(1.58, 0.08, 1.58),
      new THREE.MeshBasicMaterial({ color: primaryColor })
    );
    seamRing.position.y = 0.64;
    boxBodyGroup.add(seamRing);

    // Gift Lid + Sculpted 3D Bow
    const lidGroup = new THREE.Group();
    lidGroup.position.set(0, 0.72, 0);
    vaultRoot.add(lidGroup);

    const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.34, 1.72), velvetMat);
    lidGroup.add(lidMesh);

    const lidRibbonX = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.36, 0.24), goldRibbonMat);
    const lidRibbonZ = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.36, 1.75), goldRibbonMat);
    lidGroup.add(lidRibbonX, lidRibbonZ);

    // Sculpted 3D Bow Loops on top of lid
    const bowGroup = new THREE.Group();
    bowGroup.position.set(0, 0.26, 0);
    lidGroup.add(bowGroup);

    const bowLoopGeo = new THREE.TorusGeometry(0.26, 0.065, 14, 32);
    for (let i = 0; i < 4; i++) {
      const loop = new THREE.Mesh(bowLoopGeo, goldRibbonMat);
      const angle = (i * Math.PI) / 2 + Math.PI / 4;
      loop.rotation.y = angle;
      loop.rotation.x = Math.PI * 0.28;
      loop.position.set(Math.cos(angle) * 0.2, 0.08, Math.sin(angle) * 0.2);
      bowGroup.add(loop);
    }

    const bowKnot = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.16, 1),
      new THREE.MeshStandardMaterial({
        color: secondaryColor,
        emissive: secondaryColor,
        emissiveIntensity: 0.7,
        metalness: 0.5,
        roughness: 0.15,
      })
    );
    bowKnot.position.y = 0.1;
    bowGroup.add(bowKnot);

    // 3. Inner Luminous 3D Wish Core (ascends on unlock!)
    const wishCoreGroup = new THREE.Group();
    wishCoreGroup.position.set(0, 0.15, 0);
    vaultRoot.add(wishCoreGroup);

    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: primaryColor,
      emissive: secondaryColor,
      emissiveIntensity: 0.65,
      roughness: 0.08,
      metalness: 0.25,
      transmission: 0.35,
      clearcoat: 1.0,
      flatShading: true,
    });
    const crystalMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.56, 0), crystalMat);
    wishCoreGroup.add(crystalMesh);

    const coreWireframe = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.76, 0),
      new THREE.MeshBasicMaterial({
        color: primaryColor,
        wireframe: true,
        transparent: true,
        opacity: 0.55,
      })
    );
    wishCoreGroup.add(coreWireframe);

    const coreGlowSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture,
        color: primaryColor,
        transparent: true,
        opacity: 0.7,
        blending: THREE.AdditiveBlending,
      })
    );
    coreGlowSprite.scale.set(2.4, 2.4, 1);
    wishCoreGroup.add(coreGlowSprite);

    // 4. Concentric Gyroscopic Orbital Rings
    const ringsGroup = new THREE.Group();
    vaultRoot.add(ringsGroup);

    const ringConfigs = [
      { radius: 1.85, tube: 0.022, color: primaryColor, tiltX: 0.55, tiltZ: 0.25 },
      { radius: 2.18, tube: 0.018, color: secondaryColor, tiltX: -0.65, tiltZ: 0.75 },
      { radius: 2.52, tube: 0.016, color: accentColor, tiltX: 1.1, tiltZ: -0.45 },
    ];

    const ringMeshes: THREE.Mesh[] = [];
    ringConfigs.forEach((rc) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(rc.radius, rc.tube, 12, 96),
        new THREE.MeshBasicMaterial({
          color: rc.color,
          transparent: true,
          opacity: 0.55,
        })
      );
      ring.rotation.set(rc.tiltX, 0, rc.tiltZ);
      ringsGroup.add(ring);
      ringMeshes.push(ring);
    });

    // 5. Node.js Celestial Constellation Interactive Wish Stars
    const constellationGroup = new THREE.Group();
    vaultRoot.add(constellationGroup);

    const interactiveStarMeshes: THREE.Mesh[] = [];
    const starAnchors: {
      mesh: THREE.Mesh;
      halo: THREE.Sprite;
      node: CelestialStarNode;
      basePos: THREE.Vector3;
    }[] = [];

    const nodesToRender =
      constellationNodes.length > 0
        ? constellationNodes
        : Array.from({ length: 8 }, (_, idx) => {
            const angle = (idx / 8) * Math.PI * 2;
            return {
              id: idx,
              x: Math.cos(angle) * 3.1,
              y: Math.sin(angle * 2) * 0.85,
              z: Math.sin(angle) * 3.1,
              size: 0.16,
              orbitSpeed: 0.35,
              colorHex: idx % 2 === 0 ? '#fbbf24' : '#ec4899',
              wishTag: 'Birthday Star',
            };
          });

    nodesToRender.forEach((node) => {
      const c = new THREE.Color(node.colorHex);
      const starMesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(node.size * 1.35, 0),
        new THREE.MeshStandardMaterial({
          color: c,
          emissive: c,
          emissiveIntensity: 0.9,
          metalness: 0.4,
          roughness: 0.1,
        })
      );
      starMesh.position.set(node.x, node.y, node.z);
      starMesh.userData = { starNode: node };

      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTexture,
          color: c,
          transparent: true,
          opacity: 0.8,
          blending: THREE.AdditiveBlending,
        })
      );
      halo.scale.set(node.size * 5.2, node.size * 5.2, 1);
      starMesh.add(halo);

      constellationGroup.add(starMesh);
      interactiveStarMeshes.push(starMesh);
      starAnchors.push({
        mesh: starMesh,
        halo,
        node,
        basePos: new THREE.Vector3(node.x, node.y, node.z),
      });
    });

    // 6. Swirling Energy Vortex & Dynamic 3D Burst Particles
    const maxBurstParticles = 450;
    const burstPool: BurstParticle[] = [];
    const burstPositions = new Float32Array(maxBurstParticles * 3);
    const burstColors = new Float32Array(maxBurstParticles * 3);
    const burstGeo = new THREE.BufferGeometry();
    burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPositions, 3));
    burstGeo.setAttribute('color', new THREE.BufferAttribute(burstColors, 3));

    const burstMat = new THREE.PointsMaterial({
      size: 0.22,
      map: glowTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const burstPoints = new THREE.Points(burstGeo, burstMat);
    vaultRoot.add(burstPoints);

    const spawn3DBurst = (origin: THREE.Vector3 = new THREE.Vector3(0, 0.5, 0), count: number = 90) => {
      const burstPalette = [primaryColor, secondaryColor, accentColor, new THREE.Color('#ffffff')];
      for (let i = 0; i < count; i++) {
        if (burstPool.length >= maxBurstParticles) {
          burstPool.shift();
        }
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 1.8 + Math.random() * 4.5;
        const col = burstPalette[Math.floor(Math.random() * burstPalette.length)];
        burstPool.push({
          x: origin.x,
          y: origin.y,
          z: origin.z,
          vx: Math.sin(phi) * Math.cos(theta) * speed,
          vy: Math.cos(phi) * speed * 0.9 + 1.1,
          vz: Math.sin(phi) * Math.sin(theta) * speed,
          life: 0,
          maxLife: 1.0 + Math.random() * 1.2,
          r: col.r,
          g: col.g,
          b: col.b,
        });
      }
    };
    triggerExplosionRef.current = spawn3DBurst;

    // Camera orbit + raycasting interaction state
    let orbitYaw = 0;
    let orbitPitch = 0.18;
    let targetYaw = 0;
    let targetPitch = 0.18;
    let isDragging = false;
    let pointerDownPos = { x: 0, y: 0 };
    let lastPointerPos = { x: 0, y: 0 };
    let holdTimer: number | null = null;
    let isHoldingBox = false;

    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2();

    const updateNDC = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      updateNDC(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNDC, camera);

      // 1) Check interactive constellation stars first
      const starHits = raycaster.intersectObjects(interactiveStarMeshes, false);
      if (starHits.length > 0) {
        const hitMesh = starHits[0].object as THREE.Mesh;
        const node = hitMesh.userData.starNode as CelestialStarNode | undefined;
        if (node && !caughtIdsRef.current.has(node.id)) {
          spawn3DBurst(hitMesh.position.clone(), 70);
          callbacksRef.current.onStarCatch?.(node);
          return;
        }
      }

      // 2) Check 3D Gift Box hit to allow direct press-and-hold on the 3D object
      const boxHits = raycaster.intersectObjects([boxBodyGroup, lidGroup], true);
      isDragging = true;
      pointerDownPos = { x: e.clientX, y: e.clientY };
      lastPointerPos = { x: e.clientX, y: e.clientY };

      if (boxHits.length > 0 && !isUnlockedRef.current) {
        if (holdTimer) clearTimeout(holdTimer);
        holdTimer = window.setTimeout(() => {
          isHoldingBox = true;
          callbacksRef.current.onBoxHoldStart?.();
        }, 90);
      }
    };

    let lastHoveredTag: string | null = null;
    const setHoverSafe = (tag: string | null) => {
      if (lastHoveredTag !== tag) {
        lastHoveredTag = tag;
        setHoveredStarTag(tag);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      updateNDC(e.clientX, e.clientY);

      if (isDragging) {
        const dx = e.clientX - lastPointerPos.x;
        const dy = e.clientY - lastPointerPos.y;
        const totalMove = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);

        if (totalMove > 10 && holdTimer && !isHoldingBox) {
          clearTimeout(holdTimer);
          holdTimer = null;
        }

        targetYaw -= dx * 0.008;
        targetPitch = Math.max(-0.45, Math.min(0.85, targetPitch + dy * 0.006));
        lastPointerPos = { x: e.clientX, y: e.clientY };
        return;
      }

      // Subtle hover parallax + star raycast cursor highlight
      raycaster.setFromCamera(pointerNDC, camera);
      const starHits = raycaster.intersectObjects(interactiveStarMeshes, false);
      if (starHits.length > 0) {
        const hitMesh = starHits[0].object as THREE.Mesh;
        const node = hitMesh.userData.starNode as CelestialStarNode | undefined;
        if (node && !caughtIdsRef.current.has(node.id)) {
          renderer.domElement.style.cursor = 'pointer';
          setHoverSafe(node.wishTag);
          return;
        }
      }

      renderer.domElement.style.cursor = 'grab';
      setHoverSafe(null);
    };

    const onPointerUp = () => {
      isDragging = false;
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = null;
      }
      if (isHoldingBox) {
        isHoldingBox = false;
        callbacksRef.current.onBoxHoldEnd?.();
      }
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation loop
    let animId = 0;
    const clock = new THREE.Clock();
    let unlockAnimProgress = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      const prog = progressRef.current / 100;
      const holding = isHoldingRef.current;
      const unlocked = isUnlockedRef.current;

      // Smooth orbit + gentle auto-drift when idle
      if (!isDragging && !holding) {
        targetYaw += dt * (unlocked ? 0.22 : 0.14);
      }
      orbitYaw += (targetYaw - orbitYaw) * 0.08;
      orbitPitch += (targetPitch - orbitPitch) * 0.08;

      const camDist = unlocked ? 7.6 : 7.0 - prog * 0.85;
      camera.position.x = Math.sin(orbitYaw) * Math.cos(orbitPitch) * camDist;
      camera.position.y = Math.sin(orbitPitch) * camDist + 0.35;
      camera.position.z = Math.cos(orbitYaw) * Math.cos(orbitPitch) * camDist;
      camera.lookAt(0, unlocked ? 0.55 : 0.1, 0);

      // Slow ambient cosmos rotation
      starField.rotation.y += dt * 0.015;
      starField.rotation.x = Math.sin(elapsed * 0.1) * 0.04;

      // Gyroscopic rings accelerate smoothly with charge
      const ringSpeedMul = unlocked ? 1.3 : 1 + prog * 7.5 + (holding ? 1.5 : 0);
      ringMeshes.forEach((ring, idx) => {
        ring.rotation.x += dt * (0.25 + idx * 0.12) * ringSpeedMul;
        ring.rotation.y += dt * (0.38 - idx * 0.1) * ringSpeedMul;
        const ringScale = unlocked ? 1.18 : 1 + prog * 0.15;
        ring.scale.setScalar(THREE.MathUtils.lerp(ring.scale.x, ringScale, 0.08));
      });

      // Charging energy & vibration on Gift Vault
      if (!unlocked) {
        vaultRoot.position.y = -0.2 + Math.sin(elapsed * 1.8) * 0.08;
        const shakeAmp = holding ? 0.015 + prog * 0.035 : 0;
        boxBodyGroup.position.x = (Math.random() - 0.5) * shakeAmp;
        boxBodyGroup.position.z = (Math.random() - 0.5) * shakeAmp;

        lidGroup.position.y = 0.72 + prog * 0.24 + (Math.random() - 0.5) * shakeAmp;
        lidGroup.rotation.z = Math.sin(elapsed * 22) * prog * 0.045;

        seamRing.scale.setScalar(1 + prog * 0.06);
        auraLight.intensity = 2.4 + prog * 5.0;
        velvetMat.emissiveIntensity = 0.45 + prog * 1.1;
      } else {
        // Unlocked celebratory state: lid lifts and glides back; core ascends and shines
        unlockAnimProgress = Math.min(1, unlockAnimProgress + dt * 1.15);
        const eased = 1 - Math.pow(1 - unlockAnimProgress, 3);

        boxBodyGroup.position.set(0, -eased * 0.25, 0);
        lidGroup.position.y = THREE.MathUtils.lerp(0.95, 2.55, eased) + Math.sin(elapsed * 1.5) * 0.06;
        lidGroup.position.z = THREE.MathUtils.lerp(0, -1.65, eased);
        lidGroup.rotation.x = THREE.MathUtils.lerp(0, -0.58, eased);
        lidGroup.rotation.y += dt * 0.4;

        wishCoreGroup.position.y = THREE.MathUtils.lerp(0.15, 1.18, eased) + Math.sin(elapsed * 2.2) * 0.1;
        crystalMesh.rotation.y += dt * 1.25;
        crystalMesh.rotation.x = Math.sin(elapsed * 0.9) * 0.2;
        coreWireframe.rotation.y -= dt * 0.9;
        coreWireframe.rotation.z += dt * 0.5;
        const pulseScale = 1.25 + Math.sin(elapsed * 3) * 0.08;
        wishCoreGroup.scale.setScalar(THREE.MathUtils.lerp(wishCoreGroup.scale.x, pulseScale, 0.08));

        auraLight.intensity = 5.5 + Math.sin(elapsed * 4) * 1.2;
      }

      // Orbiting Constellation Wish Stars
      constellationGroup.rotation.y += dt * (holding ? 0.45 : 0.14);
      starAnchors.forEach((anchor, i) => {
        const isCaught = caughtIdsRef.current.has(anchor.node.id);
        if (isCaught) {
          // Shrink smoothly once caught
          anchor.mesh.scale.lerp(new THREE.Vector3(0.01, 0.01, 0.01), 0.12);
          anchor.mesh.visible = anchor.mesh.scale.x > 0.05;
        } else {
          anchor.mesh.visible = true;
          anchor.mesh.position.y = anchor.basePos.y + Math.sin(elapsed * 1.8 + i) * 0.22;
          anchor.mesh.rotation.y += dt * 1.4;
          anchor.mesh.rotation.x += dt * 0.8;
          const s = 1 + Math.sin(elapsed * 3.5 + i) * 0.15;
          anchor.mesh.scale.setScalar(s);
        }
      });

      // Update 3D Burst Particle Pool
      for (let i = burstPool.length - 1; i >= 0; i--) {
        const p = burstPool[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          burstPool.splice(i, 1);
          continue;
        }
        p.vy -= 2.4 * dt; // 3D gravity
        p.vx *= 0.985;
        p.vz *= 0.985;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
      }

      for (let i = 0; i < maxBurstParticles; i++) {
        const p = burstPool[i];
        if (p) {
          burstPositions[i * 3] = p.x;
          burstPositions[i * 3 + 1] = p.y;
          burstPositions[i * 3 + 2] = p.z;
          const fade = 1 - p.life / p.maxLife;
          burstColors[i * 3] = p.r * fade;
          burstColors[i * 3 + 1] = p.g * fade;
          burstColors[i * 3 + 2] = p.b * fade;
        } else {
          burstPositions[i * 3] = 0;
          burstPositions[i * 3 + 1] = -9999;
          burstPositions[i * 3 + 2] = 0;
        }
      }
      burstGeo.attributes.position.needsUpdate = true;
      burstGeo.attributes.color.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      if (holdTimer) clearTimeout(holdTimer);
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('resize', handleResize);

      // Dispose geometries & materials
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) {
          (obj as THREE.Mesh).geometry.dispose();
        }
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) {
          mat.forEach((m) => m.dispose());
        } else if (mat) {
          mat.dispose();
        }
      });
      glowTexture.dispose();
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, [constellationNodes, palette?.primaryHex, palette?.secondaryHex, palette?.accentHex]);

  if (webglError) {
    return (
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(168,85,247,0.25),rgba(0,0,0,0.98))] pointer-events-none" />
    );
  }

  return (
    <div ref={containerRef} className="absolute inset-0 w-full h-full touch-none">
      {hoveredStarTag && !isUnlocked && (
        <div className="pointer-events-none absolute bottom-28 left-1/2 -translate-x-1/2 z-20 px-3.5 py-1 rounded-full bg-zinc-950/85 border border-amber-400/50 text-amber-200 text-[11px] font-mono tracking-wider uppercase shadow-lg backdrop-blur-md">
          Tap Wish Star: {hoveredStarTag} (+20% Charge)
        </div>
      )}
    </div>
  );
};
