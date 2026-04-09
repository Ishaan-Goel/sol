// Guard against double-init (React strict mode)
if (window.__calspots_running) throw new Error('calspots-scene already running')
window.__calspots_running = true

import * as THREE from 'three/webgpu'
import {
  Fn, If, color, instanceIndex, positionLocal, uniform, instancedArray,
  storage, struct, mix, smoothstep, vec3, vec4, float, uint, abs, pow,
  sign, normalWorld, mx_noise_float, atomicAdd, atomicStore, cos,
} from 'three/tsl'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import GUI from 'lil-gui'
import Stats from 'stats-gl'
import { FixedTimestep } from '/FixedTimestep.js'
import { BallPhysicsGPU } from '/BallPhysicsGPU.js'
import { SphereGridAO } from '/SphereGridAO.js'

// ─── Constants ───────────────────────────────────────────────────────────────

const SPHERE_COUNT = 4096 * 2 * 2 * 2 * 1.5
const SPHERE_RADIUS = 0.07
const SPHERE_DETAIL_NEAR = 8
const SPHERE_DETAIL_MIDDLE = 6
const SPHERE_DETAIL_FAR = 4
const BOUNDS = { x: 12, z: 12, y: 12 }

const params = {
  debug: false,
  gravity: -10,
  stiffness: 4000,
  damping: 10,
  friction: 0.4,
  restitution: 0.3,
  cohesion: 30,
  correctionStrength: 0.5,
  correctionDamping: 0.3,
  correctionPass: true,
  paused: false,
  visualLerp: 0.5,
  noiseAmplitude: 25,
  noiseFrequency: 0.4,
  noiseSpeed: 0.15,
  attractorHeight: 0.6,
  attractorRadius: 1.5,
  attractorStrength: 40,
  fov: 30,
  backgroundColor: '#0a0a0f',
  ballColor: '#0a0a0f',
  metalness: 0,
  materialType: 'standard',
  ambientType: 'discs',
  environmentIntensity: 0,
  lightIntensity: 0.7,
  roughness: 0.8,
  shadows: true,
  shadowType: 'vsm',
  shadowBias: -0.001,
  shadowNormalBias: 0.02,
  shadowMapSize: 1024,
  lightX: 5,
  lightY: 3,
  lightZ: -3,
  emissivePower: 4,
  emissiveEnabled: true,
  emissivePaused: false,
  emissiveColor1: '#FF4500',
  emissiveColor2: '#FFD700',
  emissiveIntensity: 2,
  emissiveAoIntensity: 0.4,
  emissiveAoRadius: 1.5,
  emissiveSpeed: 0.3,
  emissiveScale: 0.15,
  emissiveMin: -0.3,
  emissiveMax: 0.9,
  bounce: true,
  bounceIntensity: 0.2,
  bounceScale: 0.26,
  bouncePower: 4,
  ao: true,
  aoIntensity: 0.5,
  aoRadius: 0.3,
  culling: true,
  lodDistanceNear: 4,
  lodDistanceFar: 8,
  colliderRadius: 1,
  colliderStrength: 200,
  colliderDistance: -4.5,
  colliderY: 0.33,
  pointLightIntensity: 0.6,
  pointLightColor: '#FF8C00',
  pointLightRange: 0,
  pointLightDecay: 3.6,
  pointLightDistance: -3.28,
  pointLightY: 0.1,
  collider2Radius: 0.7,
  collider2Strength: 200,
  lightFadeIn: 0.3,
  lightFadeDelay: 1.2,
}

// ─── Renderer ────────────────────────────────────────────────────────────────

const renderer = new THREE.WebGPURenderer({ antialias: true })
renderer.toneMapping = THREE.AgXToneMapping
renderer.toneMappingExposure = 1.0
renderer.shadowMap.enabled = params.shadows
renderer.shadowMap.type = THREE.VSMShadowMap
const pixelRatio = window.devicePixelRatio
renderer.setPixelRatio(pixelRatio)
// Position behind React UI, pointer-events none so clicks pass through
renderer.domElement.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;z-index:0;pointer-events:none;'
renderer.setSize(window.innerWidth, window.innerHeight)
document.body.appendChild(renderer.domElement)
await renderer.init()

