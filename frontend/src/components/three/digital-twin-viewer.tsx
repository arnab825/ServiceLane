'use client';

import * as React from 'react';
import Image from 'next/image';
import { useTheme } from 'next-themes';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  DIGITAL_TWIN_ZONES,
  type DigitalTwinZoneId,
} from '@/components/three/digital-twin-zones';
import { cn } from '@/lib/utils';

export interface DigitalTwinViewerState {
  showWireframe: boolean;
  showCallouts: boolean;
  showScanWave: boolean;
  exploded: boolean;
  spinWheels: boolean;
  autoRotate: boolean;
}

export interface DigitalTwinViewerProps {
  activeZone: DigitalTwinZoneId;
  state: DigitalTwinViewerState;
  variant?: 'showcase' | 'full';
  className?: string;
  onLoaded?: () => void;
  resetSignal?: number;
}

const EXPLODE_OFFSETS: Record<string, [number, number, number]> = {
  Body: [0, 0.58, 0],
  Exterior_Carbon_Aero: [0, -0.18, 0.35],
  Exterior_Grille_And_Trim: [0, 0.14, 0.56],
  Exterior_Lighting_Assembly: [0, 0.34, 0.42],
  Exterior_Mirrors: [0.35, 0.65, 0],
  Mechanical_Brake_Calipers: [0.16, 0.04, 0],
  Mechanical_Chassis_And_Suspension: [0, -0.22, 0],
  Wheel_FL: [0.38, 0, 0],
  Wheel_FR: [-0.38, 0, 0],
  Wheel_RL: [0.38, 0, 0],
  Wheel_RR: [-0.38, 0, 0],
  DT_Xray_Window_Frame: [0, 0.72, 0],
  DT_Wireframe_FrontFascia: [0, 0.38, 0.62],
  DT_Outline_Roofline: [0, 0.72, 0],
  DT_Outline_HoodCrease: [0, 0.64, 0.12],
  DT_Outline_Shoulder: [0.18, 0.58, 0],
};

function isWireframeOverlay(name: string): boolean {
  return (
    name.startsWith('DT_Wireframe_') ||
    name.startsWith('DT_Outline_') ||
    name === 'DT_Xray_Window_Frame'
  );
}

function isCalloutNode(name: string): boolean {
  return name.startsWith('DT_Callout_');
}

function isWheelNode(name: string): boolean {
  return (
    name === 'Wheel_FL' ||
    name === 'Wheel_FR' ||
    name === 'Wheel_RL' ||
    name === 'Wheel_RR'
  );
}

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    );
  } catch {
    return false;
  }
}

interface StudioThemeRefs {
  scene: THREE.Scene;
  floorMat: THREE.MeshStandardMaterial;
  outerRingMat: THREE.MeshBasicMaterial;
  innerRingMat: THREE.MeshBasicMaterial;
  grid: THREE.GridHelper;
  hemiLight: THREE.HemisphereLight;
  keyLight: THREE.DirectionalLight;
  rimLight: THREE.DirectionalLight;
  fillLight: THREE.PointLight;
  scanMat: THREE.MeshBasicMaterial;
  scanCurtainMat: THREE.MeshBasicMaterial;
  renderer: THREE.WebGLRenderer;
  emissiveMaterials: {
    mat: THREE.MeshStandardMaterial;
    baseIntensity: number;
    baseColor: THREE.Color;
    baseEmissive: THREE.Color;
    nodeName: string;
  }[];
}

