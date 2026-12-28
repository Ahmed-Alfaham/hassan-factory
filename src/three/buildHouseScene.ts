import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { GlassOptionItem, ProfileColorItem } from '../types';
import {
  createAbstractArtTexture,
  createArchitecturalEnvTexture,
  createBasaltPaverPBR,
  createBrushedAluminumPBR,
  createContactAOTexture,
  createGlassWaveNormalTexture,
  createGrassPBR,
  createPoolMosaicTexture,
  createSandTexturedAluminumPBR,
  createSconceWashTexture,
  createStuccoPBR,
  createTimberPBR,
  createTravertineCladdingPBR,
  createWaterRippleBumpTexture,
} from './textures';

export type CameraPresetId =
  | 'overview'
  | 'ground'
  | 'upper'
  | 'living'
  | 'doors'
  | 'sliding'
  | 'skylight';

export interface CameraPresetConfig {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export const CAMERA_PRESETS: CameraPresetConfig[] = [
  {
    id: 'overview',
    label: 'نظرة عامة',
    position: [15.4, 9.2, 17.6],
    target: [0, 3.1, 0.2],
  },
  {
    id: 'ground',
    label: 'الطابق الأرضي',
    position: [9.8, 2.65, 13.6],
    target: [-0.2, 1.85, 1.4],
  },
  {
    id: 'upper',
    label: 'الطابق الأول',
    position: [10.4, 6.0, 12.8],
    target: [0.1, 5.1, 0.8],
  },
  {
    id: 'living',
    label: 'الصالة',
    position: [-2.4, 2.35, 9.6],
    target: [-2.1, 1.85, 2.0],
  },
  {
    id: 'doors',
    label: 'الأبواب',
    position: [3.62, 1.98, 7.4],
    target: [3.41, 1.85, 3.55],
  },
  {
    id: 'sliding',
    label: 'الشبابيك السلايد',
    position: [-5.6, 5.05, 10.0],
    target: [-1.1, 4.95, 2.5],
  },
  {
    id: 'skylight',
    label: 'السكاي لايت',
    position: [3.6, 12.2, 6.2],
    target: [-0.35, 7.25, -0.35],
  },
];

// Reusable math helpers outside render loop
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _sunPos = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function glassParamsFromOption(option: GlassOptionItem) {
  const lowerName = option.name.toLowerCase();
  const id = option.id.toLowerCase();

  if (id.includes('reflective') || lowerName.includes('عاكس')) {
    return {
      color: 0x1e394d,
      opacity: 0.62,
      roughness: 0.03,
      metalness: 0.22,
      reflectivity: 1.0,
      clearcoat: 1.0,
      envMapIntensity: 2.0,
      fresnelStrength: 0.86,
    };
  }
  if (id.includes('bronze') || lowerName.includes('برونز')) {
    return {
      color: 0x4c3624,
      opacity: 0.56,
      roughness: 0.035,
      metalness: 0.16,
      reflectivity: 1.0,
      clearcoat: 1.0,
      envMapIntensity: 1.85,
      fresnelStrength: 0.82,
    };
  }
  if (id.includes('frosted') || lowerName.includes('مثلج')) {
    return {
      color: 0xc8d4dd,
      opacity: 0.86,
      roughness: 0.52,
      metalness: 0.05,
      reflectivity: 0.55,
      clearcoat: 0.4,
      envMapIntensity: 0.9,
      fresnelStrength: 0.28,
    };
  }
  if (id.includes('double') || lowerName.includes('دبل')) {
    return {
      color: 0x294458,
      opacity: 0.5,
      roughness: 0.03,
      metalness: 0.16,
      reflectivity: 1.0,
      clearcoat: 1.0,
      envMapIntensity: 1.9,
      fresnelStrength: 0.84,
    };
  }
  // Smoked clear architectural tempered glass matching real exterior photography
  return {
    color: 0x222c34,
    opacity: 0.42,
    roughness: 0.03,
    metalness: 0.15,
    reflectivity: 1.0,
    clearcoat: 1.0,
    envMapIntensity: 1.88,
    fresnelStrength: 0.85,
  };
}

function profilePropsFromColor(color: ProfileColorItem) {
  const lower = color.name.toLowerCase();
  const id = color.id.toLowerCase();
  const hex = color.hex.toLowerCase();

  // Rough Sand-Textured Matte Powder-Coated Aluminum (zero clearcoat gloss, roughness 0.85!)
  if (id.includes('champagne') || lower.includes('شمبان') || lower.includes('شامبان') || hex === '#a39886') {
    return {
      metalness: 0.35,
      roughness: 0.85,
      clearcoat: 0.0,
      clearcoatRoughness: 1.0,
      envMapIntensity: 0.48,
    };
  }
  if (id.includes('sumaqi') || lower.includes('سماق') || hex === '#482637') {
    return {
      metalness: 0.24,
      roughness: 0.85,
      clearcoat: 0.0,
      clearcoatRoughness: 1.0,
      envMapIntensity: 0.38,
    };
  }
  if (id.includes('slate') || lower.includes('فيلي') || lower.includes('رصاصي') || hex === '#4a5159') {
    return {
      metalness: 0.28,
      roughness: 0.85,
      clearcoat: 0.0,
      clearcoatRoughness: 1.0,
      envMapIntensity: 0.42,
    };
  }
  if (id.includes('charcoal') || lower.includes('فحمي') || hex === '#181a1d') {
    return {
      metalness: 0.22,
      roughness: 0.85,
      clearcoat: 0.0,
      clearcoatRoughness: 1.0,
      envMapIntensity: 0.36,
    };
  }

  // Fallback for any custom owner-added color (stays matte sand-textured!)
  return {
    metalness: 0.26,
    roughness: 0.85,
    clearcoat: 0.0,
    clearcoatRoughness: 1.0,
    envMapIntensity: 0.42,
  };
}

export interface DoorHotspotPosition {
  x: number;
  y: number;
  visible: boolean;
}

export interface HouseSceneCallbacks {
  onDoorStateChange?: (isOpen: boolean) => void;
  onWindowsStateChange?: (isOpen: boolean) => void;
  onFanStateChange?: (isOn: boolean) => void;
  onDoorHotspotMove?: (pos: DoorHotspotPosition) => void;
}

export interface HouseSceneController {
  setProfileColor: (color: ProfileColorItem) => void;
  setGlassOption: (glass: GlassOptionItem) => void;
  setCameraPreset: (presetId: CameraPresetId) => void;
  setWindowsOpen: (isOpen: boolean) => void;
  setDoorOpen: (isOpen: boolean) => void;
  setExhaustFanOn: (isOn: boolean) => void;
  dispose: () => void;
}

export function buildHouseScene(
  container: HTMLElement,
  initialColor: ProfileColorItem,
  initialGlass: GlassOptionItem,
  callbacks?: HouseSceneCallbacks
): HouseSceneController {
  const isSoftwareGl = detectSoftwareWebGL();
  const isCompactDevice = window.innerWidth <= 1024;
  const getTargetPixelRatio = () => {
    if (isSoftwareGl || window.innerWidth <= 1024) return 1.0;
    return Math.min(window.devicePixelRatio, 1.5);
  };
  const width = Math.max(container.clientWidth, 1);
  const height = Math.max(container.clientHeight, 1);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  // Balanced photographic exposure for rich sunlight contrast & crisp shadow depth
  renderer.toneMappingExposure = 0.94;
  renderer.setPixelRatio(getTargetPixelRatio());
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = isCompactDevice ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();

  // ---------------------------------------------------------------------------
  // 1. REALISTIC ATMOSPHERIC SKY SHADER & RICH PMREM REFLECTION ENVIRONMENT
  // ---------------------------------------------------------------------------
  const sky = new Sky();
  sky.scale.setScalar(180);
  const skyUniforms = sky.material.uniforms;
  skyUniforms['turbidity'].value = 5.2;
  skyUniforms['rayleigh'].value = 1.85;
  skyUniforms['mieCoefficient'].value = 0.004;
  skyUniforms['mieDirectionalG'].value = 0.84;

  // Crisp warm late-afternoon golden-angle sun raking across travertine stone & aluminum frames
  const elevationDeg = 27;
  const azimuthDeg = 42;
  const phi = THREE.MathUtils.degToRad(90 - elevationDeg);
  const theta = THREE.MathUtils.degToRad(azimuthDeg);
  _sunPos.setFromSphericalCoords(1, phi, theta);
  skyUniforms['sunPosition'].value.copy(_sunPos);
  scene.add(sky);

  // Subtle horizon atmospheric fog matching the warm pale sky haze
  scene.fog = new THREE.Fog('#CBD7E2', 34, 98);

  // Rich procedural equirectangular environment map with sky, sunlit clouds, warm sun halo,
  // neighboring architectural villas, olive tree silhouettes & courtyard pool bounce
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();
  const rawEnvTex = createArchitecturalEnvTexture(renderer, azimuthDeg, elevationDeg);
  const envRT = pmremGenerator.fromEquirectangular(rawEnvTex);
  scene.environment = envRT.texture;
  rawEnvTex.dispose();
  pmremGenerator.dispose();

  const camera = new THREE.PerspectiveCamera(39, width / height, 0.15, 220);
  camera.position.set(...CAMERA_PRESETS[0].position);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(...CAMERA_PRESETS[0].target);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.minDistance = 4.2;
  controls.maxDistance = 40;
  controls.maxPolarAngle = Math.PI / 2 - 0.03;
  controls.minPolarAngle = 0.14;
  controls.update();

  // ---------------------------------------------------------------------------
  // 2. SUNLIGHT, HEMISPHERE FILL & WARM ARCHITECTURAL SPOTLIGHTS
  // ---------------------------------------------------------------------------
  const hemiLight = new THREE.HemisphereLight('#84B9E8', '#5E4E3D', 0.54);
  hemiLight.position.set(0, 30, 0);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight('#FFD9A8', 2.75);
  sunLight.position.set(_sunPos.x * 34, _sunPos.y * 34, _sunPos.z * 34);
  sunLight.castShadow = !isSoftwareGl;
  if (sunLight.castShadow) {
    const shadowSize = isCompactDevice ? 1024 : 2048;
    sunLight.shadow.mapSize.set(shadowSize, shadowSize);
    sunLight.shadow.camera.near = 6;
    sunLight.shadow.camera.far = 68;
    sunLight.shadow.camera.left = -13;
    sunLight.shadow.camera.right = 13;
    sunLight.shadow.camera.top = 11.5;
    sunLight.shadow.camera.bottom = -9.5;
    sunLight.shadow.bias = -0.0004;
    sunLight.shadow.normalBias = 0.028;
    sunLight.shadow.radius = isCompactDevice ? 1.5 : 2.6;
  }
  scene.add(sunLight);

  // Cool sky rim light from opposite side for crisp architectural edge definition
  const rimLight = new THREE.DirectionalLight('#7EB0DE', 0.42);
  rimLight.position.set(-18, 12, -14);
  scene.add(rimLight);

  // Warm recessed interior lighting visible through sliding glass doors & entrance door
  const livingInteriorGlow = new THREE.PointLight('#FFC378', isCompactDevice ? 3.8 : 3.4, 15, 1.45);
  livingInteriorGlow.position.set(-2.0, 2.85, 0.25);
  scene.add(livingInteriorGlow);

  const foyerInteriorGlow = new THREE.PointLight('#FFBF70', isCompactDevice ? 5.8 : 4.6, 13, 1.4);
  foyerInteriorGlow.position.set(3.45, 2.58, -0.35);
  scene.add(foyerInteriorGlow);

  // Secondary interior fill lights run on desktop only to keep fragment shaders fast on tablets/phones
  if (!isCompactDevice) {
    const foyerWallWashGlow = new THREE.PointLight('#FFD199', 2.8, 9, 1.5);
    foyerWallWashGlow.position.set(3.45, 2.15, -2.5);
    scene.add(foyerWallWashGlow);

    const bedroomInteriorGlow = new THREE.PointLight('#FFCC8A', 2.2, 11, 1.55);
    bedroomInteriorGlow.position.set(-1.3, 6.2, -0.4);
    scene.add(bedroomInteriorGlow);
  }

  // ---------------------------------------------------------------------------
  // 3. PROCEDURAL PBR TEXTURES & MATERIALS (NORMAL + ROUGHNESS + FRESNEL GLASS)
  // ---------------------------------------------------------------------------
  const stuccoPBR = createStuccoPBR(renderer, 3.2, 1.8);
  const claddingPBR = createTravertineCladdingPBR(renderer, 1.6, 1.8);
  const basaltPBR = createBasaltPaverPBR(renderer, 5.5, 4.2);
  const deckTimberPBR = createTimberPBR(renderer, 3.6, 2.2, false);
  const soffitTimberPBR = createTimberPBR(renderer, 4.5, 1.8, true);
  const aluminumPBR = createBrushedAluminumPBR(renderer, 1.4, 3.2);
  const sandAluminumPBR = createSandTexturedAluminumPBR(renderer, 3.6, 3.6);
  const grassPBR = createGrassPBR(renderer);
  const poolMosaicTex = createPoolMosaicTexture(renderer);
  const waterBumpTex = createWaterRippleBumpTexture(renderer);
  const glassWaveNormalTex = createGlassWaveNormalTexture(renderer);
  const sconceWashTex = createSconceWashTexture(renderer);
  const contactAOTex = createContactAOTexture(renderer);
  const warmArtTex = createAbstractArtTexture(renderer, true);
  const coolArtTex = createAbstractArtTexture(renderer, false);

  const stuccoMat = new THREE.MeshStandardMaterial({
    map: stuccoPBR.map,
    normalMap: stuccoPBR.normalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: stuccoPBR.roughnessMap,
    roughness: 0.92,
    metalness: 0.02,
    envMapIntensity: 0.45,
  });

  const claddingMat = new THREE.MeshStandardMaterial({
    map: claddingPBR.map,
    normalMap: claddingPBR.normalMap,
    normalScale: new THREE.Vector2(1.25, 1.25),
    roughnessMap: claddingPBR.roughnessMap,
    roughness: 0.9,
    metalness: 0.03,
    envMapIntensity: 0.42,
  });

  const basaltMat = new THREE.MeshStandardMaterial({
    map: basaltPBR.map,
    normalMap: basaltPBR.normalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: basaltPBR.roughnessMap,
    roughness: 0.82,
    metalness: 0.08,
    envMapIntensity: 0.62,
  });

  const thresholdGraniteMat = new THREE.MeshStandardMaterial({
    color: '#2B2F34',
    normalMap: basaltPBR.normalMap,
    normalScale: new THREE.Vector2(0.35, 0.35),
    roughness: 0.48,
    metalness: 0.14,
    envMapIntensity: 0.78,
  });

  const copingStoneMat = new THREE.MeshStandardMaterial({
    color: '#C7B8A1',
    normalMap: stuccoPBR.normalMap,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughness: 0.84,
    metalness: 0.02,
    envMapIntensity: 0.46,
  });

  const deckWoodMat = new THREE.MeshStandardMaterial({
    map: deckTimberPBR.map,
    normalMap: deckTimberPBR.normalMap,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughnessMap: deckTimberPBR.roughnessMap,
    roughness: 0.7,
    metalness: 0.04,
    envMapIntensity: 0.55,
  });

  const soffitWoodMat = new THREE.MeshStandardMaterial({
    map: soffitTimberPBR.map,
    normalMap: soffitTimberPBR.normalMap,
    normalScale: new THREE.Vector2(0.68, 0.68),
    roughnessMap: soffitTimberPBR.roughnessMap,
    roughness: 0.66,
    metalness: 0.05,
    envMapIntensity: 0.5,
  });

  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: '#24282E',
    normalMap: aluminumPBR.normalMap,
    normalScale: new THREE.Vector2(0.28, 0.28),
    roughness: 0.32,
    metalness: 0.82,
    envMapIntensity: 1.15,
  });

  const gasketRubberMat = new THREE.MeshStandardMaterial({
    color: '#121518',
    roughness: 0.88,
    metalness: 0.04,
    envMapIntensity: 0.2,
  });

  const steelHandleMat = new THREE.MeshPhysicalMaterial({
    color: '#E2E7ED',
    normalMap: aluminumPBR.normalMap,
    normalScale: new THREE.Vector2(0.18, 0.18),
    metalness: 0.96,
    roughness: 0.16,
    clearcoat: 0.5,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.65,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: '#C8A36A',
    metalness: 0.92,
    roughness: 0.26,
    envMapIntensity: 1.35,
  });

  const grassMat = new THREE.MeshStandardMaterial({
    map: grassPBR.map,
    normalMap: grassPBR.normalMap,
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughnessMap: grassPBR.roughnessMap,
    roughness: 0.98,
    metalness: 0,
    envMapIntensity: 0.35,
  });

  const barkMat = new THREE.MeshStandardMaterial({
    color: '#523F2D',
    normalMap: soffitTimberPBR.normalMap,
    normalScale: new THREE.Vector2(0.9, 0.9),
    roughness: 0.94,
    metalness: 0,
  });

  const oliveLeafMat = new THREE.MeshStandardMaterial({
    color: '#4F6543',
    roughness: 0.82,
    metalness: 0.02,
    envMapIntensity: 0.45,
  });

  const oliveLeafLightMat = new THREE.MeshStandardMaterial({
    color: '#667B55',
    roughness: 0.78,
    metalness: 0.02,
    envMapIntensity: 0.45,
  });

  const ledGlowMat = new THREE.MeshStandardMaterial({
    color: '#FFF4DC',
    emissive: new THREE.Color('#FFBE6B'),
    emissiveIntensity: 2.6,
    roughness: 0.22,
    metalness: 0,
  });

  const sconceWashMat = new THREE.MeshBasicMaterial({
    map: sconceWashTex,
    transparent: true,
    opacity: 0.62,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const contactAOMat = new THREE.MeshBasicMaterial({
    map: contactAOTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  const poolTileMat = new THREE.MeshStandardMaterial({
    map: poolMosaicTex,
    roughness: 0.28,
    metalness: 0.05,
  });

  const waterMat = new THREE.MeshPhysicalMaterial({
    color: '#3489AD',
    bumpMap: waterBumpTex,
    bumpScale: 0.045,
    roughness: 0.05,
    metalness: 0.2,
    transparent: true,
    opacity: 0.76,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.65,
    depthWrite: false,
  });

  // Dynamic Coarse Rough Sand-Textured Matte Aluminum Profile Material (links Door, Sliders, Skylight & Railings!)
  const initProfProps = profilePropsFromColor(initialColor);
  const profileMat = new THREE.MeshPhysicalMaterial({
    color: initialColor.hex,
    map: sandAluminumPBR.map,
    normalMap: sandAluminumPBR.normalMap,
    normalScale: new THREE.Vector2(0.88, 0.88),
    roughnessMap: sandAluminumPBR.roughnessMap,
    metalness: initProfProps.metalness,
    roughness: initProfProps.roughness,
    clearcoat: 0.0,
    clearcoatRoughness: 1.0,
    flatShading: false,
    envMapIntensity: initProfProps.envMapIntensity,
  });

  // Dynamic Fresnel Architectural Glass Material (shows BOTH rich sky/cloud/villa reflections AND clear interior!)
  const initGlass = glassParamsFromOption(initialGlass);
  const glassFresnelUniform = { value: initGlass.fresnelStrength };
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: initGlass.color,
    normalMap: glassWaveNormalTex,
    normalScale: new THREE.Vector2(0.022, 0.022),
    ior: 1.52,
    transparent: true,
    opacity: initGlass.opacity,
    roughness: initGlass.roughness,
    metalness: initGlass.metalness,
    reflectivity: initGlass.reflectivity,
    clearcoat: initGlass.clearcoat,
    clearcoatRoughness: 0.025,
    envMapIntensity: initGlass.envMapIntensity,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  glassMat.customProgramCacheKey = () => 'arch-fresnel-glass-v1';
  glassMat.onBeforeCompile = (shader) => {
    shader.uniforms.uFresnelStrength = glassFresnelUniform;
    shader.fragmentShader =
      `uniform float uFresnelStrength;\n` + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      float archNdotV = clamp( abs( dot( normalize( normal ), normalize( vViewPosition ) ) ), 0.0, 1.0 );
      float archFresnel = pow( 1.0 - archNdotV, 2.8 );
      // Boost glass reflection & opacity smoothly at grazing angles while keeping dead-on transparency clear
      diffuseColor.a = clamp( diffuseColor.a + archFresnel * ( 1.0 - diffuseColor.a ) * uFresnelStrength, 0.0, 0.96 );
      outgoingLight *= ( 1.0 + archFresnel * 0.28 * uFresnelStrength );
      #include <opaque_fragment>
      `
    );
  };

  const handrailGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0xaed0e6,
    normalMap: glassWaveNormalTex,
    normalScale: new THREE.Vector2(0.012, 0.012),
    ior: 1.52,
    transparent: true,
    opacity: 0.34,
    roughness: 0.03,
    metalness: 0.28,
    clearcoat: 1.0,
    envMapIntensity: 1.55,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const frostedBathroomGlassMat = new THREE.MeshPhysicalMaterial({
    color: '#DDE8EE',
    normalMap: glassWaveNormalTex,
    normalScale: new THREE.Vector2(0.08, 0.08),
    roughness: 0.44,
    metalness: 0.04,
    ior: 1.52,
    reflectivity: 0.72,
    clearcoat: 0.35,
    clearcoatRoughness: 0.28,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    envMapIntensity: 0.92,
  });

  const bathroomTileMat = new THREE.MeshStandardMaterial({
    color: '#E8EDF0',
    roughness: 0.42,
    metalness: 0.04,
    envMapIntensity: 0.45,
  });

  const fanHousingMat = new THREE.MeshStandardMaterial({
    color: '#1D2126',
    roughness: 0.42,
    metalness: 0.28,
    envMapIntensity: 0.65,
  });

  const fanBladeMat = new THREE.MeshStandardMaterial({
    color: '#2B3139',
    roughness: 0.34,
    metalness: 0.38,
    envMapIntensity: 0.85,
  });

  const fanDuctMat = new THREE.MeshStandardMaterial({
    color: '#111418',
    roughness: 0.85,
    metalness: 0.1,
    envMapIntensity: 0.2,
  });

  const disposables: Array<{ dispose: () => void }> = [
    stuccoPBR,
    claddingPBR,
    basaltPBR,
    deckTimberPBR,
    soffitTimberPBR,
    aluminumPBR,
    sandAluminumPBR,
    grassPBR,
    poolMosaicTex,
    waterBumpTex,
    glassWaveNormalTex,
    sconceWashTex,
    contactAOTex,
    warmArtTex,
    coolArtTex,
    envRT,
    sky.geometry,
    sky.material,
    stuccoMat,
    claddingMat,
    basaltMat,
    thresholdGraniteMat,
    copingStoneMat,
    deckWoodMat,
    soffitWoodMat,
    darkMetalMat,
    gasketRubberMat,
    steelHandleMat,
    brassMat,
    grassMat,
    barkMat,
    oliveLeafMat,
    oliveLeafLightMat,
    ledGlowMat,
    sconceWashMat,
    contactAOMat,
    poolTileMat,
    waterMat,
    profileMat,
    glassMat,
    handrailGlassMat,
    frostedBathroomGlassMat,
    bathroomTileMat,
    fanHousingMat,
    fanBladeMat,
    fanDuctMat,
  ];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };

  const createBox = (
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    cast = true,
    receive = true
  ) => {
    const mesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    return mesh;
  };

  // Helper to mount a recessed glowing LED downlight + subtle warm light pool
  const addRecessedSpot = (x: number, y: number, z: number, withLight = false, intensity = 2.0) => {
    const housing = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 16)),
      darkMetalMat
    );
    housing.position.set(x, y, z);
    scene.add(housing);

    const lens = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 0.042, 16)),
      ledGlowMat
    );
    lens.position.set(x, y - 0.008, z);
    scene.add(lens);

    if (withLight && !isCompactDevice) {
      const spot = new THREE.SpotLight('#FFD291', intensity, 9, Math.PI / 2.6, 0.65, 1.4);
      spot.position.set(x, y - 0.06, z);
      spot.target.position.set(x, 0.2, z);
      scene.add(spot);
      scene.add(spot.target);
    }
  };

  // ---------------------------------------------------------------------------
  // 4. SITE GROUNDS, BASALT TERRACE, RECESSED MOSAIC POOL & BOUNDARY WALL
  // ---------------------------------------------------------------------------
  // Lush landscaped lawn extending softly toward horizon
  const lawn = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(180, 180)), grassMat);
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.y = -0.02;
  lawn.receiveShadow = true;
  scene.add(lawn);

  // Dark basalt stone main courtyard terrace (dramatic contrast against cream walls!)
  scene.add(createBox(18.6, 0.28, 14.2, basaltMat, 0.35, 0.12, 1.3, false, true));
  // Perimeter subtle garden curb
  scene.add(createBox(18.8, 0.1, 0.22, copingStoneMat, 0.35, 0.28, 8.38, true, true));
  // Raised plinth step under the villa
  scene.add(createBox(14.0, 0.26, 8.95, darkMetalMat, 0, 0.33, 0, true, true));

  // Recessed Swimming Pool with real mosaic floor & inner walls + bright travertine coping
  const poolX = -2.6;
  const poolZ = 6.0;
  const poolOuterW = 6.1;
  const poolOuterD = 3.2;
  // Coping border beams (hollow center!)
  scene.add(createBox(poolOuterW, 0.18, 0.42, copingStoneMat, poolX, 0.31, poolZ - poolOuterD / 2 + 0.21, true, true));
  scene.add(createBox(poolOuterW, 0.18, 0.42, copingStoneMat, poolX, 0.31, poolZ + poolOuterD / 2 - 0.21, true, true));
  scene.add(createBox(0.42, 0.18, poolOuterD - 0.84, copingStoneMat, poolX - poolOuterW / 2 + 0.21, 0.31, poolZ, true, true));
  scene.add(createBox(0.42, 0.18, poolOuterD - 0.84, copingStoneMat, poolX + poolOuterW / 2 - 0.21, 0.31, poolZ, true, true));
  // Mosaic basin floor sitting flush above basalt recess
  scene.add(createBox(5.3, 0.04, 2.4, poolTileMat, poolX, 0.27, poolZ, false, true));
  // Pool entry stone steps at shallow side
  scene.add(createBox(0.5, 0.06, 2.36, poolTileMat, poolX + 2.38, 0.3, poolZ, false, true));
  // Sparkling rippled water surface
  const poolWater = createBox(5.28, 0.05, 2.38, waterMat, poolX, 0.365, poolZ, false, false);
  poolWater.renderOrder = 2;
  scene.add(poolWater);

  // Subtle architectural garden stepping slabs leading to main entrance
  for (let i = 0; i < 4; i++) {
    scene.add(createBox(1.85, 0.08, 0.68, copingStoneMat, 3.4, 0.29, 4.75 + i * 0.98, true, true));
  }

  // Low modern architectural perimeter wall behind villa (frames shot beautifully)
  scene.add(createBox(24, 1.35, 0.35, stuccoMat, 0.2, 0.66, -7.2, true, true));
  scene.add(createBox(24.2, 0.1, 0.44, darkMetalMat, 0.2, 1.36, -7.2, true, true));

  // ---------------------------------------------------------------------------
  // 5. TWO-STORY MODERN VILLA WITH TRAVERTINE CLADDING & TIMBER SOFFITS
  // ---------------------------------------------------------------------------
  const villa = new THREE.Group();
  scene.add(villa);

  // Ground Floor Interior Oak Flooring
  villa.add(createBox(12.6, 0.08, 7.6, deckWoodMat, 0, 0.49, 0, false, true));

  // Ground Floor Structural Walls (warm stucco + stacked travertine stone feature piers!)
  villa.add(createBox(12.8, 3.3, 0.42, stuccoMat, 0, 2.12, -3.72)); // Back wall
  villa.add(createBox(0.48, 3.3, 7.9, claddingMat, -6.22, 2.12, 0)); // Left stone-clad feature wall!
  villa.add(createBox(0.48, 3.3, 7.9, stuccoMat, 6.22, 2.12, 0)); // Right wall
  // Interior room divider wall
  villa.add(createBox(0.24, 3.15, 3.9, stuccoMat, 1.8, 2.05, -1.75));
  // Front architectural stone-clad structural piers framing the sleek narrower entrance opening
  villa.add(createBox(1.22, 3.3, 0.62, claddingMat, -5.85, 2.12, 3.72));
  villa.add(createBox(1.3, 3.3, 0.62, claddingMat, 1.84, 2.12, 3.72));
  villa.add(createBox(2.13, 3.3, 0.62, claddingMat, 5.395, 2.12, 3.72));
  // Top deep header lintel over entrance
  villa.add(createBox(3.15, 0.5, 0.62, stuccoMat, 3.35, 3.52, 3.72));

  // Living Room Interior Furnishing (visible richly through clear/bronze/double glazing)
  const sofaMat = new THREE.MeshStandardMaterial({ color: '#B7AEA1', roughness: 0.92, metalness: 0 });
  const accentCushionMat = new THREE.MeshStandardMaterial({ color: '#28526E', roughness: 0.85, metalness: 0 });
  const rugMat = new THREE.MeshStandardMaterial({ color: '#8E9498', roughness: 0.96, metalness: 0 });
  const walnutMat = new THREE.MeshStandardMaterial({ color: '#523620', roughness: 0.44, metalness: 0.05 });
  const curtainMat = new THREE.MeshStandardMaterial({ color: '#DAD3C7', roughness: 0.95, metalness: 0 });
  const foyerWallMat = new THREE.MeshStandardMaterial({
    color: '#938779',
    normalMap: stuccoPBR.normalMap,
    normalScale: new THREE.Vector2(0.32, 0.32),
    roughness: 0.92,
    metalness: 0.01,
  });
  const warmArtMat = new THREE.MeshStandardMaterial({ map: warmArtTex, roughness: 0.58, metalness: 0.04 });
  const coolArtMat = new THREE.MeshStandardMaterial({ map: coolArtTex, roughness: 0.58, metalness: 0.04 });
  const ceramicMat = new THREE.MeshStandardMaterial({ color: '#DDD4C6', roughness: 0.42, metalness: 0.06 });
  const amberPendantMat = new THREE.MeshStandardMaterial({
    color: '#FFE7BF',
    emissive: new THREE.Color('#FFA94D'),
    emissiveIntensity: 2.1,
    roughness: 0.18,
    metalness: 0.05,
  });
  disposables.push(
    sofaMat,
    accentCushionMat,
    rugMat,
    walnutMat,
    curtainMat,
    foyerWallMat,
    warmArtMat,
    coolArtMat,
    ceramicMat,
    amberPendantMat
  );

  villa.add(createBox(4.3, 0.04, 2.9, rugMat, -2.2, 0.55, -0.35, false, true));
  villa.add(createBox(3.5, 0.44, 0.95, sofaMat, -2.3, 0.78, -1.55));
  villa.add(createBox(3.5, 0.48, 0.22, sofaMat, -2.3, 1.15, -1.92));
  villa.add(createBox(0.95, 0.44, 2.05, sofaMat, -3.56, 0.78, -0.52));
  villa.add(createBox(0.48, 0.34, 0.16, accentCushionMat, -1.45, 1.12, -1.68));
  villa.add(createBox(0.48, 0.34, 0.16, accentCushionMat, -2.95, 1.12, -1.68));
  villa.add(createBox(1.55, 0.08, 0.86, walnutMat, -2.05, 0.86, -0.15));
  villa.add(createBox(0.08, 0.32, 0.08, darkMetalMat, -2.65, 0.68, -0.45));
  villa.add(createBox(0.08, 0.32, 0.08, darkMetalMat, -1.45, 0.68, -0.45));
  villa.add(createBox(0.08, 0.32, 0.08, darkMetalMat, -2.65, 0.68, 0.15));
  villa.add(createBox(0.08, 0.32, 0.08, darkMetalMat, -1.45, 0.68, 0.15));
  // Interior framed wall artwork on back living room wall
  villa.add(createBox(2.05, 1.25, 0.06, darkMetalMat, -2.2, 2.35, -3.48, false, true));
  villa.add(createBox(1.88, 1.08, 0.07, coolArtMat, -2.2, 2.35, -3.47, false, true));
  // Interior flanking sheer drapes
  villa.add(createBox(0.42, 3.05, 0.18, curtainMat, -4.95, 2.02, 3.15, false, true));
  villa.add(createBox(0.42, 3.05, 0.18, curtainMat, 0.92, 2.02, 3.15, false, true));

  // Rich Architectural Entrance Foyer Interior (seen clearly through the tinted door & sidelight!)
  villa.add(createBox(4.0, 3.2, 0.1, foyerWallMat, 3.9, 2.12, -3.46, false, true)); // Warm taupe back wall
  // Vertical walnut acoustic slat feature panel behind console table
  for (let i = 0; i < 14; i++) {
    villa.add(createBox(0.07, 3.1, 0.06, walnutMat, 2.55 + i * 0.14, 2.1, -3.38, false, true));
  }
  // Runner rug welcoming into foyer
  villa.add(createBox(1.65, 0.03, 3.6, rugMat, 3.38, 0.545, 0.55, false, true));
  // Floating walnut console table & steel frame
  villa.add(createBox(1.68, 0.08, 0.44, walnutMat, 3.42, 1.38, -2.98, true, true));
  villa.add(createBox(1.6, 0.12, 0.4, darkMetalMat, 3.42, 1.28, -2.98, true, true));
  villa.add(createBox(0.04, 0.72, 0.04, darkMetalMat, 2.68, 0.9, -2.84));
  villa.add(createBox(0.04, 0.72, 0.04, darkMetalMat, 4.16, 0.9, -2.84));
  // Sculptural ceramic vase with eucalyptus stems on console
  const vaseBody = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.095, 0.13, 0.34, 16)),
    ceramicMat
  );
  vaseBody.position.set(3.05, 1.59, -2.98);
  villa.add(vaseBody);
  const vaseNeck = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.045, 0.095, 0.12, 16)),
    ceramicMat
  );
  vaseNeck.position.set(3.05, 1.81, -2.98);
  villa.add(vaseNeck);
  for (let b = 0; b < 3; b++) {
    const twig = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.01, 0.012, 0.46, 6)),
      barkMat
    );
    twig.position.set(3.05 + (b - 1) * 0.04, 2.04, -2.98);
    twig.rotation.z = (b - 1) * 0.28;
    villa.add(twig);
    const leaf = new THREE.Mesh(
      trackGeo(new THREE.IcosahedronGeometry(0.085, 1)),
      b % 2 === 0 ? oliveLeafMat : oliveLeafLightMat
    );
    leaf.position.set(3.05 + (b - 1) * 0.12, 2.22 + (b % 2) * 0.06, -2.98);
    villa.add(leaf);
  }
  // Framed warm abstract artwork above console table
  villa.add(createBox(1.18, 1.48, 0.06, darkMetalMat, 3.55, 2.38, -3.32, false, true));
  villa.add(createBox(1.06, 1.36, 0.07, warmArtMat, 3.55, 2.38, -3.31, false, true));
  // Hanging warm amber globe pendant lamp inside foyer
  const pendantRod = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 1.15, 8)),
    brassMat
  );
  pendantRod.position.set(3.42, 3.22, -0.35);
  villa.add(pendantRod);
  const pendantCanopy = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 16)),
    darkMetalMat
  );
  pendantCanopy.position.set(3.42, 3.74, -0.35);
  villa.add(pendantCanopy);
  const pendantGlobe = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.18, 20, 16)),
    amberPendantMat
  );
  pendantGlobe.position.set(3.42, 2.6, -0.35);
  villa.add(pendantGlobe);
  // Subtle indoor potted ficus near right sidelight corner for organic depth
  const inPot = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.2, 0.15, 0.44, 14)),
    ceramicMat
  );
  inPot.position.set(4.15, 0.74, 1.85);
  villa.add(inPot);
  const inStem = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.025, 0.036, 0.95, 8)),
    barkMat
  );
  inStem.position.set(4.15, 1.36, 1.85);
  villa.add(inStem);
  for (const [ox, oy, oz, r] of [
    [0, 1.72, 0, 0.28],
    [-0.18, 1.56, 0.12, 0.2],
    [0.18, 1.58, -0.1, 0.2],
  ] as const) {
    const tuft = new THREE.Mesh(
      trackGeo(new THREE.IcosahedronGeometry(r, 1)),
      oy > 1.65 ? oliveLeafLightMat : oliveLeafMat
    );
    tuft.position.set(4.15 + ox, oy, 1.85 + oz);
    villa.add(tuft);
  }

  // First Floor Cantilevered Balcony Slab with Timber Soffit Underside & Fascia Trim
  villa.add(createBox(14.1, 0.38, 9.0, stuccoMat, 0.25, 3.96, 0.55));
  // Dark aluminum architectural fascia drip edge along cantilevered slab
  villa.add(createBox(14.16, 0.08, 9.06, darkMetalMat, 0.25, 4.16, 0.55));
  // Warm walnut timber soffit ceiling beneath cantilevered balcony & entrance overhang
  villa.add(createBox(13.8, 0.05, 2.2, soffitWoodMat, 0.25, 3.75, 3.98, false, true));
  // Warm timber decking on top of balcony terrace
  villa.add(createBox(13.6, 0.06, 8.6, deckWoodMat, 0.22, 4.21, 0.52, false, true));

  // Recessed Warm LED Spotlights under Balcony & Entrance Overhang
  addRecessedSpot(-4.5, 3.73, 4.45, true, 1.9);
  addRecessedSpot(-1.8, 3.73, 4.45, false);
  addRecessedSpot(0.8, 3.73, 4.45, false);
  addRecessedSpot(3.4, 3.73, 4.45, true, 2.8);
  addRecessedSpot(5.8, 3.73, 4.45, false);

  // Sleek Up/Down Architectural Wall Sconces with warm stone light-wash cones
  const addWallSconce = (x: number, y: number, z: number) => {
    villa.add(createBox(0.11, 0.26, 0.03, darkMetalMat, x, y, z - 0.04)); // Wall mounting plate
    const body = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.062, 0.062, 0.36, 18)),
      darkMetalMat
    );
    body.position.set(x, y, z + 0.035);
    body.castShadow = true;
    villa.add(body);
    // Beveled brass accent rings top & bottom
    const capTop = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.065, 0.065, 0.018, 18)),
      brassMat
    );
    capTop.position.set(x, y + 0.175, z + 0.035);
    villa.add(capTop);
    const capBot = capTop.clone();
    capBot.position.set(x, y - 0.175, z + 0.035);
    villa.add(capBot);
    // Glowing warm glass diffuser lenses
    const lensTop = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.052, 0.052, 0.012, 16)),
      ledGlowMat
    );
    lensTop.position.set(x, y + 0.184, z + 0.035);
    villa.add(lensTop);
    const lensBot = lensTop.clone();
    lensBot.position.set(x, y - 0.184, z + 0.035);
    villa.add(lensBot);
    // Soft parabolic warm light-wash projected flush against the travertine stone wall
    const wash = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.62, 1.38)), sconceWashMat);
    wash.position.set(x, y, z - 0.022);
    wash.renderOrder = 2;
    villa.add(wash);
  };
  addWallSconce(2.18, 2.25, 4.06);
  addWallSconce(4.64, 2.25, 4.06);

  // Shared interactive hit lists for independent 2-panel sliding windows & exhaust fan
  type SlidingSashKey = 'gfLeft' | 'gfRight' | 'ufLeft' | 'ufRight';
  const windowInteractiveMeshes: THREE.Object3D[] = [];
  const windowMeshToSash = new Map<THREE.Object3D, SlidingSashKey>();
  const registerWindowHit = (obj: THREE.Object3D, sashKey?: SlidingSashKey) => {
    windowInteractiveMeshes.push(obj);
    if (sashKey) windowMeshToSash.set(obj, sashKey);
    return obj;
  };
  const exhaustInteractiveMeshes: THREE.Object3D[] = [];
  const registerExhaustHit = (obj: THREE.Object3D) => {
    exhaustInteractiveMeshes.push(obj);
    return obj;
  };

  // Helper: Curved ergonomic sliding pull handle (matches the real sliding window photo!)
  const addCurvedSlidingHandle = (
    parent: THREE.Object3D,
    hx: number,
    hy: number,
    faceZ: number,
    dir: 1 | -1, // +1 projects outward (+Z), -1 projects inward (-Z)
    reach = 0.044, // Rear exterior handle uses slightly sleeker reach to clear passing front sash!
    sashKey?: SlidingSashKey
  ) => {
    const hGroup = new THREE.Group();
    hGroup.position.set(hx, hy, faceZ);

    // Beveled metallic oval escutcheon backplate
    const plate = registerWindowHit(
      createBox(0.056, 0.29, 0.014, darkMetalMat, 0, 0, dir * 0.007),
      sashKey
    );
    hGroup.add(plate);
    const plateTrim = registerWindowHit(
      createBox(0.044, 0.265, 0.016, steelHandleMat, 0, 0, dir * 0.008),
      sashKey
    );
    hGroup.add(plateTrim);

    // Stainless top & bottom mounting screws
    for (const sy of [0.11, -0.11]) {
      const screw = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.006, 0.006, 0.02, 10)),
        darkMetalMat
      );
      screw.rotation.x = Math.PI / 2;
      screw.position.set(0, sy, dir * 0.011);
      hGroup.add(screw);
    }

    // Small flush latch lock slide bar inside escutcheon
    const latch = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.012, 0.055, 0.012)),
      darkMetalMat
    );
    latch.position.set(0, 0, dir * 0.018);
    hGroup.add(latch);

    // Sculpted ergonomic curved D-arch pull bar via CatmullRomCurve3 + TubeGeometry
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.095, dir * 0.01),
      new THREE.Vector3(0, -0.068, dir * (reach * 0.92)),
      new THREE.Vector3(0, 0, dir * reach),
      new THREE.Vector3(0, 0.068, dir * (reach * 0.92)),
      new THREE.Vector3(0, 0.095, dir * 0.01),
    ]);
    const handleTube = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(curve, 18, 0.0125, 10, false)),
      steelHandleMat
    );
    handleTube.castShadow = true;
    hGroup.add(registerWindowHit(handleTube, sashKey));

    parent.add(hGroup);
  };

  // Helper: Precision Beveled Wide-Profile 2-Panel Sliding Sash with EPDM Gasket & Interlock Seal
  const makeBeveledSlidingSash = (
    w: number,
    h: number,
    sashBorder: number,
    sashDepth: number,
    handleSide: 'left' | 'right',
    isFrontTrack: boolean,
    sashKey: SlidingSashKey
  ) => {
    const g = new THREE.Group();
    const bevel = 0.011;

    // Extruded monolithic aluminum frame with chamfered mitered edges catching crisp sunlight!
    const outerShape = new THREE.Shape();
    outerShape.moveTo(-w / 2, -h / 2);
    outerShape.lineTo(w / 2, -h / 2);
    outerShape.lineTo(w / 2, h / 2);
    outerShape.lineTo(-w / 2, h / 2);
    outerShape.closePath();

    const holeW = w - sashBorder * 2;
    const holeH = h - sashBorder * 2;
    const innerHole = new THREE.Path();
    innerHole.moveTo(-holeW / 2, -holeH / 2);
    innerHole.lineTo(holeW / 2, -holeH / 2);
    innerHole.lineTo(holeW / 2, holeH / 2);
    innerHole.lineTo(-holeW / 2, holeH / 2);
    innerHole.closePath();
    outerShape.holes.push(innerHole);

    const frameGeo = trackGeo(
      new THREE.ExtrudeGeometry(outerShape, {
        depth: sashDepth,
        bevelEnabled: true,
        bevelThickness: bevel,
        bevelSize: bevel,
        bevelSegments: 2,
      })
    );
    // Center extruded frame around Z = 0
    frameGeo.translate(0, 0, -sashDepth / 2);
    const uvAttr = frameGeo.attributes.uv;
    for (let i = 0; i < uvAttr.count; i++) {
      uvAttr.setXY(i, uvAttr.getX(i) * 0.65, uvAttr.getY(i) * 0.65);
    }
    uvAttr.needsUpdate = true;
    frameGeo.computeVertexNormals();

    const sashFrame = new THREE.Mesh(frameGeo, profileMat);
    sashFrame.castShadow = true;
    sashFrame.receiveShadow = true;
    g.add(registerWindowHit(sashFrame, sashKey));

    // Recessed dark EPDM rubber glazing gasket hugging glass perimeter on front & rear faces
    const gT = 0.015;
    for (const gz of [0.025, -0.025]) {
      g.add(createBox(holeW, gT, 0.016, gasketRubberMat, 0, holeH / 2 - gT / 2, gz, false, false));
      g.add(createBox(holeW, gT, 0.016, gasketRubberMat, 0, -holeH / 2 + gT / 2, gz, false, false));
      g.add(createBox(gT, holeH - gT * 2, 0.016, gasketRubberMat, -holeW / 2 + gT / 2, 0, gz, false, false));
      g.add(createBox(gT, holeH - gT * 2, 0.016, gasketRubberMat, holeW / 2 - gT / 2, 0, gz, false, false));
    }

    // Crisp vertical dark weather-seal / interlock strip along the meeting inner stile
    const innerEdgeX = handleSide === 'left' ? w / 2 + 0.004 : -w / 2 - 0.004;
    const sealZ = isFrontTrack ? -sashDepth / 2 + 0.01 : sashDepth / 2 - 0.01;
    g.add(createBox(0.014, h - 0.02, 0.022, gasketRubberMat, innerEdgeX, 0, sealZ, false, false));

    // Fresnel physical architectural glass pane
    const pane = registerWindowHit(
      createBox(holeW + 0.02, holeH + 0.02, 0.04, glassMat, 0, 0, 0, false, false),
      sashKey
    );
    pane.renderOrder = 3;
    g.add(pane);

    // Curved sliding pull handles on far OUTER stile (exterior + matching interior!)
    const handleX =
      handleSide === 'left'
        ? -w / 2 + sashBorder * 0.5
        : w / 2 - sashBorder * 0.5;
    const extFaceZ = sashDepth / 2 + bevel;
    const intFaceZ = -(sashDepth / 2 + bevel);
    // Front panel exterior pull has generous 52mm grip; rear panel exterior pull stays 36mm so zero collision when passing!
    addCurvedSlidingHandle(g, handleX, -0.05, extFaceZ, 1, isFrontTrack ? 0.052 : 0.036, sashKey);
    addCurvedSlidingHandle(g, handleX, -0.05, intFaceZ, -1, 0.052, sashKey);

    return g;
  };

  // Helper: Outer Dual-Track Aluminum Frame (parallel front & rear tracks top & bottom!)
  const buildDualTrackFrame = (
    centerX: number,
    bottomY: number,
    width: number,
    height: number,
    trackZ: number,
    frameT: number,
    frameDepth: number
  ) => {
    const fg = new THREE.Group();
    fg.position.set(centerX, bottomY + height / 2, trackZ);
    // Outer perimeter jambs, head & sill
    fg.add(createBox(width, frameT, frameDepth, profileMat, 0, height / 2 - frameT / 2, 0));
    fg.add(createBox(width, frameT, frameDepth, profileMat, 0, -height / 2 + frameT / 2, 0));
    fg.add(createBox(frameT, height - frameT * 2, frameDepth, profileMat, -width / 2 + frameT / 2, 0, 0));
    fg.add(createBox(frameT, height - frameT * 2, frameDepth, profileMat, width / 2 - frameT / 2, 0, 0));

    // Recessed dark dual-track parallel rail channels (front + rear + central divider rib)
    const innerW = width - frameT * 2;
    for (const tz of [0.088, -0.088]) {
      // Bottom stainless sliding roller rail groove
      fg.add(createBox(innerW, 0.018, 0.048, darkMetalMat, 0, -height / 2 + frameT + 0.008, tz, false, true));
      fg.add(createBox(innerW, 0.014, 0.012, steelHandleMat, 0, -height / 2 + frameT + 0.016, tz, false, true));
      // Top guide track channel
      fg.add(createBox(innerW, 0.022, 0.052, darkMetalMat, 0, height / 2 - frameT - 0.006, tz, false, true));
    }
    // Raised center track divider rib separating front & rear tracks visually
    fg.add(createBox(innerW, 0.026, 0.024, profileMat, 0, -height / 2 + frameT + 0.012, 0));
    fg.add(createBox(innerW, 0.024, 0.024, profileMat, 0, height / 2 - frameT - 0.008, 0));

    villa.add(fg);
  };

  // Ground Floor Living Room — Photo-Matched 2-Panel Dual-Track Counter-Sliding System
  const gfOpeningLeft = -5.24;
  const gfOpeningRight = 1.2;
  const gfWidth = gfOpeningRight - gfOpeningLeft; // 6.44
  const gfCenterX = (gfOpeningLeft + gfOpeningRight) / 2;
  const gfBottomY = 0.46;
  const gfHeight = 3.24;
  const gfTrackZ = 3.52;
  const gfFrameT = 0.12;
  const gfFrameDepth = 0.34;
  const gfTrackOffsetZ = 0.088; // Clear 176mm center-to-center track spacing (zero clipping!)

  buildDualTrackFrame(gfCenterX, gfBottomY, gfWidth, gfHeight, gfTrackZ, gfFrameT, gfFrameDepth);

  const gfInnerW = gfWidth - gfFrameT * 2; // 6.2
  const gfInnerH = gfHeight - gfFrameT * 2 - 0.024;
  const gfInterlockOverlap = 0.12;
  const gfPanelW = gfInnerW / 2 + gfInterlockOverlap / 2; // 3.16 (equal wide sashes!)
  const gfPanelY = gfBottomY + gfHeight / 2;
  const gfSlideDist = gfInnerW * 0.28; // Both slide cleanly in opposite directions!

  // Left Panel on FRONT track (+Z closer to exterior) — handle on far-left outer stile
  const gfLeftClosedX = gfOpeningLeft + gfFrameT + gfPanelW / 2;
  const gfLeftPanel = makeBeveledSlidingSash(gfPanelW, gfInnerH, 0.145, 0.088, 'left', true, 'gfLeft');
  gfLeftPanel.position.set(gfLeftClosedX, gfPanelY, gfTrackZ + gfTrackOffsetZ);
  villa.add(gfLeftPanel);

  // Right Panel on REAR track (-Z closer to interior) — handle on far-right outer stile
  const gfRightClosedX = gfOpeningRight - gfFrameT - gfPanelW / 2;
  const gfRightPanel = makeBeveledSlidingSash(gfPanelW, gfInnerH, 0.145, 0.088, 'right', false, 'gfRight');
  gfRightPanel.position.set(gfRightClosedX, gfPanelY, gfTrackZ - gfTrackOffsetZ);
  villa.add(gfRightPanel);

  // ---------------------------------------------------------------------------
  // REAL PHOTO-MATCHED MAIN ENTRANCE DOOR (60/40 Split + Transoms + Grid + Gaskets + Hardware)
  // ---------------------------------------------------------------------------
  const doorZoneX = 3.41;
  const doorZoneBottom = 0.46;
  const doorTotalH = 2.81;
  const doorTotalW = 1.84;
  // Slightly recessed inside the 0.62m travertine piers for authentic architectural reveal shadows
  const doorZ = 3.48;
  const outerT = 0.072;
  const mullionT = 0.07;
  const frameD = 0.24;

  const innerSpanW = doorTotalW - outerT * 2 - mullionT; // ~1.626
  const leftColW = innerSpanW * 0.6; // ~0.976 (sleek residential hinged door leaf)
  const rightColW = innerSpanW * 0.4; // ~0.65 (tall slim fixed sidelight)

  const innerSpanH = doorTotalH - outerT * 2; // ~2.666
  const transomBarT = 0.074;
  const lowerLeafH = 2.14; // Door leaf & right sidelight height
  const upperTransomH = innerSpanH - lowerLeafH - transomBarT; // ~0.452

  const leftOuterEdge = doorZoneX - doorTotalW / 2;
  const rightOuterEdge = doorZoneX + doorTotalW / 2;
  const leftColStartX = leftOuterEdge + outerT;
  const leftColEndX = leftColStartX + leftColW;
  const centerMullionX = leftColEndX + mullionT / 2;
  const rightColStartX = leftColEndX + mullionT;
  const rightColCenterX = rightColStartX + rightColW / 2;

  const transomBarY = doorZoneBottom + outerT + lowerLeafH + transomBarT / 2;
  const upperTransomCenterY = doorZoneBottom + outerT + lowerLeafH + transomBarT + upperTransomH / 2;
  const lowerCenterY = doorZoneBottom + outerT + lowerLeafH / 2;

  // Dark honed granite threshold sill slab protruding slightly ahead of the stone reveal
  villa.add(createBox(doorTotalW + 0.16, 0.08, 0.56, thresholdGraniteMat, doorZoneX, doorZoneBottom - 0.01, doorZ + 0.22));
  // Soft contact AO shadows inside the stone opening (dark edge hugs the frame & fades forward)
  const aoTop = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(doorTotalW, 0.24)), contactAOMat);
  aoTop.position.set(doorZoneX, doorZoneBottom + doorTotalH - 0.008, doorZ + 0.22);
  aoTop.rotation.set(Math.PI / 2, 0, Math.PI);
  villa.add(aoTop);
  const aoBottom = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(doorTotalW + 0.08, 0.26)), contactAOMat);
  aoBottom.position.set(doorZoneX, doorZoneBottom + 0.036, doorZ + 0.23);
  aoBottom.rotation.set(-Math.PI / 2, 0, 0);
  villa.add(aoBottom);
  const aoLeft = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(doorTotalH, 0.22)), contactAOMat);
  aoLeft.position.set(leftOuterEdge + 0.008, doorZoneBottom + doorTotalH / 2, doorZ + 0.22);
  aoLeft.rotation.order = 'YXZ';
  aoLeft.rotation.set(0, Math.PI / 2, -Math.PI / 2);
  villa.add(aoLeft);
  const aoRight = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(doorTotalH, 0.22)), contactAOMat);
  aoRight.position.set(rightOuterEdge - 0.008, doorZoneBottom + doorTotalH / 2, doorZ + 0.22);
  aoRight.rotation.order = 'YXZ';
  aoRight.rotation.set(0, -Math.PI / 2, Math.PI / 2);
  villa.add(aoRight);

  // Outer perimeter aluminum frame (heavy jambs + head + threshold + perimeter weather seal)
  villa.add(createBox(doorTotalW, outerT, frameD, profileMat, doorZoneX, doorZoneBottom + doorTotalH - outerT / 2, doorZ));
  villa.add(createBox(doorTotalW, outerT, frameD, profileMat, doorZoneX, doorZoneBottom + outerT / 2, doorZ));
  villa.add(createBox(outerT, doorTotalH, frameD, profileMat, leftOuterEdge + outerT / 2, doorZoneBottom + doorTotalH / 2, doorZ));
  villa.add(createBox(outerT, doorTotalH, frameD, profileMat, rightOuterEdge - outerT / 2, doorZoneBottom + doorTotalH / 2, doorZ));

  // Center structural divider mullion between 60% door & 40% sidelight
  villa.add(createBox(mullionT, innerSpanH, frameD - 0.02, profileMat, centerMullionX, doorZoneBottom + doorTotalH / 2, doorZ));

  // Continuous aligned horizontal transom bars on BOTH columns
  villa.add(createBox(leftColW, transomBarT, frameD - 0.03, profileMat, leftColStartX + leftColW / 2, transomBarY, doorZ));
  villa.add(createBox(rightColW, transomBarT, frameD - 0.03, profileMat, rightColCenterX, transomBarY, doorZ));

  // Thin crisp dark EPDM glazing gasket around any glass opening
  const addGlazingGasket = (
    parent: THREE.Object3D,
    gw: number,
    gh: number,
    zOffset = 0.022,
    t = 0.011
  ) => {
    const d = 0.014;
    parent.add(createBox(gw, t, d, gasketRubberMat, 0, gh / 2 - t / 2, zOffset, false, false));
    parent.add(createBox(gw, t, d, gasketRubberMat, 0, -gh / 2 + t / 2, zOffset, false, false));
    parent.add(createBox(t, gh - t * 2, d, gasketRubberMat, -gw / 2 + t / 2, 0, zOffset, false, false));
    parent.add(createBox(t, gh - t * 2, d, gasketRubberMat, gw / 2 - t / 2, 0, zOffset, false, false));
  };

  // Delicate internal double-glazing mullion grid bars (matching the real photo!)
  const addGlassGrid = (
    parent: THREE.Object3D,
    glassW: number,
    glassH: number,
    vCols: number,
    hRows: number,
    zOffset = 0,
    barThick = 0.02
  ) => {
    const barDepth = 0.034;
    for (let c = 1; c < vCols; c++) {
      const gx = -glassW / 2 + (glassW * c) / vCols;
      const bar = createBox(barThick, glassH, barDepth, profileMat, gx, 0, zOffset, false, false);
      parent.add(bar);
      // Subtle recessed dark spacer shadow strip behind grid bar for true double-glazed cavity depth
      parent.add(createBox(barThick + 0.004, glassH, 0.008, gasketRubberMat, gx, 0, zOffset - 0.018, false, false));
    }
    for (let r = 1; r < hRows; r++) {
      const gy = -glassH / 2 + (glassH * r) / hRows;
      const bar = createBox(glassW, barThick, barDepth, profileMat, 0, gy, zOffset, false, false);
      parent.add(bar);
      parent.add(createBox(glassW, barThick + 0.004, 0.008, gasketRubberMat, 0, gy, zOffset - 0.018, false, false));
    }
  };

  // Helper to create a fixed glass sash panel with EPDM rubber gaskets & internal grid
  const buildFixedDoorGlass = (
    w: number,
    h: number,
    sashBorder: number,
    vCols: number,
    hRows: number,
    centerX: number,
    centerY: number
  ) => {
    const grp = new THREE.Group();
    grp.position.set(centerX, centerY, doorZ);
    if (sashBorder > 0) {
      grp.add(createBox(w, sashBorder, 0.1, profileMat, 0, h / 2 - sashBorder / 2, 0));
      grp.add(createBox(w, sashBorder, 0.1, profileMat, 0, -h / 2 + sashBorder / 2, 0));
      grp.add(createBox(sashBorder, h - sashBorder * 2, 0.1, profileMat, -w / 2 + sashBorder / 2, 0, 0));
      grp.add(createBox(sashBorder, h - sashBorder * 2, 0.1, profileMat, w / 2 - sashBorder / 2, 0, 0));
    }
    const gw = w - sashBorder * 2;
    const gh = h - sashBorder * 2;
    const pane = createBox(gw, gh, 0.04, glassMat, 0, 0, 0, false, false);
    pane.renderOrder = 3;
    grp.add(pane);
    addGlazingGasket(grp, gw, gh, 0.022, 0.01);
    addGlassGrid(grp, gw, gh, vCols, hRows, 0.002, 0.017);
    villa.add(grp);
  };

  // Top-left fixed transom (2 cols × 2 rows)
  buildFixedDoorGlass(leftColW, upperTransomH, 0.035, 2, 2, leftColStartX + leftColW / 2, upperTransomCenterY);
  // Top-right fixed transom (aligned identically!)
  buildFixedDoorGlass(rightColW, upperTransomH, 0.035, 2, 2, rightColCenterX, upperTransomCenterY);
  // Bottom-right tall fixed sidelight (2 cols × 4 rows)
  buildFixedDoorGlass(rightColW, lowerLeafH, 0.045, 2, 4, rightColCenterX, lowerCenterY);

  // Heavy-duty 3-knuckle barrel aluminum hinges on RIGHT edge (between door leaf & center mullion)
  for (const hy of [0.35, 1.05, 1.75]) {
    const hYWorld = doorZoneBottom + outerT + hy;
    const barrel = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.115, 14)),
      darkMetalMat
    );
    barrel.position.set(leftColEndX - 0.002, hYWorld, doorZ + 0.068);
    barrel.castShadow = true;
    villa.add(barrel);
    // Stainless hinge cap pins top & bottom
    const pinTop = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.011, 0.011, 0.018, 12)),
      steelHandleMat
    );
    pinTop.position.set(leftColEndX - 0.002, hYWorld + 0.06, doorZ + 0.068);
    villa.add(pinTop);
    const pinBot = pinTop.clone();
    pinBot.position.set(leftColEndX - 0.002, hYWorld - 0.06, doorZ + 0.068);
    villa.add(pinBot);
  }

  // Interactive Door Leaf Pivot strictly on RIGHT EDGE hinges!
  const doorPivot = new THREE.Group();
  doorPivot.position.set(leftColEndX, doorZoneBottom + outerT, doorZ);
  villa.add(doorPivot);

  const doorLeafStile = 0.078;
  const doorLeafRailTop = 0.076;
  const doorLeafRailBot = 0.1;
  const doorLeafDepth = 0.105;

  const doorLeafGroup = new THREE.Group();
  doorLeafGroup.position.set(-leftColW / 2, lowerLeafH / 2, 0);
  doorPivot.add(doorLeafGroup);

  const doorInteractiveMeshes: THREE.Object3D[] = [];
  const registerDoorHit = (obj: THREE.Object3D) => {
    doorInteractiveMeshes.push(obj);
    return obj;
  };

  // Aluminum leaf perimeter rails & stiles
  doorLeafGroup.add(registerDoorHit(createBox(leftColW - 0.01, doorLeafRailTop, doorLeafDepth, profileMat, 0, lowerLeafH / 2 - doorLeafRailTop / 2, 0)));
  doorLeafGroup.add(registerDoorHit(createBox(leftColW - 0.01, doorLeafRailBot, doorLeafDepth, profileMat, 0, -lowerLeafH / 2 + doorLeafRailBot / 2, 0)));
  doorLeafGroup.add(registerDoorHit(createBox(doorLeafStile, lowerLeafH - doorLeafRailTop - doorLeafRailBot, doorLeafDepth, profileMat, -leftColW / 2 + doorLeafStile / 2 + 0.005, (doorLeafRailBot - doorLeafRailTop) / 2, 0)));
  doorLeafGroup.add(registerDoorHit(createBox(doorLeafStile, lowerLeafH - doorLeafRailTop - doorLeafRailBot, doorLeafDepth, profileMat, leftColW / 2 - doorLeafStile / 2 - 0.005, (doorLeafRailBot - doorLeafRailTop) / 2, 0)));

  // Door leaf Fresnel reflective tinted glass + EPDM rubber gasket + 2×4 internal grid
  const leafGlassW = leftColW - doorLeafStile * 2 - 0.01;
  const leafGlassH = lowerLeafH - doorLeafRailTop - doorLeafRailBot;
  const leafGlassCenterY = (doorLeafRailBot - doorLeafRailTop) / 2;

  const doorGlassHolder = new THREE.Group();
  doorGlassHolder.position.set(0, leafGlassCenterY, 0);
  const doorPane = registerDoorHit(createBox(leafGlassW, leafGlassH, 0.042, glassMat, 0, 0, 0, false, false));
  doorPane.renderOrder = 3;
  doorGlassHolder.add(doorPane);
  addGlazingGasket(doorGlassHolder, leafGlassW, leafGlassH, 0.024, 0.011);
  addGlassGrid(doorGlassHolder, leafGlassW, leafGlassH, 2, 4, 0.003, 0.018);
  doorLeafGroup.add(doorGlassHolder);

  // Realistic Multi-Part Hardware on LEFT Stile of the Door Leaf:
  const hardwareX = -leftColW / 2 + doorLeafStile / 2 + 0.005;
  const handleFrontZ = doorLeafDepth / 2 + 0.008;

  // Escutcheon vertical backplate + top/bottom stainless mounting screws
  doorLeafGroup.add(
    registerDoorHit(createBox(0.044, 0.235, 0.014, darkMetalMat, hardwareX, -0.06, handleFrontZ))
  );
  for (const sy of [0.04, -0.16]) {
    const screw = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.005, 0.005, 0.018, 10)),
      steelHandleMat
    );
    screw.rotation.x = Math.PI / 2;
    screw.position.set(hardwareX, sy, handleFrontZ + 0.002);
    doorLeafGroup.add(screw);
  }
  // Lower Euro-profile key cylinder lock below handle
  const lowerCylinder = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.015, 0.015, 0.024, 18)),
    steelHandleMat
  );
  lowerCylinder.rotation.x = Math.PI / 2;
  lowerCylinder.position.set(hardwareX, -0.12, handleFrontZ + 0.008);
  doorLeafGroup.add(registerDoorHit(lowerCylinder));
  doorLeafGroup.add(createBox(0.005, 0.02, 0.028, darkMetalMat, hardwareX, -0.12, handleFrontZ + 0.01));

  // Upper Auxiliary Security Deadbolt Lock (matching real photo offset!)
  doorLeafGroup.add(
    registerDoorHit(createBox(0.038, 0.09, 0.014, darkMetalMat, hardwareX, 0.44, handleFrontZ))
  );
  const upperCylinder = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.022, 18)),
    steelHandleMat
  );
  upperCylinder.rotation.x = Math.PI / 2;
  upperCylinder.position.set(hardwareX, 0.44, handleFrontZ + 0.008);
  doorLeafGroup.add(registerDoorHit(upperCylinder));
  doorLeafGroup.add(createBox(0.005, 0.018, 0.026, darkMetalMat, hardwareX, 0.44, handleFrontZ + 0.01));

  // Interactive Lever Handle Pivot (rotates smoothly DOWN when pressed!)
  const handlePivot = new THREE.Group();
  handlePivot.position.set(hardwareX, -0.02, handleFrontZ + 0.038);
  doorLeafGroup.add(handlePivot);

  // Machined rosette & spindle collar
  const spindle = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.019, 0.019, 0.048, 18)),
    steelHandleMat
  );
  spindle.rotation.x = Math.PI / 2;
  spindle.position.set(0, 0, -0.02);
  handlePivot.add(registerDoorHit(spindle));

  // Contoured horizontal brushed aluminum lever arm extending rightward
  const leverArm = registerDoorHit(
    createBox(0.155, 0.023, 0.019, steelHandleMat, 0.07, 0, 0)
  );
  handlePivot.add(leverArm);
  // Subtle rounded grip tip collar
  const leverGrip = registerDoorHit(
    createBox(0.062, 0.025, 0.023, darkMetalMat, 0.128, 0, 0)
  );
  handlePivot.add(leverGrip);

  // Matching interior lever so opening the door looks authentic from inside too
  const interiorLever = createBox(0.15, 0.022, 0.02, steelHandleMat, hardwareX + 0.068, -0.02, -handleFrontZ - 0.025);
  doorLeafGroup.add(interiorLever);

  // Invisible hotspot anchor near handle for clean 2D screen projection
  const handleAnchor = new THREE.Object3D();
  handleAnchor.position.set(hardwareX + 0.09, -0.02, handleFrontZ + 0.09);
  doorLeafGroup.add(handleAnchor);

  // Upper Floor Structure with Stone-Clad Feature Column & Cantilevered Roof
  villa.add(createBox(11.6, 3.15, 0.38, stuccoMat, -0.5, 5.8, -3.55));
  villa.add(createBox(0.46, 3.15, 6.25, claddingMat, -6.12, 5.8, -0.45));
  villa.add(createBox(0.46, 3.15, 6.25, stuccoMat, 5.1, 5.8, -0.45));
  villa.add(createBox(1.55, 3.15, 0.52, claddingMat, -5.52, 5.8, 2.52));

  // Upper-Right Front Wall with REAL Cutout Opening for Bathroom Exhaust Fan Window
  // Aligned flush at top edge y = 7.24 with adjacent upper sliding window!
  const exCenterX = 4.18;
  const exSize = 0.78;
  const exTopY = 7.24;
  const exBottomY = exTopY - exSize; // 6.46
  const exCenterY = (exTopY + exBottomY) / 2; // 6.85
  const exMinX = exCenterX - exSize / 2; // 3.79
  const exMaxX = exCenterX + exSize / 2; // 4.57
  const exWallMinX = 3.055;
  const exWallMaxX = 5.305;
  const exWallBottomY = 4.225;
  const exWallTopY = 7.375;
  const exWallZ = 2.52;
  const exWallD = 0.52;

  villa.add(createBox(exMinX - exWallMinX, exWallTopY - exWallBottomY, exWallD, stuccoMat, (exWallMinX + exMinX) / 2, 5.8, exWallZ));
  villa.add(createBox(exWallMaxX - exMaxX, exWallTopY - exWallBottomY, exWallD, stuccoMat, (exMaxX + exWallMaxX) / 2, 5.8, exWallZ));
  villa.add(createBox(exSize, exBottomY - exWallBottomY, exWallD, stuccoMat, exCenterX, (exWallBottomY + exBottomY) / 2, exWallZ));
  villa.add(createBox(exSize, exWallTopY - exTopY, exWallD, stuccoMat, exCenterX, (exTopY + exWallTopY) / 2, exWallZ));

  // Small Recessed Bathroom Cavity Behind Opening for Realistic Depth
  villa.add(createBox(exSize + 0.24, 0.08, 0.76, bathroomTileMat, exCenterX, exTopY + 0.04, 1.88, false, true));
  villa.add(createBox(exSize + 0.24, 0.08, 0.76, bathroomTileMat, exCenterX, exBottomY - 0.04, 1.88, false, true));
  villa.add(createBox(0.08, exSize + 0.16, 0.76, bathroomTileMat, exMinX - 0.08, exCenterY, 1.88, false, true));
  villa.add(createBox(0.08, exSize + 0.16, 0.76, bathroomTileMat, exMaxX + 0.08, exCenterY, 1.88, false, true));
  villa.add(createBox(exSize + 0.24, exSize + 0.16, 0.08, bathroomTileMat, exCenterX, exCenterY, 1.5, false, true));

  // Fixed Square Bathroom Exhaust Fan Window (NO handles, linked to sand-textured profileMat)
  const exFrameT = 0.068;
  const exFrameD = 0.22;
  const exZ = 2.66;
  const exhaustGroup = new THREE.Group();
  exhaustGroup.position.set(exCenterX, exCenterY, exZ);

  // Perimeter fixed outer aluminum frame (sand-textured matte profileMat)
  exhaustGroup.add(registerExhaustHit(createBox(exSize, exFrameT, exFrameD, profileMat, 0, exSize / 2 - exFrameT / 2, 0)));
  exhaustGroup.add(registerExhaustHit(createBox(exSize, exFrameT, exFrameD, profileMat, 0, -exSize / 2 + exFrameT / 2, 0)));
  exhaustGroup.add(registerExhaustHit(createBox(exFrameT, exSize - exFrameT * 2, exFrameD, profileMat, -exSize / 2 + exFrameT / 2, 0, 0)));
  exhaustGroup.add(registerExhaustHit(createBox(exFrameT, exSize - exFrameT * 2, exFrameD, profileMat, exSize / 2 - exFrameT / 2, 0, 0)));

  // Inner subtle EPDM glazing gasket around frosted glass opening
  const exInner = exSize - exFrameT * 2;
  const exGasketT = 0.013;
  exhaustGroup.add(createBox(exInner, exGasketT, 0.018, gasketRubberMat, 0, exInner / 2 - exGasketT / 2, 0.02, false, false));
  exhaustGroup.add(createBox(exInner, exGasketT, 0.018, gasketRubberMat, 0, -exInner / 2 + exGasketT / 2, 0.02, false, false));
  exhaustGroup.add(createBox(exGasketT, exInner - exGasketT * 2, 0.018, gasketRubberMat, -exInner / 2 + exGasketT / 2, 0, 0.02, false, false));
  exhaustGroup.add(createBox(exGasketT, exInner - exGasketT * 2, 0.018, gasketRubberMat, exInner / 2 - exGasketT / 2, 0, 0.02, false, false));

  // Frosted privacy glass pane with circular mounting hole silhouette
  const frostedPane = registerExhaustHit(
    createBox(exInner, exInner, 0.026, frostedBathroomGlassMat, 0, 0, -0.012, false, false)
  );
  frostedPane.renderOrder = 3;
  exhaustGroup.add(frostedPane);

  // Centered Circular Exhaust Fan Housing & Duct Tunnel
  const fanRadius = 0.215;
  const fanBezel = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(fanRadius, 0.024, 14, 32)),
    fanHousingMat
  );
  fanBezel.position.z = 0.022;
  fanBezel.castShadow = true;
  exhaustGroup.add(registerExhaustHit(fanBezel));

  // Outer recessed dark flange sleeve
  const fanSleeve = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(fanRadius + 0.018, fanRadius + 0.018, 0.085, 28, 1, true)),
    fanHousingMat
  );
  fanSleeve.rotation.x = Math.PI / 2;
  fanSleeve.position.z = -0.01;
  exhaustGroup.add(registerExhaustHit(fanSleeve));

  // Dark inner duct disc so rotating blades silhouette sharply from exterior
  const fanBackDisc = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(fanRadius - 0.008, 28)),
    fanDuctMat
  );
  fanBackDisc.position.z = -0.042;
  exhaustGroup.add(registerExhaustHit(fanBackDisc));

  // Subtle decorative protective outer ring inside bezel
  const innerRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(fanRadius * 0.72, 0.0055, 8, 28)),
    darkMetalMat
  );
  innerRing.position.z = 0.04;
  exhaustGroup.add(innerRing);

  // Rotating 6-Blade Exhaust Fan Rotor (spins smoothly around Z axis!)
  const exhaustFanRotor = new THREE.Group();
  exhaustFanRotor.position.z = 0.004;

  const fanHub = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.056, 0.06, 0.046, 20)),
    fanHousingMat
  );
  fanHub.rotation.x = Math.PI / 2;
  exhaustFanRotor.add(registerExhaustHit(fanHub));

  const fanCap = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.024, 0.024, 0.052, 16)),
    steelHandleMat
  );
  fanCap.rotation.x = Math.PI / 2;
  exhaustFanRotor.add(fanCap);

  const bladeCount = 6;
  const bladeGeo = trackGeo(new THREE.BoxGeometry(0.064, 0.145, 0.012));
  for (let i = 0; i < bladeCount; i++) {
    const arm = new THREE.Group();
    arm.rotation.z = (i * Math.PI * 2) / bladeCount;
    const blade = new THREE.Mesh(bladeGeo, fanBladeMat);
    blade.position.set(0.008, 0.118, 0.006);
    blade.rotation.y = 0.42; // Realistic pitched fan blade angle
    blade.castShadow = true;
    arm.add(registerExhaustHit(blade));
    exhaustFanRotor.add(arm);
  }
  exhaustGroup.add(exhaustFanRotor);

  // Crisp subtle sill lip beneath the bathroom exhaust window
  exhaustGroup.add(createBox(exSize + 0.08, 0.032, exFrameD + 0.06, copingStoneMat, 0, -exSize / 2 - 0.016, 0.02));

  villa.add(exhaustGroup);

  // Helper: Extrude a horizontal slab in XZ with a genuine rectangular cutout hole & world-scaled UVs
  const createSlabWithHole = (
    minX: number,
    maxX: number,
    minZ: number,
    maxZ: number,
    holeMinX: number,
    holeMaxX: number,
    holeMinZ: number,
    holeMaxZ: number,
    thickness: number,
    uvScale = 0.24
  ): THREE.BufferGeometry => {
    // After rotateX(-PI/2), shape (x, y) maps to world (x, z, -y), so shapeY = -worldZ
    const shape = new THREE.Shape();
    shape.moveTo(minX, -maxZ);
    shape.lineTo(maxX, -maxZ);
    shape.lineTo(maxX, -minZ);
    shape.lineTo(minX, -minZ);
    shape.closePath();

    const hole = new THREE.Path();
    hole.moveTo(holeMinX, -holeMaxZ);
    hole.lineTo(holeMaxX, -holeMaxZ);
    hole.lineTo(holeMaxX, -holeMinZ);
    hole.lineTo(holeMinX, -holeMinZ);
    hole.closePath();
    shape.holes.push(hole);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: thickness,
      bevelEnabled: false,
      curveSegments: 1,
    });
    geo.rotateX(-Math.PI / 2);

    // Rescale UVs to match architectural meter tiling across procedural PBR maps
    const uvAttr = geo.attributes.uv;
    for (let i = 0; i < uvAttr.count; i++) {
      uvAttr.setXY(i, uvAttr.getX(i) * uvScale, uvAttr.getY(i) * uvScale);
    }
    uvAttr.needsUpdate = true;
    geo.computeVertexNormals();
    return trackGeo(geo);
  };

  // Real Skylight Opening Dimensions (centered cleanly over the upper floor interior room!)
  const skyCenterX = -0.35;
  const skyCenterZ = -0.35;
  const skyW = 4.6;
  const skyD = 3.2;
  const holeMinX = skyCenterX - skyW / 2; // -2.65
  const holeMaxX = skyCenterX + skyW / 2; // +1.95
  const holeMinZ = skyCenterZ - skyD / 2; // -1.95
  const holeMaxZ = skyCenterZ + skyD / 2; // +1.25

  // Roof outer bounds (exact match to architectural overhang!)
  const roofMinX = -6.9;
  const roofMaxX = 6.7;
  const roofMinZ = -4.075;
  const roofMaxZ = 4.375;
  const roofBottomY = 7.33;
  const roofThickness = 0.38; // top at 7.71

  // Cantilevered Upper Roof Slab WITH REAL CUTOUT HOLE for Skylight
  const roofSlabMesh = new THREE.Mesh(
    createSlabWithHole(
      roofMinX,
      roofMaxX,
      roofMinZ,
      roofMaxZ,
      holeMinX,
      holeMaxX,
      holeMinZ,
      holeMaxZ,
      roofThickness,
      0.22
    ),
    stuccoMat
  );
  roofSlabMesh.position.y = roofBottomY;
  roofSlabMesh.castShadow = true;
  roofSlabMesh.receiveShadow = true;
  villa.add(roofSlabMesh);

  // Subtle recessed architectural gravel/membrane roof deck surface with matching hole
  const roofMembraneMat = new THREE.MeshStandardMaterial({
    color: '#73787E',
    normalMap: stuccoPBR.normalMap,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughness: 0.9,
    metalness: 0.05,
    envMapIntensity: 0.4,
  });
  disposables.push(roofMembraneMat);
  const roofMembrane = new THREE.Mesh(
    createSlabWithHole(
      roofMinX + 0.24,
      roofMaxX - 0.24,
      roofMinZ + 0.24,
      roofMaxZ - 0.24,
      holeMinX - 0.12,
      holeMaxX + 0.12,
      holeMinZ - 0.12,
      holeMaxZ + 0.12,
      0.03,
      0.28
    ),
    roofMembraneMat
  );
  roofMembrane.position.y = roofBottomY + roofThickness; // 7.71
  roofMembrane.receiveShadow = true;
  villa.add(roofMembrane);

  // Warm Timber Soffit beneath front cantilever (clear behind skylight cutout!)
  villa.add(createBox(13.25, 0.05, 1.85, soffitWoodMat, -0.1, 7.31, 3.28, false, true));

  // Hollow Perimeter Parapet & Dark Aluminum Coping Frame (exposes modern roof terrace + skylight!)
  const pH = 0.26;
  const pY = roofBottomY + roofThickness + pH / 2; // 7.84
  const copingH = 0.08;
  const copingY = roofBottomY + roofThickness + pH + copingH / 2; // 8.01
  // Front & back parapet walls
  villa.add(createBox(13.6, pH, 0.24, stuccoMat, -0.1, pY, roofMaxZ - 0.12));
  villa.add(createBox(13.6, pH, 0.24, stuccoMat, -0.1, pY, roofMinZ + 0.12));
  // Left & right parapet walls
  villa.add(createBox(0.24, pH, 8.45 - 0.48, stuccoMat, roofMinX + 0.12, pY, 0.15));
  villa.add(createBox(0.24, pH, 8.45 - 0.48, stuccoMat, roofMaxX - 0.12, pY, 0.15));
  // Crisp dark metal coping caps wrapping outer parapet edges
  villa.add(createBox(13.78, copingH, 0.34, darkMetalMat, -0.1, copingY, roofMaxZ - 0.12));
  villa.add(createBox(13.78, copingH, 0.34, darkMetalMat, -0.1, copingY, roofMinZ + 0.12));
  villa.add(createBox(0.34, copingH, 8.45 - 0.18, darkMetalMat, roofMinX + 0.12, copingY, 0.15));
  villa.add(createBox(0.34, copingH, 8.45 - 0.18, darkMetalMat, roofMaxX - 0.12, copingY, 0.15));

  // ---------------------------------------------------------------------------
  // 2×2 ARCHITECTURAL SKYLIGHT (REAL CUTOUT + ALUMINUM GRID + FRESNEL GLASS)
  // ---------------------------------------------------------------------------
  const skylightGroup = new THREE.Group();
  skylightGroup.position.set(skyCenterX, roofBottomY + roofThickness, skyCenterZ); // base y = 7.71
  villa.add(skylightGroup);

  const curbH = 0.28;
  const curbWallT = 0.14;
  // Exterior waterproof flashing curb walls surrounding the real hole
  skylightGroup.add(createBox(skyW + curbWallT * 2, curbH, curbWallT, darkMetalMat, 0, curbH / 2, skyD / 2 + curbWallT / 2));
  skylightGroup.add(createBox(skyW + curbWallT * 2, curbH, curbWallT, darkMetalMat, 0, curbH / 2, -skyD / 2 - curbWallT / 2));
  skylightGroup.add(createBox(curbWallT, curbH, skyD, darkMetalMat, -skyW / 2 - curbWallT / 2, curbH / 2, 0));
  skylightGroup.add(createBox(curbWallT, curbH, skyD, darkMetalMat, skyW / 2 + curbWallT / 2, curbH / 2, 0));

  // Bright plaster light-well lining extending inside roof slab thickness for smooth daylight bounce
  const shaftLineH = curbH + roofThickness - 0.02;
  const shaftLineY = curbH / 2 - roofThickness / 2;
  skylightGroup.add(createBox(skyW, shaftLineH, 0.04, stuccoMat, 0, shaftLineY, skyD / 2 - 0.02, false, true));
  skylightGroup.add(createBox(skyW, shaftLineH, 0.04, stuccoMat, 0, shaftLineY, -skyD / 2 + 0.02, false, true));
  skylightGroup.add(createBox(0.04, shaftLineH, skyD - 0.08, stuccoMat, -skyW / 2 + 0.02, shaftLineY, 0, false, true));
  skylightGroup.add(createBox(0.04, shaftLineH, skyD - 0.08, stuccoMat, skyW / 2 - 0.02, shaftLineY, 0, false, true));

  // Subtle recessed warm LED cove trim framing bottom ceiling rim of the skylight shaft
  const coveY = -roofThickness + 0.015;
  skylightGroup.add(createBox(skyW - 0.08, 0.025, 0.04, ledGlowMat, 0, coveY, skyD / 2 - 0.06, false, false));
  skylightGroup.add(createBox(skyW - 0.08, 0.025, 0.04, ledGlowMat, 0, coveY, -skyD / 2 + 0.06, false, false));
  skylightGroup.add(createBox(0.04, 0.025, skyD - 0.16, ledGlowMat, -skyW / 2 + 0.06, coveY, 0, false, false));
  skylightGroup.add(createBox(0.04, 0.025, skyD - 0.16, ledGlowMat, skyW / 2 - 0.06, coveY, 0, false, false));

  // Dynamic Aluminum Outer Frame (linked directly to profileMat!)
  const skyFrameY = curbH + 0.065; // top edge ~ 0.41 above roof deck (8.12 world Y)
  const skyFrameH = 0.13;
  const skyOuterT = 0.11;
  const skyOuterW = skyW + curbWallT * 2 + 0.1; // Slight drip overhang
  const skyOuterD = skyD + curbWallT * 2 + 0.1;
  skylightGroup.add(createBox(skyOuterW, skyFrameH, skyOuterT, profileMat, 0, skyFrameY, skyD / 2 + curbWallT / 2 + 0.01));
  skylightGroup.add(createBox(skyOuterW, skyFrameH, skyOuterT, profileMat, 0, skyFrameY, -skyD / 2 - curbWallT / 2 - 0.01));
  skylightGroup.add(createBox(skyOuterT, skyFrameH, skyOuterD - skyOuterT * 2, profileMat, -skyW / 2 - curbWallT / 2 - 0.01, skyFrameY, 0));
  skylightGroup.add(createBox(skyOuterT, skyFrameH, skyOuterD - skyOuterT * 2, profileMat, skyW / 2 + curbWallT / 2 + 0.01, skyFrameY, 0));

  // 2×2 Equal-Quadrant Structural Center Cross Mullions (+ shape casting crisp cross shadows inside!)
  const midMullionT = 0.095;
  const midMullionH = 0.15;
  const centerRafterZ = createBox(midMullionT, midMullionH, skyD + 0.06, profileMat, 0, skyFrameY + 0.01, 0, true, true);
  const centerTransomX = createBox(skyW + 0.06, midMullionH, midMullionT, profileMat, 0, skyFrameY + 0.01, 0, true, true);
  skylightGroup.add(centerRafterZ);
  skylightGroup.add(centerTransomX);

  // Exterior raised aluminum pressure caps + stainless fastener dots for crisp architectural realism
  skylightGroup.add(createBox(midMullionT + 0.025, 0.03, skyD + 0.14, darkMetalMat, 0, skyFrameY + 0.095, 0, true, true));
  skylightGroup.add(createBox(skyW + 0.14, 0.03, midMullionT + 0.025, darkMetalMat, 0, skyFrameY + 0.095, 0, true, true));
  for (let i = -2; i <= 2; i++) {
    if (i === 0) continue;
    const bx = i * (skyW / 5.2);
    const boltX = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.016, 10)), steelHandleMat);
    boltX.position.set(bx, skyFrameY + 0.112, 0);
    skylightGroup.add(boltX);
  }
  for (let j = -1; j <= 1; j++) {
    if (j === 0) continue;
    const bz = j * (skyD / 3.8);
    const boltZ = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.016, 10)), steelHandleMat);
    boltZ.position.set(0, skyFrameY + 0.112, bz);
    skylightGroup.add(boltZ);
  }

  // 4 Equal Tempered Fresnel Glass Panes (castShadow = false so real sunlight floods directly inside!)
  const quadW = (skyW - midMullionT) / 2;
  const quadD = (skyD - midMullionT) / 2;
  const paneY = skyFrameY + 0.055;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const qx = sx * (midMullionT / 2 + quadW / 2);
      const qz = sz * (midMullionT / 2 + quadD / 2);
      const qGroup = new THREE.Group();
      qGroup.position.set(qx, paneY, qz);

      // Dark EPDM rubber weather gasket framing each glass quadrant
      const gT = 0.024;
      qGroup.add(createBox(quadW, 0.022, gT, gasketRubberMat, 0, 0.01, quadD / 2 - gT / 2, false, false));
      qGroup.add(createBox(quadW, 0.022, gT, gasketRubberMat, 0, 0.01, -quadD / 2 + gT / 2, false, false));
      qGroup.add(createBox(gT, 0.022, quadD - gT * 2, gasketRubberMat, -quadW / 2 + gT / 2, 0.01, 0, false, false));
      qGroup.add(createBox(gT, 0.022, quadD - gT * 2, gasketRubberMat, quadW / 2 - gT / 2, 0.01, 0, false, false));

      // Clear/tinted physical Fresnel glass pane
      const qPane = createBox(quadW - 0.01, 0.036, quadD - 0.01, glassMat, 0, 0, 0, false, false);
      qPane.renderOrder = 3;
      qGroup.add(qPane);

      skylightGroup.add(qGroup);
    }
  }

  // Real Daylight Streaming Down Through the Skylight Cutout into the Upper Bedroom
  const skylightSunBounce = new THREE.SpotLight('#FFF4E0', 7.2, 11.5, Math.PI / 2.6, 0.65, 1.2);
  skylightSunBounce.position.set(skyCenterX + 0.9, 8.9, skyCenterZ + 0.8);
  skylightSunBounce.target.position.set(skyCenterX - 0.45, 4.25, skyCenterZ - 0.4);
  scene.add(skylightSunBounce);
  scene.add(skylightSunBounce.target);

  // Subtle recessed shaft soft skylight glow filling interior walls around the hole (desktop only)
  if (!isCompactDevice) {
    const skylightAmbientFill = new THREE.PointLight('#EBF5FF', 2.4, 7.5, 1.5);
    skylightAmbientFill.position.set(skyCenterX, 6.75, skyCenterZ);
    scene.add(skylightAmbientFill);
  }

  // Recessed LED spots under upper roof overhang
  addRecessedSpot(-4.1, 7.28, 3.45, false);
  addRecessedSpot(-1.3, 7.28, 3.45, false);
  addRecessedSpot(1.5, 7.28, 3.45, false);
  addRecessedSpot(4.1, 7.28, 3.45, false);

  // Exterior Decorative Vertical Aluminum Louver Privacy Screen on upper right terrace
  for (let i = 0; i < 6; i++) {
    villa.add(createBox(0.08, 3.05, 0.22, profileMat, 5.5 + i * 0.24, 5.76, 2.52));
  }

  // Upper Bedroom Interior Depth (illuminated naturally from the 2×2 Skylight right above!)
  villa.add(createBox(3.4, 1.25, 0.22, walnutMat, -1.6, 4.92, -3.22));
  villa.add(createBox(2.25, 0.5, 2.1, sofaMat, -1.6, 4.46, -2.05));
  villa.add(createBox(2.25, 0.16, 0.55, accentCushionMat, -1.6, 4.78, -2.65));
  // Sunlit woven area rug & sculptural walnut bench right beneath the skylight opening
  villa.add(createBox(4.4, 0.04, 3.0, rugMat, skyCenterX, 4.26, skyCenterZ + 0.15, false, true));
  villa.add(createBox(1.55, 0.09, 0.62, walnutMat, skyCenterX + 0.65, 4.62, skyCenterZ + 0.2, true, true));
  villa.add(createBox(0.07, 0.36, 0.5, darkMetalMat, skyCenterX + 0.05, 4.43, skyCenterZ + 0.2));
  villa.add(createBox(0.07, 0.36, 0.5, darkMetalMat, skyCenterX + 1.25, 4.43, skyCenterZ + 0.2));
  villa.add(createBox(1.48, 0.08, 0.54, sofaMat, skyCenterX + 0.65, 4.71, skyCenterZ + 0.2));

  // Upper Floor Panoramic — Matching 2-Panel Dual-Track Counter-Sliding Window System
  const ufLeft = -4.74;
  const ufRight = 3.04;
  const ufW = ufRight - ufLeft; // 7.78
  const ufCenterX = (ufLeft + ufRight) / 2;
  const ufBottomY = 4.24;
  const ufH = 3.0;
  const ufZ = 2.42;
  const ufFrameT = 0.115;
  const ufFrameDepth = 0.34;
  const ufTrackOffsetZ = 0.088;

  buildDualTrackFrame(ufCenterX, ufBottomY, ufW, ufH, ufZ, ufFrameT, ufFrameDepth);

  const ufInnerW = ufW - ufFrameT * 2;
  const ufInnerH = ufH - ufFrameT * 2 - 0.024;
  const ufInterlockOverlap = 0.12;
  const ufPanelW = ufInnerW / 2 + ufInterlockOverlap / 2;
  const ufPanelY = ufBottomY + ufH / 2;
  const ufSlideDist = ufInnerW * 0.28;

  const ufLeftClosedX = ufLeft + ufFrameT + ufPanelW / 2;
  const ufLeftPanel = makeBeveledSlidingSash(ufPanelW, ufInnerH, 0.14, 0.088, 'left', true, 'ufLeft');
  ufLeftPanel.position.set(ufLeftClosedX, ufPanelY, ufZ + ufTrackOffsetZ);
  villa.add(ufLeftPanel);

  const ufRightClosedX = ufRight - ufFrameT - ufPanelW / 2;
  const ufRightPanel = makeBeveledSlidingSash(ufPanelW, ufInnerH, 0.14, 0.088, 'right', false, 'ufRight');
  ufRightPanel.position.set(ufRightClosedX, ufPanelY, ufZ - ufTrackOffsetZ);
  villa.add(ufRightPanel);

  // Balcony Tempered Glass Balustrade with Aluminum Base Shoe, Spigots & Brushed Steel Rail
  const railZ = 4.78;
  const railY = 4.22;
  villa.add(createBox(13.65, 0.12, 0.14, profileMat, 0.22, railY + 0.06, railZ));
  const railGlass = createBox(13.55, 1.0, 0.04, handrailGlassMat, 0.22, railY + 0.62, railZ, false, false);
  railGlass.renderOrder = 4;
  villa.add(railGlass);
  villa.add(createBox(13.65, 0.055, 0.08, steelHandleMat, 0.22, railY + 1.14, railZ));
  // Subtle structural steel vertical posts dividing the tempered glass balustrade
  for (let px = -6.5; px <= 6.9; px += 3.35) {
    villa.add(createBox(0.05, 1.06, 0.08, profileMat, px, railY + 0.62, railZ));
  }
  // Right return balustrade
  villa.add(createBox(0.14, 0.12, 2.32, profileMat, 6.98, railY + 0.06, 3.66));
  const railSideGlass = createBox(0.04, 1.0, 2.28, handrailGlassMat, 6.98, railY + 0.62, 3.66, false, false);
  railSideGlass.renderOrder = 4;
  villa.add(railSideGlass);
  villa.add(createBox(0.08, 0.055, 2.32, steelHandleMat, 6.98, railY + 1.14, 3.66));

  // ---------------------------------------------------------------------------
  // 6. STONE-CLAD PLANTERS & SCULPTURAL ARCHITECTURAL OLIVE TREES
  // ---------------------------------------------------------------------------
  const addSculpturalTreePlanter = (x: number, z: number, scale = 1) => {
    const p = new THREE.Group();
    p.position.set(x, 0.26, z);

    // Stone-clad architectural planter box with dark coping rim & soil bed
    p.add(createBox(1.38 * scale, 0.56 * scale, 1.38 * scale, claddingMat, 0, 0.28 * scale, 0));
    p.add(createBox(1.46 * scale, 0.08 * scale, 1.46 * scale, darkMetalMat, 0, 0.58 * scale, 0));
    p.add(createBox(1.2 * scale, 0.06 * scale, 1.2 * scale, barkMat, 0, 0.55 * scale, 0, false, true));

    // Multi-stem curving organic trunk
    const stem1 = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.055 * scale, 0.095 * scale, 1.25 * scale, 10)),
      barkMat
    );
    stem1.position.set(0.02 * scale, 1.15 * scale, 0);
    stem1.rotation.z = 0.1;
    stem1.castShadow = true;
    p.add(stem1);

    const branchLeft = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.03 * scale, 0.05 * scale, 0.72 * scale, 8)),
      barkMat
    );
    branchLeft.position.set(-0.24 * scale, 1.62 * scale, 0.08 * scale);
    branchLeft.rotation.z = 0.65;
    branchLeft.castShadow = true;
    p.add(branchLeft);

    const branchRight = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.03 * scale, 0.05 * scale, 0.66 * scale, 8)),
      barkMat
    );
    branchRight.position.set(0.28 * scale, 1.56 * scale, -0.06 * scale);
    branchRight.rotation.z = -0.58;
    branchRight.castShadow = true;
    p.add(branchRight);

    // Layered irregular foliage clusters (no blobby single sphere!)
    const tufts: Array<[number, number, number, number, boolean]> = [
      [0.0, 2.02, 0.0, 0.58, false],
      [-0.45, 1.84, 0.12, 0.44, true],
      [0.46, 1.78, -0.08, 0.42, true],
      [0.12, 2.28, -0.18, 0.36, true],
      [-0.18, 2.15, 0.25, 0.38, false],
      [0.24, 1.98, 0.28, 0.34, false],
      [-0.25, 1.78, -0.28, 0.36, false],
    ];
    for (const [fx, fy, fz, fr, light] of tufts) {
      const m = new THREE.Mesh(
        trackGeo(new THREE.IcosahedronGeometry(fr * scale, 1)),
        light ? oliveLeafLightMat : oliveLeafMat
      );
      m.position.set(fx * scale, fy * scale, fz * scale);
      m.scale.set(1.18, 0.72, 1.08);
      m.rotation.set(fx * 2, fy, fz * 3);
      m.castShadow = true;
      m.receiveShadow = true;
      p.add(m);
    }

    // Small warm landscape uplight inside planter
    const uplight = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.06 * scale, 0.07 * scale, 0.08 * scale, 12)),
      ledGlowMat
    );
    uplight.position.set(0.32 * scale, 0.61 * scale, 0.32 * scale);
    p.add(uplight);

    scene.add(p);
  };

  addSculpturalTreePlanter(6.45, 5.1, 1.0);
  addSculpturalTreePlanter(-6.55, 4.7, 1.12);
  addSculpturalTreePlanter(-7.25, 1.0, 0.92);

  // Subtle low shrubs along side of pool
  for (let i = 0; i < 4; i++) {
    const shrub = new THREE.Mesh(
      trackGeo(new THREE.IcosahedronGeometry(0.34 + (i % 2) * 0.08, 1)),
      i % 2 === 0 ? oliveLeafMat : oliveLeafLightMat
    );
    shrub.position.set(-7.1, 0.44, 2.3 + i * 0.95);
    shrub.scale.set(1.2, 0.68, 1.0);
    shrub.castShadow = true;
    scene.add(shrub);
  }

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // Smooth interaction & render-on-demand loop
  let animatingCamera = false;
  const sashDesired: Record<SlidingSashKey, number> = {
    gfLeft: 0,
    gfRight: 0,
    ufLeft: 0,
    ufRight: 0,
  };
  const sashCurrent: Record<SlidingSashKey, number> = {
    gfLeft: 0,
    gfRight: 0,
    ufLeft: 0,
    ufRight: 0,
  };
  const sashKeys: SlidingSashKey[] = ['gfLeft', 'gfRight', 'ufLeft', 'ufRight'];
  let exhaustFanOn = true;
  let exhaustFanSpeed = 9.0; // rad/s motor speed with smooth spin-up & coast-down
  let desiredDoorOpen = false;
  let currentDoorSwing = 0; // 0 = closed, 1 = open 90° inward
  let handlePressTimer = 0; // >0 plays downward lever handle press before swinging
  let currentHandleAngle = 0;
  let lastTimestamp = performance.now();

  const _hotspotWorld = new THREE.Vector3();
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  let pointerDownX = 0;
  let pointerDownY = 0;

  let frameId = 0;
  let disposed = false;
  let renderBusy = false;
  let renderDirty = false;

  let lastHotspotX = -9999;
  let lastHotspotY = -9999;
  let lastHotspotVisible = false;

  const updateHotspotProjection = () => {
    if (!callbacks?.onDoorHotspotMove) return;
    handleAnchor.updateWorldMatrix(true, false);
    handleAnchor.getWorldPosition(_hotspotWorld);
    _hotspotWorld.project(camera);

    const w = container.clientWidth;
    const h = container.clientHeight;
    const inFront = _hotspotWorld.z >= -1 && _hotspotWorld.z <= 1;
    const inBounds =
      _hotspotWorld.x >= -0.95 &&
      _hotspotWorld.x <= 0.95 &&
      _hotspotWorld.y >= -0.88 &&
      _hotspotWorld.y <= 0.88;
    const dist = camera.position.distanceTo(doorPivot.position);

    const nextX = Math.round(((_hotspotWorld.x + 1) / 2) * w);
    const nextY = Math.round(((-_hotspotWorld.y + 1) / 2) * h);
    const nextVisible = inFront && inBounds && dist < 24;

    if (
      nextVisible !== lastHotspotVisible ||
      (nextVisible && (Math.abs(nextX - lastHotspotX) >= 1 || Math.abs(nextY - lastHotspotY) >= 1))
    ) {
      lastHotspotX = nextX;
      lastHotspotY = nextY;
      lastHotspotVisible = nextVisible;
      callbacks.onDoorHotspotMove({
        x: nextX,
        y: nextY,
        visible: nextVisible,
      });
    }
  };

  const triggerDoorToggle = (open: boolean) => {
    if (open === desiredDoorOpen) return;
    desiredDoorOpen = open;
    if (open) {
      // Depress lever handle mechanically before unlatching & swinging inward
      handlePressTimer = 0.24;
    } else {
      handlePressTimer = 0.14;
    }
    callbacks?.onDoorStateChange?.(open);
    lastTimestamp = performance.now();
    requestRender();
  };

  const afterDraw = (cb: () => void) => {
    if (disposed) return;
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync !== 'function') {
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
  };

  const stepAndRender = () => {
    if (disposed) return;
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000));
    lastTimestamp = now;

    let needsMoreFrames = false;

    if (animatingCamera) {
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 5.2, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 5.2, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 5.2, dt);
      controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 5.2, dt);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 5.2, dt);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 5.2, dt);

      if (
        camera.position.distanceTo(_targetPos) < 0.04 &&
        controls.target.distanceTo(_targetLook) < 0.04
      ) {
        camera.position.copy(_targetPos);
        controls.target.copy(_targetLook);
        animatingCamera = false;
      } else {
        needsMoreFrames = true;
      }
    }

    // Independent Opposite Counter-Sliding Glide per sash along parallel front (+Z) & rear (-Z) tracks
    let sashesMoved = false;
    for (const key of sashKeys) {
      if (Math.abs(sashCurrent[key] - sashDesired[key]) > 0.002) {
        sashCurrent[key] = THREE.MathUtils.damp(sashCurrent[key], sashDesired[key], 5.4, dt);
        if (Math.abs(sashCurrent[key] - sashDesired[key]) <= 0.002) {
          sashCurrent[key] = sashDesired[key];
        } else {
          needsMoreFrames = true;
        }
        sashesMoved = true;
      }
    }
    if (sashesMoved) {
      // Left sashes (front track +Z) glide RIGHT (+X); Right sashes (rear track -Z) glide LEFT (-X)
      gfLeftPanel.position.x = gfLeftClosedX + sashCurrent.gfLeft * gfSlideDist;
      gfRightPanel.position.x = gfRightClosedX - sashCurrent.gfRight * gfSlideDist;
      ufLeftPanel.position.x = ufLeftClosedX + sashCurrent.ufLeft * ufSlideDist;
      ufRightPanel.position.x = ufRightClosedX - sashCurrent.ufRight * ufSlideDist;
    }

    // Upper Bathroom Exhaust Fan continuous rotation with smooth spin-up & coast-down damping
    const targetFanSpeed = exhaustFanOn ? 11.5 : 0;
    if (Math.abs(exhaustFanSpeed - targetFanSpeed) > 0.02) {
      exhaustFanSpeed = THREE.MathUtils.damp(exhaustFanSpeed, targetFanSpeed, 3.2, dt);
      if (Math.abs(exhaustFanSpeed - targetFanSpeed) <= 0.02) {
        exhaustFanSpeed = targetFanSpeed;
      }
    }
    if (exhaustFanSpeed > 0.01) {
      exhaustFanRotor.rotation.z -= exhaustFanSpeed * dt;
      needsMoreFrames = true;
    }

    // Mechanical Lever Handle Press -> 90° Inward Door Swing
    if (handlePressTimer > 0) {
      handlePressTimer = Math.max(0, handlePressTimer - dt);
      needsMoreFrames = true;
    }
    const targetHandleAngle = handlePressTimer > 0 ? -0.46 : 0;
    if (Math.abs(currentHandleAngle - targetHandleAngle) > 0.004) {
      currentHandleAngle = THREE.MathUtils.damp(currentHandleAngle, targetHandleAngle, 16, dt);
      handlePivot.rotation.z = currentHandleAngle;
      needsMoreFrames = true;
    } else if (handlePivot.rotation.z !== targetHandleAngle) {
      currentHandleAngle = targetHandleAngle;
      handlePivot.rotation.z = targetHandleAngle;
    }

    const targetDoorSwing = desiredDoorOpen ? 1 : 0;
    const canSwing = !desiredDoorOpen || handlePressTimer <= 0.08;
    if (canSwing && Math.abs(currentDoorSwing - targetDoorSwing) > 0.002) {
      currentDoorSwing = THREE.MathUtils.damp(currentDoorSwing, targetDoorSwing, 4.4, dt);
      if (Math.abs(currentDoorSwing - targetDoorSwing) <= 0.002) {
        currentDoorSwing = targetDoorSwing;
      } else {
        needsMoreFrames = true;
      }
      // Negative Y rotation swings the left handle side INWARD (-Z) by exact 90°!
      doorPivot.rotation.y = -currentDoorSwing * (Math.PI / 2);
    }

    const dampingChanged = controls.update();
    if (dampingChanged && !isSoftwareGl) {
      needsMoreFrames = true;
    }

    renderer.render(scene, camera);
    updateHotspotProjection();

    const done = () => {
      renderBusy = false;
      if (renderDirty || needsMoreFrames) {
        requestRender();
      }
    };

    if (isSoftwareGl) {
      afterDraw(done);
    } else {
      done();
    }
  };

  function requestRender() {
    if (disposed) return;
    if (renderBusy) {
      renderDirty = true;
      return;
    }
    renderBusy = true;
    renderDirty = false;
    frameId = window.requestAnimationFrame(stepAndRender);
  }

  const onControlStart = () => {
    animatingCamera = false;
  };
  const onControlChange = () => {
    requestRender();
  };
  controls.addEventListener('start', onControlStart);
  controls.addEventListener('change', onControlChange);

  // Direct 3D clicking on the door leaf or lever handle toggles swing cleanly
  const onPointerDown = (e: PointerEvent) => {
    pointerDownX = e.clientX;
    pointerDownY = e.clientY;
  };
  const onPointerUp = (e: PointerEvent) => {
    const moved = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
    if (moved > 6) return; // User was orbiting, not clicking door
    const rect = renderer.domElement.getBoundingClientRect();
    pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(doorInteractiveMeshes, false);
    if (hits.length > 0) {
      triggerDoorToggle(!desiredDoorOpen);
      return;
    }
    const fanHits = raycaster.intersectObjects(exhaustInteractiveMeshes, false);
    if (fanHits.length > 0) {
      exhaustFanOn = !exhaustFanOn;
      callbacks?.onFanStateChange?.(exhaustFanOn);
      lastTimestamp = performance.now();
      requestRender();
      return;
    }
    const winHits = raycaster.intersectObjects(windowInteractiveMeshes, false);
    if (winHits.length > 0) {
      const hitSashKey = windowMeshToSash.get(winHits[0].object);
      if (hitSashKey) {
        // Toggle ONLY the clicked sash independently!
        sashDesired[hitSashKey] = sashDesired[hitSashKey] < 0.5 ? 1 : 0;
        const anyOpen = sashKeys.some((k) => sashDesired[k] >= 0.5);
        callbacks?.onWindowsStateChange?.(anyOpen);
        lastTimestamp = performance.now();
        requestRender();
      }
    }
  };
  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointerup', onPointerUp);

  const onResize = () => {
    if (disposed) return;
    const w = Math.max(container.clientWidth, 1);
    const h = Math.max(container.clientHeight, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(getTargetPixelRatio());
    renderer.setSize(w, h);
    requestRender();
  };
  window.addEventListener('resize', onResize);

  requestRender();

  return {
    setProfileColor(color: ProfileColorItem) {
      const props = profilePropsFromColor(color);
      profileMat.color.set(color.hex);
      profileMat.metalness = props.metalness;
      profileMat.roughness = props.roughness;
      profileMat.clearcoat = props.clearcoat;
      profileMat.clearcoatRoughness = props.clearcoatRoughness;
      profileMat.envMapIntensity = props.envMapIntensity;
      profileMat.needsUpdate = true;
      requestRender();
    },
    setGlassOption(glass: GlassOptionItem) {
      const p = glassParamsFromOption(glass);
      glassMat.color.setHex(p.color);
      glassMat.opacity = p.opacity;
      glassMat.roughness = p.roughness;
      glassMat.metalness = p.metalness;
      glassMat.reflectivity = p.reflectivity;
      glassMat.clearcoat = p.clearcoat;
      glassMat.envMapIntensity = p.envMapIntensity;
      glassFresnelUniform.value = p.fresnelStrength;
      glassMat.needsUpdate = true;
      requestRender();
    },
    setCameraPreset(presetId: CameraPresetId) {
      const preset = CAMERA_PRESETS.find((p) => p.id === presetId) || CAMERA_PRESETS[0];
      _targetPos.set(...preset.position);
      _targetLook.set(...preset.target);
      animatingCamera = true;
      lastTimestamp = performance.now();
      requestRender();
    },
    setWindowsOpen(isOpen: boolean) {
      const target = isOpen ? 1 : 0;
      for (const key of sashKeys) {
        sashDesired[key] = target;
      }
      lastTimestamp = performance.now();
      requestRender();
    },
    setDoorOpen(isOpen: boolean) {
      triggerDoorToggle(isOpen);
    },
    setExhaustFanOn(isOn: boolean) {
      exhaustFanOn = isOn;
      lastTimestamp = performance.now();
      requestRender();
    },
    dispose() {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();

      scene.environment = null;
      for (const d of disposables) {
        d.dispose();
      }

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      renderer.forceContextLoss();
      renderer.dispose();
    },
  };
}