const stats = new Stats({ trackGPU: true, trackCPT: true })
stats.dom.style.display = 'none' // hidden by default
document.body.appendChild(stats.dom)
stats.init(renderer)

const scene = new THREE.Scene()
scene.background = new THREE.Color('#0a0a0f')

const camera = new THREE.PerspectiveCamera(params.fov, window.innerWidth / window.innerHeight, 0.01, 100)
camera.position.set(-5.5, 2.2, 6.7)
window.camera = camera

const debugOverlay = document.createElement('div')
debugOverlay.style.cssText = 'position:fixed;inset:0;z-index:10;display:none;'
document.body.appendChild(debugOverlay)

const controls = new OrbitControls(camera, debugOverlay)
controls.target.set(-0.92, 0.41, -0.09)
controls.enabled = false
controls.update()
window.controls = controls

// ─── Lights ──────────────────────────────────────────────────────────────────

const pmremGenerator = new THREE.PMREMGenerator(renderer)
const roomEnvTexture = pmremGenerator.fromScene(new RoomEnvironment()).texture

const discEnvScene = new THREE.Scene()
discEnvScene.background = new THREE.Color('#111111')
const discMaterial = new THREE.MeshBasicMaterial({ color: '#ffffff' })
const discGeometry = new THREE.CircleGeometry(10, 16)
const mainDisc = new THREE.Mesh(discGeometry, discMaterial)
mainDisc.position.set(12, 15, 0).normalize().multiplyScalar(10)
mainDisc.lookAt(0, 0, 0)
discEnvScene.add(mainDisc)
const discEnvTexture = pmremGenerator.fromScene(discEnvScene).texture

const ambientLight = new THREE.AmbientLight('#ffffff', params.environmentIntensity)

function applyAmbientType(type) {
  if (type === 'room') {
    scene.environment = roomEnvTexture
    scene.environmentIntensity = params.environmentIntensity
    scene.remove(ambientLight)
  } else if (type === 'discs') {
    scene.environment = discEnvTexture
    scene.environmentIntensity = params.environmentIntensity
    scene.remove(ambientLight)
  } else {
    scene.environment = null
    ambientLight.intensity = params.environmentIntensity
    scene.add(ambientLight)
  }
}
applyAmbientType(params.ambientType)

const rimLight = new THREE.DirectionalLight('#ffffff', 0)
rimLight.position.set(params.lightX, params.lightY, params.lightZ)
rimLight.castShadow = true
rimLight.shadow.mapSize.setScalar(params.shadowMapSize)
rimLight.shadow.bias = params.shadowBias
rimLight.shadow.normalBias = params.shadowNormalBias
rimLight.shadow.camera.near = 0.1
rimLight.shadow.camera.far = 30
rimLight.shadow.camera.left = -BOUNDS.x / 2
rimLight.shadow.camera.right = BOUNDS.x / 2
rimLight.shadow.camera.top = BOUNDS.z / 2
rimLight.shadow.camera.bottom = -BOUNDS.z / 2
scene.add(rimLight)

// ─── Mouse raycasting ─────────────────────────────────────────────────────────

const raycaster = new THREE.Raycaster()
const mouse = new THREE.Vector2()
const attractorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -params.attractorHeight)
const attractorPos = new THREE.Vector3(0, 0, 0)
let mouseOnGround = false

window.addEventListener('pointermove', (e) => {
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1
  raycaster.setFromCamera(mouse, camera)
  attractorPlane.constant = -params.attractorHeight
  const hit = raycaster.ray.intersectPlane(attractorPlane, attractorPos)
  mouseOnGround = hit !== null
})
window.addEventListener('mouseleave', () => { mouseOnGround = false })

// ─── Physics ─────────────────────────────────────────────────────────────────

const physics = new BallPhysicsGPU({
  renderer, count: SPHERE_COUNT, radius: SPHERE_RADIUS, bounds: BOUNDS,
  gravity: params.gravity, stiffness: params.stiffness, damping: params.damping,
  friction: params.friction, restitution: params.restitution, cohesion: params.cohesion,
  correctionStrength: params.correctionStrength, correctionDamping: params.correctionDamping,
})