function applyStudioThemeToRefs(refs: StudioThemeRefs | null, dark: boolean) {
  if (!refs) return;

  const bgHex = dark ? '#090d14' : '#edf1f7';
  refs.scene.background = new THREE.Color(bgHex);
  refs.scene.fog = new THREE.Fog(bgHex, dark ? 10 : 12, dark ? 24 : 28);
  refs.renderer.toneMappingExposure = dark ? 1.1 : 1.02;
  refs.scene.environmentIntensity = dark ? 0.72 : 0.95;

  refs.hemiLight.color.set(dark ? '#cfe3ff' : '#ffffff');
  refs.hemiLight.groundColor.set(dark ? '#161b24' : '#cbd5e1');
  refs.hemiLight.intensity = dark ? 0.85 : 1.25;

  refs.keyLight.color.set(dark ? '#f8fbff' : '#ffffff');
  refs.keyLight.intensity = dark ? 2.4 : 2.55;

  refs.rimLight.color.set(dark ? '#7fdcff' : '#60a5fa');
  refs.rimLight.intensity = dark ? 1.35 : 0.85;

  refs.fillLight.color.set(dark ? '#38bdf8' : '#3b82f6');
  refs.fillLight.intensity = dark ? 3.2 : 1.6;

  refs.floorMat.color.set(dark ? '#171d27' : '#e2e8f0');
  refs.floorMat.roughness = dark ? 0.52 : 0.72;
  refs.floorMat.metalness = dark ? 0.25 : 0.05;
  refs.floorMat.opacity = dark ? 0.86 : 0.92;
  refs.floorMat.needsUpdate = true;

  refs.outerRingMat.color.set(dark ? '#38bdf8' : '#1d5eff');
  refs.outerRingMat.opacity = dark ? 0.28 : 0.24;

  refs.innerRingMat.color.set(dark ? '#93c5fd' : '#3b82f6');
  refs.innerRingMat.opacity = dark ? 0.14 : 0.14;

  const gridMats = Array.isArray(refs.grid.material)
    ? refs.grid.material
    : [refs.grid.material];
  gridMats.forEach((m, idx) => {
    if (m instanceof THREE.LineBasicMaterial) {
      m.color.set(
        dark
          ? idx === 0
            ? '#263448'
            : '#151e2b'
          : idx === 0
            ? '#cbd5e1'
            : '#dce3ec',
      );
      m.opacity = dark ? 0.35 : 0.6;
      m.transparent = true;
    }
  });

  refs.scanMat.color.set(dark ? '#38e8ff' : '#1d5eff');
  refs.scanMat.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending;
  refs.scanMat.needsUpdate = true;

  refs.scanCurtainMat.color.set(dark ? '#22d3ee' : '#3b82f6');
  refs.scanCurtainMat.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending;
  refs.scanCurtainMat.needsUpdate = true;

  refs.emissiveMaterials.forEach(({ mat, baseColor, baseEmissive, nodeName }) => {
    if (dark) {
      mat.color.copy(baseColor);
      mat.emissive.copy(baseEmissive);
    } else {
      const isLabel = nodeName.includes('Label') || mat.name === 'DT_Annotation_Text';
      if (isLabel) {
        mat.color.set('#0f172a');
        mat.emissive.set('#1e293b');
      } else {
        mat.color.set('#0284c7');
        mat.emissive.set('#1d5eff');
      }
    }
    mat.needsUpdate = true;
  });
}

