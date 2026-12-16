import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';

interface IntegrationsFlow3DProps {
  isHighlighted?: boolean;
}

function createRoundedShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  const rad = Math.min(r, w / 2, h / 2);
  s.moveTo(x + rad, y);
  s.lineTo(x + w - rad, y);
  s.quadraticCurveTo(x + w, y, x + w, y + rad);
  s.lineTo(x + w, y + h - rad);
  s.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  s.lineTo(x + rad, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - rad);
  s.lineTo(x, y + rad);
  s.quadraticCurveTo(x, y, x + rad, y);
  return s;
}

function createChatBubbleShape(): THREE.Shape {
  const s = new THREE.Shape();
  const w = 0.86;
  const h = 0.62;
  const r = 0.22;
  const x = -w / 2;
  const y = -h / 2;

  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + 0.14);
  // Subtle rounded speech tail at bottom-left
  s.quadraticCurveTo(x - 0.12, y - 0.04, x - 0.14, y - 0.07);
  s.quadraticCurveTo(x + 0.04, y - 0.02, x + r, y);
  return s;
}

function createSoftShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 8, 128, 128, 122);
  grad.addColorStop(0, 'rgba(9, 30, 66, 0.22)');
  grad.addColorStop(0.5, 'rgba(9, 30, 66, 0.08)');
  grad.addColorStop(1, 'rgba(9, 30, 66, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCalendarFaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Clean porcelain white background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 512, 512);

  // Royal-blue calendar header band
  const headerGrad = ctx.createLinearGradient(0, 0, 512, 130);
  headerGrad.addColorStop(0, '#1668E3');
  headerGrad.addColorStop(1, '#0F52BA');
  ctx.fillStyle = headerGrad;
  ctx.fillRect(0, 0, 512, 124);

  // Calendar binder rings
  ctx.fillStyle = '#FFFFFF';
  [145, 367].forEach((rx) => {
    ctx.beginPath();
    ctx.roundRect(rx - 14, 34, 28, 48, 14);
    ctx.fill();
  });

  // Minimalist 4x3 date grid cells
  const cols = 4;
  const rows = 3;
  const startX = 56;
  const startY = 166;
  const cellW = 84;
  const cellH = 74;
  const gap = 22;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = startX + c * (cellW + gap);
      const cy = startY + r * (cellH + gap);
      const isHighlighted = r === 1 && c === 2;

      if (isHighlighted) {
        ctx.fillStyle = 'rgba(22, 104, 227, 0.14)';
        ctx.strokeStyle = '#1668E3';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(cx, cy, cellW, cellH, 16);
        ctx.fill();
        ctx.stroke();

        // Subtle orange booking dot inside active slot
        ctx.fillStyle = '#E0631E';
        ctx.beginPath();
        ctx.arc(cx + cellW / 2, cy + cellH / 2, 12, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#F2ECE1';
        ctx.beginPath();
        ctx.roundRect(cx, cy, cellW, cellH, 16);
        ctx.fill();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCheckmarkBadgeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);

  // Outer soft glow
  const glow = ctx.createRadialGradient(128, 128, 40, 128, 128, 124);
  glow.addColorStop(0, 'rgba(22, 163, 74, 0.5)');
  glow.addColorStop(1, 'rgba(22, 163, 74, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 256, 256);

  // Crisp circle badge
  const circleGrad = ctx.createLinearGradient(44, 44, 212, 212);
  circleGrad.addColorStop(0, '#22C55E');
  circleGrad.addColorStop(1, '#16A34A');
  ctx.fillStyle = circleGrad;
  ctx.beginPath();
  ctx.arc(128, 128, 84, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = 6;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();

  // Crisp checkmark stroke
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(88, 130);
  ctx.lineTo(116, 158);
  ctx.lineTo(170, 102);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const IntegrationsFlow3D: React.FC<IntegrationsFlow3DProps> = ({
  isHighlighted = false,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const highlightRef = useRef(isHighlighted);

  useEffect(() => {
    highlightRef.current = isHighlighted;
  }, [isHighlighted]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 260);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xfaf7f2);
    scene.fog = new THREE.Fog(0xfaf7f2, 11, 23);

    // Isometric / Macro telephoto angle
    const camera = new THREE.PerspectiveCamera(22, width / height, 0.1, 45);
    camera.position.set(0.15, 3.85, 8.2);
    camera.lookAt(0, 0.25, 0);

    // Mandatory studio environment map
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3-Point Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xf6f9ff, 0xede3d2, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffaf3, 1.5);
    keyLight.position.set(3.5, 6.2, 4.4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 16;
    const d = 4.2;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd9e8ff, 1.35);
    rimLight.position.set(-4.5, 3.0, -3.5);
    scene.add(rimLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight(0xffffff, 2.0, 5.5, 2.5);
      softbox.position.set(0, 4.2, 3.2);
      softbox.lookAt(0, 0.3, 0);
      scene.add(softbox);
    }

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    // Warm cream studio floor (#FAF7F2) receiving soft shadows
    const floorGeo = new THREE.PlaneGeometry(24, 16);
    geometries.push(floorGeo);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xfaf7f2,
      roughness: 0.92,
      metalness: 0.0,
    });
    materials.push(floorMat);
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -0.58;
    floorMesh.receiveShadow = !isSoftwareGl;
    scene.add(floorMesh);

    // Subtle frosted studio track beam connecting Left -> Core -> Right
    const trackGeo = new THREE.CylinderGeometry(0.022, 0.022, 4.8, 16);
    trackGeo.rotateZ(Math.PI / 2);
    geometries.push(trackGeo);
    const trackMat = new THREE.MeshPhysicalMaterial({
      color: 0xdce6f7,
      roughness: 0.25,
      metalness: 0.1,
      transparent: true,
      opacity: 0.55,
    });
    materials.push(trackMat);
    const trackMesh = new THREE.Mesh(trackGeo, trackMat);
    trackMesh.position.set(0, 0.35, 0);
    scene.add(trackMesh);

    // Soft contact shadows under left/center/right stages
    const shadowTex = createSoftShadowTexture();
    textures.push(shadowTex);
    const contactGeo = new THREE.PlaneGeometry(1.45, 1.05);
    geometries.push(contactGeo);

    const coreShadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    });
    const chatShadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.5,
    });
    const calShadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    });
    materials.push(coreShadowMat, chatShadowMat, calShadowMat);

    const coreShadow = new THREE.Mesh(contactGeo, coreShadowMat);
    coreShadow.rotation.x = -Math.PI / 2;
    coreShadow.position.set(0, -0.56, 0);
    scene.add(coreShadow);

    const chatShadow = new THREE.Mesh(contactGeo, chatShadowMat);
    chatShadow.rotation.x = -Math.PI / 2;
    chatShadow.position.set(-2.1, -0.56, 0);
    scene.add(chatShadow);

    const calShadow = new THREE.Mesh(contactGeo, calShadowMat);
    calShadow.rotation.x = -Math.PI / 2;
    calShadow.position.set(2.1, -0.56, 0);
    scene.add(calShadow);

    // 1. Glowing Green Chat Bubble (Left -> Center)
    const chatGroup = new THREE.Group();
    scene.add(chatGroup);

    const bubbleShape = createChatBubbleShape();
    const bubbleGeo = new THREE.ExtrudeGeometry(bubbleShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.045,
      bevelSegments: 6,
      curveSegments: 20,
    });
    bubbleGeo.center();
    geometries.push(bubbleGeo);

    const greenBubbleMat = new THREE.MeshPhysicalMaterial({
      color: 0x22c55e,
      emissive: new THREE.Color(0x16a34a),
      emissiveIntensity: 0.55,
      roughness: 0.18,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 0.96,
    });
    materials.push(greenBubbleMat);
    const bubbleMesh = new THREE.Mesh(bubbleGeo, greenBubbleMat);
    bubbleMesh.castShadow = !isSoftwareGl;
    chatGroup.add(bubbleMesh);

    // 3 crisp message indicator dots on the green bubble
    const dotGeo = new THREE.SphereGeometry(0.048, 16, 16);
    geometries.push(dotGeo);
    const dotMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.95,
    });
    materials.push(dotMat);
    [-0.17, 0, 0.17].forEach((dx) => {
      const dot = new THREE.Mesh(dotGeo, dotMat);
      dot.position.set(dx, 0.02, 0.125);
      chatGroup.add(dot);
    });

    // 2. Sleek Metallic-and-Glass AI Core Sphere (Center)
    const coreGroup = new THREE.Group();
    coreGroup.position.set(0, 0.36, 0);
    scene.add(coreGroup);

    // Inner glowing energy core
    const innerCoreGeo = new THREE.SphereGeometry(0.32, 32, 32);
    geometries.push(innerCoreGeo);
    const innerCoreMat = new THREE.MeshStandardMaterial({
      color: 0x1668e3,
      emissive: new THREE.Color(0x1668e3),
      emissiveIntensity: 1.35,
      roughness: 0.25,
      metalness: 0.2,
    });
    materials.push(innerCoreMat);
    const innerCoreMesh = new THREE.Mesh(innerCoreGeo, innerCoreMat);
    coreGroup.add(innerCoreMesh);

    // Brushed metallic titanium gyro rings
    const gyroGeo1 = new THREE.TorusGeometry(0.56, 0.026, 16, 72);
    const gyroGeo2 = new THREE.TorusGeometry(0.64, 0.02, 16, 72);
    geometries.push(gyroGeo1, gyroGeo2);
    const metallicMat = new THREE.MeshPhysicalMaterial({
      color: 0xdbe2ee,
      metalness: 0.94,
      roughness: 0.16,
      anisotropy: 0.8,
      clearcoat: 0.6,
      envMapIntensity: 1.45,
    });
    materials.push(metallicMat);

    const gyro1 = new THREE.Mesh(gyroGeo1, metallicMat);
    gyro1.rotation.x = Math.PI / 3;
    gyro1.castShadow = !isSoftwareGl;
    coreGroup.add(gyro1);

    const gyro2 = new THREE.Mesh(gyroGeo2, metallicMat);
    gyro2.rotation.y = Math.PI / 3;
    gyro2.rotation.x = -Math.PI / 5;
    gyro2.castShadow = !isSoftwareGl;
    coreGroup.add(gyro2);

    // Outer optical glass sphere shell
    const outerGlassGeo = new THREE.SphereGeometry(0.49, 40, 40);
    geometries.push(outerGlassGeo);
    const outerGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4f8ff,
      roughness: 0.07,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      ior: 1.52,
      thickness: 0.85,
      transmission: isSoftwareGl ? 0 : 0.78,
      transparent: true,
      opacity: isSoftwareGl ? 0.38 : 0.9,
      depthWrite: false,
      envMapIntensity: 1.5,
    });
    materials.push(outerGlassMat);
    const outerGlassMesh = new THREE.Mesh(outerGlassGeo, outerGlassMat);
    outerGlassMesh.renderOrder = 3;
    coreGroup.add(outerGlassMesh);

    // 3. Vibrant Blue (#1668E3) & Orange (#E0631E) Acoustic Light Rings
    const rippleRingGeo = new THREE.TorusGeometry(0.6, 0.018, 14, 72);
    geometries.push(rippleRingGeo);
    const rippleConfigs = [
      { color: 0x1668e3, offset: 0.0, tiltX: Math.PI / 2, tiltY: 0 },
      { color: 0xe0631e, offset: 0.14, tiltX: Math.PI / 2, tiltY: 0.18 },
      { color: 0x1668e3, offset: 0.28, tiltX: Math.PI / 2.2, tiltY: -0.16 },
      { color: 0xe0631e, offset: 0.42, tiltX: Math.PI / 2, tiltY: 0 },
    ];
    const ripples = rippleConfigs.map((cfg) => {
      const mat = new THREE.MeshBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      materials.push(mat);
      const mesh = new THREE.Mesh(rippleRingGeo, mat);
      mesh.position.copy(coreGroup.position);
      mesh.rotation.set(cfg.tiltX, cfg.tiltY, 0);
      mesh.renderOrder = 4;
      scene.add(mesh);
      return { mesh, mat, ...cfg };
    });

    // 4. Crisp Floating Calendar Card with Glowing Checkmark (Center -> Right)
    const calendarGroup = new THREE.Group();
    scene.add(calendarGroup);

    const cardW = 1.05;
    const cardH = 1.05;
    const cardShape = createRoundedShape(cardW, cardH, 0.16);
    const cardGeo = new THREE.ExtrudeGeometry(cardShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.022,
      bevelSegments: 4,
      curveSegments: 16,
    });
    cardGeo.center();
    geometries.push(cardGeo);

    const cardBodyMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.18,
      metalness: 0.04,
      clearcoat: 0.9,
      transparent: true,
      opacity: 1,
    });
    materials.push(cardBodyMat);
    const cardBodyMesh = new THREE.Mesh(cardGeo, cardBodyMat);
    cardBodyMesh.castShadow = !isSoftwareGl;
    calendarGroup.add(cardBodyMesh);

    // Calendar face texture plane
    const calFaceTex = createCalendarFaceTexture();
    calFaceTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    textures.push(calFaceTex);
    const faceShape = createRoundedShape(cardW - 0.04, cardH - 0.04, 0.14);
    const faceGeo = new THREE.ShapeGeometry(faceShape, 16);
    const fPos = faceGeo.attributes.position;
    const fUv = new Float32Array(fPos.count * 2);
    for (let i = 0; i < fPos.count; i++) {
      fUv[i * 2] = (fPos.getX(i) + (cardW - 0.04) / 2) / (cardW - 0.04);
      fUv[i * 2 + 1] = (fPos.getY(i) + (cardH - 0.04) / 2) / (cardH - 0.04);
    }
    faceGeo.setAttribute('uv', new THREE.BufferAttribute(fUv, 2));
    geometries.push(faceGeo);

    const calFaceMat = new THREE.MeshStandardMaterial({
      map: calFaceTex,
      roughness: 0.25,
      metalness: 0.02,
      transparent: true,
      opacity: 1,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    materials.push(calFaceMat);
    const calFaceMesh = new THREE.Mesh(faceGeo, calFaceMat);
    calFaceMesh.position.z = 0.068;
    calendarGroup.add(calFaceMesh);

    // Glowing checkmark badge floating at top-right corner of Calendar card
    const checkTex = createCheckmarkBadgeTexture();
    checkTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    textures.push(checkTex);
    const checkGeo = new THREE.PlaneGeometry(0.46, 0.46);
    geometries.push(checkGeo);
    const checkMat = new THREE.MeshBasicMaterial({
      map: checkTex,
      transparent: true,
      opacity: 1,
      depthWrite: false,
    });
    materials.push(checkMat);
    const checkMesh = new THREE.Mesh(checkGeo, checkMat);
    checkMesh.position.set(0.46, 0.44, 0.14);
    checkMesh.renderOrder = 6;
    calendarGroup.add(checkMesh);

    // Slight isometric tilt on the calendar card
    calendarGroup.rotation.set(
      THREE.MathUtils.degToRad(-8),
      THREE.MathUtils.degToRad(-12),
      THREE.MathUtils.degToRad(2)
    );

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let speedMultiplier = 1.0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    let phaseTime = 0;

    function tick() {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.05);
      const targetSpeed = highlightRef.current ? 1.45 : 1.0;
      speedMultiplier = THREE.MathUtils.damp(speedMultiplier, targetSpeed, 4.0, delta);
      phaseTime += delta * speedMultiplier;

      // 5.2s seamless transformation loop:
      // 0.00 -> 0.42: Green chat bubble glides into AI core sphere
      // 0.36 -> 0.78: Acoustic light rings ripple outward from AI core
      // 0.44 -> 0.92: Calendar card emerges, floats right, glows checkmark
      // 0.92 -> 1.00: Smooth crossfade reset
      const cycle = (phaseTime / 5.2) % 1;

      // --- Phase 1: Glowing Green Chat Bubble Glide ---
      const glideT = THREE.MathUtils.clamp(cycle / 0.44, 0, 1);
      const easeGlide = glideT * glideT * (3 - 2 * glideT);
      const chatX = THREE.MathUtils.lerp(-2.35, 0.0, easeGlide);
      const chatY = 0.38 + Math.sin(easeGlide * Math.PI) * 0.22;
      const chatIn = THREE.MathUtils.smoothstep(cycle, 0.0, 0.1);
      const chatOut = 1 - THREE.MathUtils.smoothstep(cycle, 0.34, 0.44);
      const chatAlpha = chatIn * chatOut;

      chatGroup.position.set(chatX, chatY, 0.05);
      chatGroup.rotation.y = THREE.MathUtils.degToRad(14) - easeGlide * 0.3;
      chatGroup.rotation.z = Math.sin(phaseTime * 2.5) * 0.04;
      const chatScale = 0.75 + chatAlpha * 0.28 - THREE.MathUtils.smoothstep(cycle, 0.34, 0.44) * 0.45;
      chatGroup.scale.setScalar(Math.max(0.01, chatScale));
      greenBubbleMat.opacity = chatAlpha * 0.96;
      dotMat.opacity = chatAlpha * 0.95;

      chatShadow.position.x = chatX;
      chatShadowMat.opacity = chatAlpha * 0.5;

      // --- Core Sphere & Gyroscopic Energy Pulse ---
      const impactPulse = Math.exp(-Math.pow((cycle - 0.42) * 11, 2));
      const coreScale = 1 + impactPulse * 0.14 + Math.sin(phaseTime * 2.4) * 0.02;
      coreGroup.scale.setScalar(coreScale);
      coreGroup.position.y = 0.36 + Math.sin(phaseTime * 1.8) * 0.035;
      gyro1.rotation.z = phaseTime * 0.75;
      gyro1.rotation.y = phaseTime * 0.45;
      gyro2.rotation.z = -phaseTime * 0.6;
      gyro2.rotation.x = -Math.PI / 5 + Math.sin(phaseTime * 0.8) * 0.18;

      innerCoreMat.emissive.setHex(impactPulse > 0.35 ? 0xe0631e : 0x1668e3);
      innerCoreMat.emissiveIntensity = 1.2 + impactPulse * 1.4;

      // --- Phase 2: Blue & Orange Acoustic Light Rings Ripple Outward ---
      ripples.forEach((r) => {
        const localCycle = (cycle - 0.36 - r.offset * 0.35 + 1) % 1;
        const active = localCycle >= 0 && localCycle <= 0.52;
        if (active) {
          const p = localCycle / 0.52;
          const expand = 0.75 + p * 2.5;
          r.mesh.scale.setScalar(expand);
          r.mesh.position.y = coreGroup.position.y - p * 0.35;
          r.mat.opacity = Math.sin(p * Math.PI) * 0.78;
        } else {
          r.mat.opacity = 0;
        }
      });

      // --- Phase 3: Floating Calendar Card with Glowing Checkmark ---
      const calMoveT = THREE.MathUtils.clamp((cycle - 0.38) / 0.34, 0, 1);
      const easeCal = 1 - Math.pow(1 - calMoveT, 3);
      const calX = THREE.MathUtils.lerp(0.0, 2.2, easeCal);
      const calY = 0.36 + Math.sin(phaseTime * 2.1) * 0.045 + (1 - easeCal) * -0.08;
      const calIn = THREE.MathUtils.smoothstep(cycle, 0.38, 0.52);
      const calOut = 1 - THREE.MathUtils.smoothstep(cycle, 0.88, 0.99);
      const calAlpha = calIn * calOut;

      calendarGroup.position.set(calX, calY, 0.08);
      const calScale = 0.45 + easeCal * 0.55;
      calendarGroup.scale.setScalar(calScale * (0.9 + calAlpha * 0.1));
      cardBodyMat.opacity = calAlpha;
      calFaceMat.opacity = calAlpha;

      // Checkmark pop-in right after calendar card lands
      const checkPop = THREE.MathUtils.smoothstep(cycle, 0.54, 0.66);
      checkMat.opacity = checkPop * calOut;
      const checkBounce = 0.65 + checkPop * 0.4 + Math.sin(phaseTime * 4) * 0.03;
      checkMesh.scale.setScalar(checkBounce);

      calShadow.position.x = calX;
      calShadowMat.opacity = calAlpha * 0.56;

      // Subtle isometric camera breath
      camera.position.x = 0.15 + Math.sin(phaseTime * 0.55) * 0.14;
      camera.position.y = 3.85 + Math.cos(phaseTime * 0.45) * 0.08;
      camera.lookAt(0, 0.25, 0);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 300);
        const h = Math.max(entry.contentRect.height, 240);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      }
    });
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="w-full h-[270px] sm:h-[310px] lg:h-[330px] select-none"
      aria-label="Isometric 3D animation showing a glowing green chat bubble gliding into the AOTMS AI core sphere, rippling blue and orange acoustic rings, and transforming into a calendar card with a glowing checkmark"
    />
  );
};