const ao = new SphereGridAO({
  physics, count: SPHERE_COUNT, radius: SPHERE_RADIUS,
  intensity: params.aoIntensity, aoRadius: params.aoRadius,
})

// ─── Visual smoothing ─────────────────────────────────────────────────────────

const visualPositions = instancedArray(SPHERE_COUNT, 'vec3')
const visualLerpUniform = uniform(0.1)

const lerpVisualPositions = Fn(() => {
  const target = physics.positions.element(instanceIndex)
  const current = visualPositions.element(instanceIndex)
  visualPositions.element(instanceIndex).assign(mix(current, target, visualLerpUniform))
})().compute(SPHERE_COUNT)

async function snapVisualPositions() {
  visualLerpUniform.value = 1
  await renderer.computeAsync(lerpVisualPositions)
  visualLerpUniform.value = params.visualLerp
}

// ─── External forces ──────────────────────────────────────────────────────────

const noiseAmplitudeUniform = uniform(params.noiseAmplitude)
const noiseFrequencyUniform = uniform(params.noiseFrequency)
const noiseSpeedUniform = uniform(params.noiseSpeed)
const timeUniform = uniform(0)
const NOISE_TIME_OFFSET = 270
const NOISE_SCALE = 0.5
const NOISE_BIAS = 0.275

function noiseSamplePos(px, pz) {
  return vec3(px.mul(noiseFrequencyUniform), pz.mul(noiseFrequencyUniform), timeUniform.mul(noiseSpeedUniform).add(NOISE_TIME_OFFSET))
}
function sampleNoise(px, pz) {
  return mx_noise_float(noiseSamplePos(px, pz)).mul(NOISE_SCALE).add(NOISE_BIAS)
}

const attractorPosUniform = uniform(vec3(0, 0, 0))
const attractorRadiusUniform = uniform(params.attractorRadius)
const attractorStrengthUniform = uniform(params.attractorStrength)
const attractorActiveUniform = uniform(0)
const colliderPosUniform = uniform(vec3(0, 0, 0))
const colliderRadiusUniform = uniform(params.colliderRadius)
const colliderStrengthUniform = uniform(params.colliderStrength)
const collider2PosUniform = uniform(vec3(0, 0, 0))
const collider2RadiusUniform = uniform(params.collider2Radius)
const collider2StrengthUniform = uniform(params.collider2Strength)

const computeExternalForces = Fn(() => {
  const pos = physics.positions.element(instanceIndex)
  const extForce = physics.externalForces.element(instanceIndex)
  const noiseVal = sampleNoise(pos.x, pos.z)
  const force = vec3(0, noiseVal.mul(noiseAmplitudeUniform), 0).toVar()
  const toAttractor = attractorPosUniform.sub(pos).toVar()
  const dist = toAttractor.length()
  const falloff = dist.div(attractorRadiusUniform).clamp(0, 1).oneMinus().mul(attractorActiveUniform)
  force.addAssign(toAttractor.normalize().mul(attractorStrengthUniform).mul(falloff))
  const toCenter = pos.sub(colliderPosUniform).toVar()
  const centerDist = toCenter.length()
  const penetration = colliderRadiusUniform.sub(centerDist)
  If(penetration.greaterThan(0), () => {
    force.addAssign(toCenter.normalize().mul(penetration.mul(colliderStrengthUniform)))
  })
  const toCenter2 = pos.sub(collider2PosUniform).toVar()
  const centerDist2 = toCenter2.length()
  const penetration2 = collider2RadiusUniform.sub(centerDist2)
  If(penetration2.greaterThan(0), () => {
    force.addAssign(toCenter2.normalize().mul(penetration2.mul(collider2StrengthUniform)))
  })
  extForce.assign(force)
})().compute(SPHERE_COUNT)

// ─── Instance Culling ─────────────────────────────────────────────────────────