export function DigitalTwinViewer({
  activeZone,
  state,
  variant = 'showcase',
  className,
  onLoaded,
  resetSignal = 0,
}: DigitalTwinViewerProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const isDarkRef = React.useRef(isDark);
  const themeRefs = React.useRef<StudioThemeRefs | null>(null);
  const [loadProgress, setLoadProgress] = React.useState(0);
  const [isLoaded, setIsLoaded] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(() => {
    if (typeof document === 'undefined') return null;
    return detectWebGL()
      ? null
      : 'WebGL is unavailable in this browser. Showing the Blender studio render.';
  });

  const stateRef = React.useRef(state);
  const activeZoneRef = React.useRef(activeZone);
  const flyRef = React.useRef<{
    active: boolean;
    targetPos: THREE.Vector3;
    targetLook: THREE.Vector3;
  }>({
    active: false,
    targetPos: new THREE.Vector3(4.4, 2.05, 4.9),
    targetLook: new THREE.Vector3(0.05, 0.72, 0.15),
  });
  const onLoadedRef = React.useRef(onLoaded);

  React.useEffect(() => {
    isDarkRef.current = isDark;
    applyStudioThemeToRefs(themeRefs.current, isDark);
  }, [isDark]);

  React.useEffect(() => {
    stateRef.current = state;
  }, [state]);

  React.useEffect(() => {
    onLoadedRef.current = onLoaded;
  }, [onLoaded]);

  React.useEffect(() => {
    activeZoneRef.current = activeZone;
    const zone =
      DIGITAL_TWIN_ZONES.find((z) => z.id === activeZone) ?? DIGITAL_TWIN_ZONES[0]!;
    flyRef.current = {
      active: true,
      targetPos: new THREE.Vector3(...zone.cameraOffset),
      targetLook: new THREE.Vector3(...zone.targetOffset),
    };
  }, [activeZone, resetSignal]);

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (!detectWebGL()) {
      return;
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let disposed = false;
    let frameId = 0;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 240);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#090d14');
    scene.fog = new THREE.Fog('#090d14', 10, 24);

    // Subtle studio reflection environment so metallic paint & glass pop
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.72;

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    const initialZone =
      DIGITAL_TWIN_ZONES.find((z) => z.id === activeZoneRef.current) ?? DIGITAL_TWIN_ZONES[0]!;
    camera.position.set(...initialZone.cameraOffset);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.1;
    controls.maxDistance = 10.5;
    controls.minPolarAngle = 0.18;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.target.set(...initialZone.targetOffset);
    controls.autoRotate = !prefersReducedMotion && stateRef.current.autoRotate;
    controls.autoRotateSpeed = 0.55;

    const cancelFly = () => {
      flyRef.current.active = false;
    };
    controls.addEventListener('start', cancelFly);

    // Lighting rig matching the Blender studio render
    const hemiLight = new THREE.HemisphereLight('#cfe3ff', '#161b24', 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#f8fbff', 2.4);
    keyLight.position.set(5.5, 7.5, 5.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -4.5;
    keyLight.shadow.camera.right = 4.5;
    keyLight.shadow.camera.top = 4.5;
    keyLight.shadow.camera.bottom = -4.5;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#7fdcff', 1.35);
    rimLight.position.set(-5.0, 3.8, -5.5);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight('#38bdf8', 3.2, 12, 1.5);
    fillLight.position.set(2.4, 1.5, 3.2);
    scene.add(fillLight);

    // Dark reflective studio floor
    const floorGeo = new THREE.CircleGeometry(18, 72);
    const floorMat = new THREE.MeshStandardMaterial({
      color: '#171d27',
      roughness: 0.52,
      metalness: 0.25,
      transparent: true,
      opacity: 0.86,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.006;
    floor.receiveShadow = true;
    scene.add(floor);

    // Subtle concentric turntable rings
    const outerRingGeo = new THREE.RingGeometry(2.85, 2.885, 96);
    const outerRingMat = new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = 0.002;
    scene.add(outerRing);

    const innerRingGeo = new THREE.RingGeometry(1.92, 1.94, 72);
    const innerRingMat = new THREE.MeshBasicMaterial({
      color: '#93c5fd',
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.y = 0.001;
    scene.add(innerRing);

    // Subtle studio grid
    const grid = new THREE.GridHelper(14, 28, '#263448', '#151e2b');
    grid.position.y = -0.001;
    const gridMats = Array.isArray(grid.material) ? grid.material : [grid.material];
    gridMats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.35;
    });
    scene.add(grid);

    // Animated cyan laser scan frame sweeping front-to-back along Z
    const scanGroup = new THREE.Group();
    const scanRingGeo = new THREE.BoxGeometry(2.42, 0.012, 0.04);
    const scanMat = new THREE.MeshBasicMaterial({
      color: '#38e8ff',
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const scanFloorBar = new THREE.Mesh(scanRingGeo, scanMat);
    scanFloorBar.position.y = 0.018;
    scanGroup.add(scanFloorBar);

    const scanCurtainGeo = new THREE.PlaneGeometry(2.46, 1.65);
    const scanCurtainMat = new THREE.MeshBasicMaterial({
      color: '#22d3ee',
      transparent: true,
      opacity: 0.075,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const scanCurtain = new THREE.Mesh(scanCurtainGeo, scanCurtainMat);
    scanCurtain.position.y = 0.84;
    scanGroup.add(scanCurtain);
    scene.add(scanGroup);

    // Track loaded model nodes for live animations
    let modelRoot: THREE.Object3D | null = null;
    const wireframeNodes: THREE.Object3D[] = [];
    const calloutNodes: THREE.Object3D[] = [];
    const wheelNodes: THREE.Object3D[] = [];
    const namedNodes = new Map<string, THREE.Object3D>();
    const basePositions = new Map<string, THREE.Vector3>();
    const emissiveMaterials: {
      mat: THREE.MeshStandardMaterial;
      baseIntensity: number;
      baseColor: THREE.Color;
      baseEmissive: THREE.Color;
      nodeName: string;
    }[] = [];

    themeRefs.current = {
      scene,
      floorMat,
      outerRingMat,
      innerRingMat,
      grid,
      hemiLight,
      keyLight,
      rimLight,
      fillLight,
      scanMat,
      scanCurtainMat,
      renderer,
      emissiveMaterials,
    };
    applyStudioThemeToRefs(themeRefs.current, isDarkRef.current);

    const loader = new GLTFLoader();
    loader.load(
      '/models/vehicle-digital-twin.glb',
      (gltf) => {
        if (disposed) return;

        const root = gltf.scene;
        modelRoot = root;

        root.traverse((obj) => {
          if (obj.name) {
            namedNodes.set(obj.name, obj);
            basePositions.set(obj.name, obj.position.clone());

            if (isWireframeOverlay(obj.name)) {
              wireframeNodes.push(obj);
            }
            if (isCalloutNode(obj.name)) {
              calloutNodes.push(obj);
            }
            if (isWheelNode(obj.name)) {
              wheelNodes.push(obj);
            }
          }

          if ((obj as THREE.Mesh).isMesh) {
            const mesh = obj as THREE.Mesh;
            const nodeName = mesh.name || mesh.parent?.name || '';
            const isOverlay = isWireframeOverlay(nodeName) || isCalloutNode(nodeName);
            mesh.castShadow = !isOverlay;
            mesh.receiveShadow = !isOverlay;

            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            mats.forEach((m) => {
              if (m instanceof THREE.MeshStandardMaterial) {
                if (
                  m.name.startsWith('DT_') ||
                  isOverlay
                ) {
                  const cloned = m.clone();
                  emissiveMaterials.push({
                    mat: cloned,
                    baseIntensity: Math.max(cloned.emissiveIntensity || 1, 1.0),
                    baseColor: cloned.color.clone(),
                    baseEmissive: cloned.emissive.clone(),
                    nodeName,
                  });
                  mesh.material = cloned;
                }
              }
            });
          }
        });

        scene.add(root);
        applyStudioThemeToRefs(themeRefs.current, isDarkRef.current);
        setLoadProgress(100);
        setIsLoaded(true);
        onLoadedRef.current?.();
      },
      (event) => {
        if (disposed) return;
        if (event.total > 0) {
          setLoadProgress(Math.min(99, Math.round((event.loaded / event.total) * 100)));
        }
      },
      () => {
        if (disposed) return;
        setErrorMessage('Could not load the 3D model. Showing the Blender studio render.');
      },
    );

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 1);
        const h = Math.max(entry.contentRect.height, 1);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    const timer = new THREE.Timer();
    timer.connect(document);
    const targetVec = new THREE.Vector3();

    const animate = (timestamp?: number) => {
      if (disposed) return;
      frameId = window.requestAnimationFrame(animate);

      timer.update(timestamp);
      const delta = Math.min(timer.getDelta(), 0.05);
      const elapsed = timer.getElapsed();
      const curState = stateRef.current;

      // Smooth fly-to camera transitions
      if (flyRef.current.active) {
        const lerpAlpha = 1 - Math.exp(-5.2 * delta);
        camera.position.lerp(flyRef.current.targetPos, lerpAlpha);
        controls.target.lerp(flyRef.current.targetLook, lerpAlpha);
        if (
          camera.position.distanceTo(flyRef.current.targetPos) < 0.025 &&
          controls.target.distanceTo(flyRef.current.targetLook) < 0.025
        ) {
          flyRef.current.active = false;
        }
      }

      controls.autoRotate =
        !prefersReducedMotion && curState.autoRotate && !flyRef.current.active;
      controls.update();

      if (modelRoot) {
        // Layer visibility toggles
        wireframeNodes.forEach((n) => {
          n.visible = curState.showWireframe;
        });
        calloutNodes.forEach((n) => {
          n.visible = curState.showCallouts;
        });

        // Subtle wheel rotation for live rolling showcase
        if (curState.spinWheels && !prefersReducedMotion) {
          wheelNodes.forEach((w) => {
            w.rotation.x += delta * 2.6;
          });
        }

        // Smooth exploded-view interpolation on named Blender assemblies
        Object.entries(EXPLODE_OFFSETS).forEach(([nodeName, offset]) => {
          const node = namedNodes.get(nodeName);
          const base = basePositions.get(nodeName);
          if (!node || !base) return;

          targetVec.set(
            base.x + (curState.exploded ? offset[0] : 0),
            base.y + (curState.exploded ? offset[1] : 0),
            base.z + (curState.exploded ? offset[2] : 0),
          );
          node.position.lerp(targetVec, 1 - Math.exp(-6.0 * delta));
        });

        // Subtle pulsing emissive highlight on digital twin meshes
        const activeZoneData = DIGITAL_TWIN_ZONES.find(
          (z) => z.id === activeZoneRef.current,
        );
        const pulse = prefersReducedMotion ? 1 : 0.78 + Math.sin(elapsed * 2.6) * 0.28;

        emissiveMaterials.forEach(({ mat, baseIntensity, nodeName }) => {
          const isHighlighted =
            activeZoneData &&
            activeZoneData.highlightNodes.length > 0 &&
            activeZoneData.highlightNodes.some((h) => nodeName.startsWith(h) || h === nodeName);
          const boost = isHighlighted ? 1.55 : 0.92;
          mat.emissiveIntensity = baseIntensity * pulse * boost;
        });
      }

      // Sweeping holographic scan wave along vehicle Z axis
      const scanActive = curState.showScanWave && !prefersReducedMotion;
      scanGroup.visible = scanActive;
      if (scanActive) {
        const cycle = (elapsed * 0.34) % 1;
        const z = -2.65 + Math.sin(cycle * Math.PI) * 5.2;
        scanGroup.position.z = z;
        const edgeFade = Math.sin(cycle * Math.PI);
        const darkMode = isDarkRef.current;
        scanMat.opacity = darkMode ? 0.22 + edgeFade * 0.52 : 0.16 + edgeFade * 0.38;
        scanCurtainMat.opacity = darkMode ? 0.02 + edgeFade * 0.065 : 0.015 + edgeFade * 0.045;
      }

      // Subtle turntable ring rotation
      if (!prefersReducedMotion) {
        outerRing.rotation.z = elapsed * 0.08;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      disposed = true;
      themeRefs.current = null;
      window.cancelAnimationFrame(frameId);
      timer.dispose();
      resizeObserver.disconnect();
      controls.removeEventListener('start', cancelFly);
      controls.dispose();
      envTarget.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => m?.dispose());
        }
      });
    };
  }, []);

  return (
    <div
      className={cn(
        'relative overflow-hidden bg-[#edf1f7] dark:bg-[#090d14] select-none',
        variant === 'full' ? 'h-[500px] sm:h-[580px] lg:h-[660px]' : 'h-[380px] sm:h-[440px] lg:h-[480px]',
        className,
      )}
    >
      {/* Live WebGL container */}
      <div
        ref={containerRef}
        className="h-full w-full cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D Vehicle Digital Twin Viewer"
      />

      {/* Blender render poster shown until GLB completes streaming (or on fallback) */}
      {(!isLoaded || errorMessage) && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#090d14]">
          <Image
            src="/images/vehicle-digital-twin-render.png"
            alt="Vehicle Digital Twin Blender render"
            fill
            sizes="(max-width: 1024px) 100vw, 80vw"
            className="object-cover opacity-85"
            priority={variant === 'full'}
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#090d14]/90 via-[#090d14]/35 to-[#090d14]/50"
            aria-hidden="true"
          />

          <div className="relative z-20 flex flex-col items-center px-6 text-center">
            {errorMessage ? (
              <p className="max-w-md rounded-xl border border-white/15 bg-[#0b111b]/85 px-4 py-2.5 text-xs text-slate-200 backdrop-blur-md">
                {errorMessage}
              </p>
            ) : (
              <>
                <div className="flex items-center gap-2 rounded-full border border-cyan-400/30 bg-[#0b111b]/80 px-3.5 py-1.5 text-[11px] font-mono uppercase tracking-[0.14em] text-cyan-300 backdrop-blur-md">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-400" />
                  Loading 3D Digital Twin
                </div>
                <div className="mt-3 h-1 w-48 overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-150"
                    style={{ width: `${Math.max(loadProgress, 8)}%` }}
                  />
                </div>
                <p className="mt-2 font-mono text-[11px] text-slate-300">
                  {loadProgress}% · Streaming GLB mesh
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {/* Subtle corner vignette for studio polish */}
      <div
        className="pointer-events-none absolute inset-0 shadow-[inset_0_0_64px_rgba(15,23,42,0.08)] dark:shadow-[inset_0_0_80px_rgba(0,0,0,0.55)]"
        aria-hidden="true"
      />
    </div>
  );
}