const boundingSphere = new THREE.Sphere(new THREE.Vector3(0, BOUNDS.y / 2, 0), Math.hypot(BOUNDS.x, BOUNDS.y, BOUNDS.z) / 2)
const sphereGeoNear = new THREE.SphereGeometry(SPHERE_RADIUS, SPHERE_DETAIL_NEAR, SPHERE_DETAIL_NEAR)
const sphereGeoMid = new THREE.SphereGeometry(SPHERE_RADIUS, SPHERE_DETAIL_MIDDLE, SPHERE_DETAIL_MIDDLE)
const sphereGeoFar = new THREE.SphereGeometry(SPHERE_RADIUS, SPHERE_DETAIL_FAR, SPHERE_DETAIL_FAR)
sphereGeoNear.boundingSphere = boundingSphere.clone()
sphereGeoMid.boundingSphere = boundingSphere.clone()
sphereGeoFar.boundingSphere = boundingSphere.clone()

const nearIndirect = new THREE.IndirectStorageBufferAttribute(new Uint32Array([sphereGeoNear.index.count, 0, 0, 0, 0]), 5)
const midIndirect = new THREE.IndirectStorageBufferAttribute(new Uint32Array([sphereGeoMid.index.count, 0, 0, 0, 0]), 5)
const farIndirect = new THREE.IndirectStorageBufferAttribute(new Uint32Array([sphereGeoFar.index.count, 0, 0, 0, 0]), 5)

const nearOutIdSSBO = new THREE.StorageBufferAttribute(new Uint32Array(SPHERE_COUNT), 1)
const midOutIdSSBO = new THREE.StorageBufferAttribute(new Uint32Array(SPHERE_COUNT), 1)
const farOutIdSSBO = new THREE.StorageBufferAttribute(new Uint32Array(SPHERE_COUNT), 1)
const nearOutIdNode = storage(nearOutIdSSBO, 'uint', SPHERE_COUNT)
const midOutIdNode = storage(midOutIdSSBO, 'uint', SPHERE_COUNT)
const farOutIdNode = storage(farOutIdSSBO, 'uint', SPHERE_COUNT)

const DrawIndexed = struct(
  { indexCount: 'uint', instanceCount: { type: 'uint', atomic: true }, firstIndex: 'uint', baseVertex: 'uint', firstInstance: 'uint' },
  'DrawIndexed',
)
const nearDrawStruct = storage(nearIndirect, DrawIndexed)
const midDrawStruct = storage(midIndirect, DrawIndexed)
const farDrawStruct = storage(farIndirect, DrawIndexed)

const cullCamView = uniform(new THREE.Matrix4())
const cullCamProj = uniform(new THREE.Matrix4())
const cullCamPos = uniform(new THREE.Vector3())
const cullingEnabledUniform = uniform(1)
const lodDistanceNearUniform = uniform(params.lodDistanceNear)
const lodDistanceFarUniform = uniform(params.lodDistanceFar)

const clearCulling = Fn(() => {
  atomicStore(nearDrawStruct.get('instanceCount'), uint(0))
  atomicStore(midDrawStruct.get('instanceCount'), uint(0))
  atomicStore(farDrawStruct.get('instanceCount'), uint(0))
})().compute(1)

const cullAndPack = Fn(() => {
  const idx = instanceIndex
  const pos = visualPositions.element(idx)
  const clipPos = cullCamProj.mul(cullCamView).mul(vec4(pos, 1)).toVar()
  const w = clipPos.w
  const rx = float(SPHERE_RADIUS).mul(cullCamProj.element(0).x)
  const ry = float(SPHERE_RADIUS).mul(cullCamProj.element(1).y)
  const rz = float(SPHERE_RADIUS).mul(cullCamProj.element(2).z.abs())
  const inFrustum = w.greaterThan(0)
    .and(clipPos.x.abs().lessThanEqual(w.add(rx)))
    .and(clipPos.y.abs().lessThanEqual(w.add(ry)))
    .and(clipPos.z.greaterThanEqual(rz.negate()))
    .and(clipPos.z.lessThanEqual(w.add(rz)))
  const visible = inFrustum.or(cullingEnabledUniform.equal(0))
  If(visible, () => {
    const dist = cullCamPos.sub(pos).length()
    If(dist.lessThan(lodDistanceNearUniform), () => {
      const slot = atomicAdd(nearDrawStruct.get('instanceCount'), uint(1))
      If(slot.lessThan(uint(SPHERE_COUNT)), () => { nearOutIdNode.element(slot).assign(uint(idx)) })
    }).Else(() => {
      If(dist.lessThan(lodDistanceFarUniform), () => {
        const slot = atomicAdd(midDrawStruct.get('instanceCount'), uint(1))
        If(slot.lessThan(uint(SPHERE_COUNT)), () => { midOutIdNode.element(slot).assign(uint(idx)) })
      }).Else(() => {
        const slot = atomicAdd(farDrawStruct.get('instanceCount'), uint(1))
        If(slot.lessThan(uint(SPHERE_COUNT)), () => { farOutIdNode.element(slot).assign(uint(idx)) })
      })
    })
  })
})().compute(SPHERE_COUNT)

sphereGeoNear.setIndirect(nearIndirect)
sphereGeoMid.setIndirect(midIndirect)
sphereGeoFar.setIndirect(farIndirect)

const nearRemappedIndex = nearOutIdNode.element(instanceIndex)
const midRemappedIndex = midOutIdNode.element(instanceIndex)
const farRemappedIndex = farOutIdNode.element(instanceIndex)

// ─── Material ─────────────────────────────────────────────────────────────────

const ballColorUniform = uniform(color(params.ballColor))
const roughnessUniform = uniform(params.roughness)
const metalnessUniform = uniform(params.metalness)
const emissiveColor1Uniform = uniform(color(params.emissiveColor1))
const emissiveColor2Uniform = uniform(color(params.emissiveColor2))
const emissiveIntensityUniform = uniform(params.emissiveIntensity)
const emissiveScaleUniform = uniform(params.emissiveScale)
const emissivePowerUniform = uniform(params.emissivePower)
const emissiveAoIntensityUniform = uniform(params.emissiveAoIntensity)
const emissiveAoRadiusUniform = uniform(params.emissiveAoRadius)
const emissiveMinUniform = uniform(params.emissiveMin)
const emissiveMaxUniform = uniform(params.emissiveMax)
const emissiveTimeUniform = uniform(0)
const bounceIntensityUniform = uniform(params.bounceIntensity)
const bounceScaleUniform = uniform(params.bounceScale)
const bouncePowerUniform = uniform(params.bouncePower)

const noiseDataBuffer = instancedArray(SPHERE_COUNT, 'vec4')
const computeNoiseData = Fn(() => {
  const pos = visualPositions.element(instanceIndex)
  const eps = float(0.1)
  const nVal = sampleNoise(pos.x, pos.z)
  const gradX = sampleNoise(pos.x.add(eps), pos.z).sub(sampleNoise(pos.x.sub(eps), pos.z))
  const gradZ = sampleNoise(pos.x, pos.z.add(eps)).sub(sampleNoise(pos.x, pos.z.sub(eps)))
  noiseDataBuffer.element(instanceIndex).assign(vec4(nVal, gradX, 0, gradZ))
})().compute(SPHERE_COUNT)

const bandCenter = cos(emissiveTimeUniform).mul(0.5).add(0.5)
  .mul(emissiveMaxUniform.sub(emissiveMinUniform)).add(emissiveMinUniform)

function createMaterialNodes(remappedIndex) {
  const instancePos = positionLocal.add(visualPositions.element(remappedIndex))
  const noiseData = noiseDataBuffer.element(remappedIndex)
  const noiseVal = noiseData.x
  const gradDir = vec3(noiseData.y, 0, noiseData.w).normalize().mul(sign(bandCenter.sub(noiseVal)))
  const bDistance = abs(noiseVal.sub(bandCenter)).div(emissiveScaleUniform).clamp(0, 1)
  const gColor = mix(emissiveColor2Uniform, emissiveColor1Uniform, smoothstep(0, 0.5, bDistance))
  const gAlpha = pow(smoothstep(1.0, 0.7, bDistance), emissivePowerUniform)
  const aoData = ao.aoBuffer.element(remappedIndex)
  const occDir = vec3(aoData.x, aoData.y, aoData.z)
  const occWeight = aoData.w
  const aoFacing = normalWorld.dot(occDir.normalize()).mul(0.5).add(0.5).mul(occWeight).mul(ao.intensityUniform)
  const aoNode = float(1.0).sub(aoFacing).clamp(0.0, 1.0)
  const hFactor = pow(normalWorld.dot(gradDir).mul(0.5).add(0.5), bouncePowerUniform)
  const bDist = abs(noiseVal.sub(bandCenter)).div(bounceScaleUniform).clamp(0, 1)
  const bProximity = smoothstep(1.0, 0.3, bDist)
  const bMask = gAlpha.oneMinus()
  const bounceNode = gColor.mul(bounceIntensityUniform).mul(bProximity).mul(hFactor).mul(bMask).mul(aoNode)
  const emissiveAoDarkening = float(1.0).sub(aoNode)
  const emissiveAo = float(1.0).sub(smoothstep(0, emissiveAoRadiusUniform, emissiveAoDarkening).mul(emissiveAoIntensityUniform)).clamp(0, 1)
  const emissiveNode = gColor.mul(emissiveIntensityUniform).mul(emissiveAo).mul(gAlpha).add(bounceNode)
  const aoColorNode = ballColorUniform.mul(aoNode)
  return { positionNode: instancePos, colorNode: aoColorNode, emissiveNode }
}

function createMaterials(remappedIndex) {
  const nodes = createMaterialNodes(remappedIndex)
  const lambert = new THREE.MeshLambertNodeMaterial()
  lambert.positionNode = nodes.positionNode
  lambert.colorNode = nodes.colorNode
  lambert.emissiveNode = nodes.emissiveNode
  const standard = new THREE.MeshStandardNodeMaterial()
  standard.positionNode = nodes.positionNode
  standard.colorNode = nodes.colorNode
  standard.emissiveNode = nodes.emissiveNode
  standard.roughnessNode = roughnessUniform
  standard.metalnessNode = metalnessUniform
  return { lambert, standard }
}

const nearMaterials = createMaterials(nearRemappedIndex)
const midMaterials = createMaterials(midRemappedIndex)
const farMaterials = createMaterials(farRemappedIndex)

const sphereMeshNear = new THREE.InstancedMesh(sphereGeoNear, nearMaterials[params.materialType], SPHERE_COUNT)
sphereMeshNear.castShadow = true
sphereMeshNear.receiveShadow = true
scene.add(sphereMeshNear)
const sphereMeshMid = new THREE.InstancedMesh(sphereGeoMid, midMaterials[params.materialType], SPHERE_COUNT)
sphereMeshMid.castShadow = true
sphereMeshMid.receiveShadow = true
scene.add(sphereMeshMid)
const sphereMeshFar = new THREE.InstancedMesh(sphereGeoFar, farMaterials[params.materialType], SPHERE_COUNT)
sphereMeshFar.castShadow = true
sphereMeshFar.receiveShadow = true
scene.add(sphereMeshFar)

// ─── Collider + point light ───────────────────────────────────────────────────

const cameraDir = new THREE.Vector3().subVectors(controls.target, camera.position).normalize()
const colliderPos = new THREE.Vector3().copy(controls.target).addScaledVector(cameraDir, params.colliderDistance)

const pointLight = new THREE.PointLight('#FF8C00', 0, params.pointLightRange, params.pointLightDecay)
pointLight.position.copy(colliderPos)
scene.add(pointLight)

function updateCollider2() {
  collider2PosUniform.value.copy(pointLight.position)
  collider2RadiusUniform.value = params.collider2Radius
  collider2StrengthUniform.value = params.collider2Strength
}

function updateCenterCollider() {
  colliderPos.copy(controls.target).addScaledVector(cameraDir, params.colliderDistance)
  colliderPos.y += params.colliderY
  colliderPosUniform.value.copy(colliderPos)
  colliderRadiusUniform.value = params.colliderRadius
  colliderStrengthUniform.value = params.colliderStrength
}

function updateCenterLight() {
  pointLight.position.copy(controls.target).addScaledVector(cameraDir, params.pointLightDistance)
  pointLight.position.y += params.pointLightY
  updateCollider2()
}
updateCenterCollider()
updateCenterLight()

// ─── Init ─────────────────────────────────────────────────────────────────────

const fixedTimestep = new FixedTimestep({ dt: 1 / 120, maxSteps: 6 })

await physics.init()
await snapVisualPositions()
await renderer.compileAsync(scene, camera)

let emissiveTime = 0
let prevTimestamp = 0
let elapsedTime = 0

renderer.setAnimationLoop(async (timestamp) => {
  const dt = (timestamp - prevTimestamp) / 1000
  prevTimestamp = timestamp
  elapsedTime += dt

  const fadeElapsed = elapsedTime - params.lightFadeDelay
  if (fadeElapsed < 0) {
    rimLight.intensity = 0
    pointLight.intensity = 0
  } else if (fadeElapsed < params.lightFadeIn) {
    const t = fadeElapsed / params.lightFadeIn
    rimLight.intensity = params.lightIntensity * t
    pointLight.intensity = params.pointLightIntensity * t
  } else {
    rimLight.intensity = params.lightIntensity
    pointLight.intensity = params.pointLightIntensity
  }

  const steps = params.paused ? 0 : fixedTimestep.update(timestamp)
  if (steps > 0) {
    physics.gravityUniform.value = params.gravity
    physics.stiffnessUniform.value = params.stiffness
    physics.dampingUniform.value = params.damping
    physics.frictionUniform.value = params.friction
    physics.restitutionUniform.value = params.restitution
    physics.cohesionUniform.value = params.cohesion
    physics.correctionStrengthUniform.value = params.correctionStrength
    physics.correctionDampingUniform.value = params.correctionDamping
    noiseAmplitudeUniform.value = params.noiseAmplitude
    noiseFrequencyUniform.value = params.noiseFrequency
    noiseSpeedUniform.value = params.noiseSpeed
    timeUniform.value = timestamp / 1000
    attractorRadiusUniform.value = params.attractorRadius
    attractorStrengthUniform.value = params.attractorStrength
    attractorActiveUniform.value = mouseOnGround ? 1 : 0
    attractorPosUniform.value.copy(attractorPos)
    renderer.compute(computeExternalForces)
    for (let i = 0; i < steps; i++) {
      physics.compute(fixedTimestep.dt, { correctionPass: params.correctionPass })
    }
  }

  ao.intensityUniform.value = params.ao ? params.aoIntensity : 0
  ao.aoRadiusUniform.value = params.aoRadius
  if (params.ao) ao.update(renderer)

  visualLerpUniform.value = params.visualLerp
  renderer.compute(lerpVisualPositions)
  renderer.compute(computeNoiseData)

  cullingEnabledUniform.value = params.culling ? 1 : 0
  lodDistanceNearUniform.value = params.lodDistanceNear
  lodDistanceFarUniform.value = params.lodDistanceFar
  cullCamView.value.copy(camera.matrixWorldInverse)
  cullCamProj.value.copy(camera.projectionMatrix)
  cullCamPos.value.copy(camera.position)
  renderer.compute(clearCulling)
  renderer.compute(cullAndPack)

  controls.update()

  emissiveIntensityUniform.value = params.emissiveEnabled ? params.emissiveIntensity : 0
  emissiveScaleUniform.value = params.emissiveScale
  emissivePowerUniform.value = params.emissivePower
  emissiveAoIntensityUniform.value = params.emissiveAoIntensity
  emissiveAoRadiusUniform.value = params.emissiveAoRadius
  emissiveMinUniform.value = params.emissiveMin
  emissiveMaxUniform.value = params.emissiveMax
  if (!params.emissivePaused && fadeElapsed >= 0) emissiveTime += dt * params.emissiveSpeed
  emissiveTimeUniform.value = emissiveTime

  bounceIntensityUniform.value = params.bounce ? params.bounceIntensity : 0
  bounceScaleUniform.value = params.bounceScale
  bouncePowerUniform.value = params.bouncePower

  renderer.render(scene, camera)
  stats.update()
})

// ─── Resize ───────────────────────────────────────────────────────────────────

const onResize = () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
}
window.addEventListener('resize', onResize)

// ─── Cleanup (called on React unmount) ────────────────────────────────────────

window.__calspots_cleanup = () => {
  renderer.setAnimationLoop(null)
  renderer.domElement.remove()
  debugOverlay.remove()
  stats.dom.remove()
  window.removeEventListener('resize', onResize)
  window.__calspots_running = false
  delete window.__calspots_cleanup
}
