const T = THREE,
  $ = (id) => document.getElementById(id),
  PI = Math.PI
const renderer = new T.WebGLRenderer({
  canvas: $('view'),
  alpha: true,
  antialias: !matchMedia('(pointer: coarse)').matches,
})
renderer.toneMapping = T.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.15
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(65, 1, 0.025, 310)
const materials = new Map(),
  cube = new T.BoxGeometry(),
  tube = new T.CylinderGeometry(1, 1, 1, 24),
  plane = new T.PlaneGeometry(),
  pine = new T.ConeGeometry(1, 1, 7)
function mat(c) {
  if (typeof c === 'object') return c
  if (!materials.has(c))
    materials.set(
      c,
      c[0] === '!'
        ? new T.MeshBasicMaterial({ color: c.slice(1) })
        : new T.MeshLambertMaterial({ color: c }),
    )
  return materials.get(c)
}
function place(p, o, x = 0, y = 0, z = 0) {
  p.add(o)
  o.position.set(x, y, z)
  return o
}
function group(p, x, y, z) {
  return place(p, new T.Group(), x, y, z)
}
function mesh(p, g, c, x, y, z, w = 1, h = 1, d = 1) {
  const m = place(p, new T.Mesh(g, mat(c)), x, y, z)
  m.scale.set(w, h, d)
  return m
}
function box(p, c, x, y, z, w, h, d) {
  return mesh(p, cube, c, x, y, z, w, h, d)
}
function disc(p, c, x, y, z, r, d) {
  const m = mesh(p, tube, c, x, y, z, r, d, r)
  m.rotation.x = PI / 2
  return m
}
function print(p, text, color, x, y, z, w, h, bg = null) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = Math.round((512 * h) / w)
  const ctx = canvas.getContext('2d')
  if (bg) {
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, 512, canvas.height)
  }
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = 'bold ' + canvas.height * 0.72 + 'px Arial'
  ctx.fillStyle = color
  ctx.shadowColor = color
  ctx.shadowBlur = 8
  ctx.fillText(text, 256, canvas.height / 2, 480)
  const map = new T.CanvasTexture(canvas)
  const m = mesh(
    p,
    plane,
    new T.MeshBasicMaterial({ map, toneMapped: false, transparent: true }),
    x,
    y,
    z,
    w,
    h,
    1,
  )
  return m
}
const sky = place(scene, new T.HemisphereLight(0xd9eaff, 0x818ca6, 1)),
  sun = place(scene, new T.DirectionalLight(0xfff5e6, 1), 4, 7, -4)
const fill = place(scene, new T.DirectionalLight(0x89bdff, 0.65), -4, 3, 6)
const studio = group(scene),
  vehicle = group(scene),
  body = new T.MeshPhongMaterial({ shininess: 65, specular: 0x888888 })
const black = '#12171f',
  glass = '#243544',
  metal = '#8595a6',
  white = '!#fff6ce',
  red = '!#ff4033'
mesh(studio, tube, '#202936', 0, -0.095, 0, 3.06, 0.18, 3.06)
for (const r of [2.86, 3.02])
  mesh(
    studio,
    new T.TorusGeometry(r, 0.012, 5, 96),
    '!#738495',
    0,
    0,
    0,
  ).rotation.x = PI / 2
const shadow = mesh(studio, tube, '#090b0f', 0, 0.001, 0, 1.25, 0.003, 2.35)
function clearcoatMap() {
  const sides = []
  for (let face = 0; face < 6; face++) {
    const tile = document.createElement('canvas')
    tile.width = tile.height = 128
    const brush = tile.getContext('2d'),
      skyline = brush.createLinearGradient(0, 0, 0, 128)
    skyline.addColorStop(0, '#354563')
    skyline.addColorStop(0.34, '#c6d9ef')
    skyline.addColorStop(0.48, '#1b202f')
    skyline.addColorStop(0.54, '#f7bd87')
    skyline.addColorStop(0.6, '#313449')
    skyline.addColorStop(1, '#10131d')
    brush.fillStyle = face === 2 ? '#96a9c9' : face === 3 ? '#222a37' : skyline
    brush.fillRect(0, 0, 128, 128)
    if (face !== 2 && face !== 3)
      for (let k = 0; k < 6; k++) {
        brush.fillStyle = '#ffd59c'
        brush.fillRect(k * 23 + 2, 52, 2, 14)
      }
    sides.push(tile)
  }
  const env = new T.CubeTexture(sides)
  env.needsUpdate = true
  return env
}
const env = clearcoatMap()
const windowGlass = new T.MeshPhongMaterial({
  color: 0x102139,
  envMap: env,
  combine: T.MixOperation,
  reflectivity: 0.116,
  shininess: 110,
  specular: 0x9bb1c4,
})
body.envMap = env
body.combine = T.AddOperation
body.reflectivity = 0.075
const tailLens = new T.MeshBasicMaterial({ color: 0xff2020, toneMapped: false })
const tireSets = []
function rearDetails(p, index, W, L, H, end, roofEnd, belt) {
  const hatch = end > L - 0.39
  const spoilerZ = hatch ? roofEnd + 0.09 : L - 0.13
  const spoilerY = hatch ? H + 0.072 : belt + 0.134
  const wing = box(p, body, 0, spoilerY, spoilerZ, W * 1.93, 0.052, 0.22)
  wing.rotation.x = 0.13
  box(p, black, 0, spoilerY - 0.023, spoilerZ + 0.114, W * 1.94, 0.034, 0.035)
  box(p, tailLens, 0, spoilerY - 0.032, spoilerZ + 0.135, 0.46, 0.016, 0.015)
  for (const side of [-1, 1]) {
    box(
      p,
      black,
      side * W * 0.65,
      spoilerY - 0.059,
      spoilerZ,
      0.063,
      0.118,
      0.13,
    )
    box(p, black, side * 0.619, belt - 0.195, L + 0.054, 0.426, 0.216, 0.038)
    box(p, tailLens, side * 0.62, belt - 0.157, L + 0.078, 0.352, 0.053, 0.021)
    box(p, tailLens, side * 0.766, belt - 0.197, L + 0.078, 0.064, 0.141, 0.021)
    box(
      p,
      '!#ffa753',
      side * 0.526,
      belt - 0.242,
      L + 0.08,
      0.146,
      0.039,
      0.018,
    )
    box(p, metal, side * 0.65, 0.402, L + 0.127, 0.205, 0.018, 0.024)
    box(p, black, side * 0.6, 0.306, L + 0.06, 0.28, 0.1, 0.14)
  }
  box(p, black, 0, belt - 0.21, L + 0.055, 0.744, 0.24, 0.02)
  print(
    p,
    'AI  2026  KI',
    '#081122',
    0,
    belt - 0.226,
    L + 0.072,
    0.58,
    0.149,
    '#e2e8eb',
  )
  box(p, '!#137fe8', -0.269, belt - 0.207, L + 0.077, 0.039, 0.078, 0.005)
  box(p, '!#fdcd41', -0.269, belt - 0.265, L + 0.077, 0.039, 0.038, 0.005)
  print(p, 'Б', '#d7dbe4', 0, belt - 0.064, L + 0.069, 0.11, 0.107)
  for (let i = 1; i < 8; i++) {
    const q = i / 8
    box(
      p,
      '#303647',
      0,
      belt + q * (H - belt - 0.055),
      end * (1 - q) + roofEnd * q + 0.042,
      W * 1.62,
      0.005,
      0.006,
    )
  }
  const tip = disc(p, metal, -0.54, 0.267, L + 0.109, 0.073, 0.21)
  disc(p, black, tip.position.x, tip.position.y, L + 0.22, 0.056, 0.023)
}

const models = [
  ['ВАЗ-2109', 'FWD', 2.46, 4.02, 1.4, 1.91],
  ['Daewoo Lanos', 'FWD', 2.52, 4.24, 1.43, 1.48],
  ['VW Passat B5', 'FWD', 2.7, 4.67, 1.46, 1.58],
  ['Skoda Octavia', 'FWD', 2.51, 4.51, 1.46, 1.85],
  ['BMW E39', 'RWD', 2.83, 4.78, 1.43, 1.56],
  ['Renault Logan', 'FWD', 2.63, 4.35, 1.55, 1.52],
  ['Mitsubishi Lancer IX', 'FWD', 2.6, 4.48, 1.44, 1.49],
  ['Mercedes Sprinter', 'RWD', 3.67, 5.9, 2.52, 2.88],
  ['Позашляховик 4x4', 'AWD', 2.75, 4.6, 1.91, 2.21],
  ['Ралійний корч', 'AWD', 2.49, 4.15, 1.39, 1.97],
]
const fleet = [],
  front = []
function car(index) {
  if (fleet[index]) return fleet[index]
  const [, drive, base, len, H, end] = models[index],
    L = len / 2,
    W = index === 7 ? 1 : 0.88,
    R = index >= 7 && index !== 9 ? 0.41 : 0.342
  tireSets[index] = []
  const p = group(vehicle),
    belt = H > 1.8 ? 1.17 : 0.94,
    roofFront = index === 7 ? -1.48 : -0.44,
    roofEnd = end - (index >= 7 && index !== 9 ? 0.13 : 0.52)
  function shell(points, width, c, bevel) {
    const shape = new T.Shape(points.map(([z, y]) => new T.Vector2(z, y)))
    const geom = new T.ExtrudeGeometry(shape, {
      depth: width * 2,
      bevelSegments: 2,
      bevelSize: bevel,
      bevelThickness: bevel,
    })
    const part = mesh(p, geom, c, width, 0, 0)
    part.rotation.y = -PI / 2
  }
  shell(
    [
      [-L, 0.39],
      [-L, belt - 0.18],
      [-L + 0.15, belt - 0.09],
      [-1, belt],
      [L - 0.1, belt],
      [L, belt - 0.12],
      [L, 0.37],
      [L - 0.18, 0.26],
      [-L + 0.16, 0.26],
    ],
    W - 0.055,
    body,
    0.046,
  )
  shell(
    [
      [-1.2, belt],
      [roofFront, H - 0.06],
      [roofEnd, H - 0.06],
      [end, belt],
    ],
    W - 0.124,
    windowGlass,
    0.035,
  )
  box(
    p,
    body,
    0,
    H,
    (roofEnd + roofFront) / 2,
    2 * W - 0.18,
    0.06,
    roofEnd - roofFront + 0.14,
  )
  for (const s of [-1, 1]) {
    for (const [z, t] of [
      [-1.2, roofFront],
      [0.34, 0.34],
      [end, roofEnd],
    ]) {
      const pillar = box(
        p,
        z === 0.34 ? black : body,
        s * (W - 0.087),
        (H + belt) / 2,
        (z + t) / 2,
        0.066,
        Math.hypot(H - belt, t - z),
        z === end ? 0.15 : 0.06,
      )
      pillar.rotation.x = Math.atan2(t - z, H - belt)
    }
    box(p, black, s * (W - 0.003), 0.49, 0, 0.025, 0.055, len - 0.18)
    box(p, black, s * (W - 0.003), belt, 0.32, 0.02, 0.024, 2.84)
    box(p, body, s * (W + 0.06), belt + 0.075, -0.96, 0.23, 0.115, 0.16)
    box(p, metal, s * (W + 0.06), belt + 0.075, -0.875, 0.19, 0.08, 0.01)
    for (const z of [0.23, 1.14]) {
      box(p, black, s * W, belt - 0.13, z, 0.036, 0.04, 0.17)
      box(p, '#363943', s * W, belt - 0.28, z + 0.13, 0.008, 0.54, 0.012)
    }
    for (const t of [-1, 1]) {
      const hub = group(p, s * (W - 0.064), R, (t * base) / 2)
      const rolling = group(hub)
      tireSets[index].push(rolling)
      const wheel = group(rolling)
      if (t === -1) front.push(hub)
      wheel.rotation.z = PI / 2
      function rim(c, y, r, h) {
        mesh(wheel, tube, c, 0, -s * y, 0, r, h, r)
      }
      rim(black, 0, R, 0.25)
      rim(metal, 0.13, R * 0.71, 0.02)
      rim('#242a30', 0.146, R * 0.62, 0.018)
      for (let j = 0; j < 6; j++)
        box(
          wheel,
          '#b5bec8',
          0,
          -s * 0.165,
          0,
          0.052,
          0.018,
          R * 1.24,
        ).rotation.y = (j * PI) / 6
      rim(black, 0.18, 0.067, 0.03)
    }
    box(p, black, s * 0.56, belt - 0.247, -L - 0.05, 0.53, 0.205, 0.04)
    box(p, white, s * 0.54, belt - 0.24, -L - 0.074, 0.39, 0.14, 0.018)
    box(p, '!#ffaf32', s * 0.79, belt - 0.24, -L - 0.075, 0.083, 0.14, 0.02)
  }
  for (const t of [-1, 1])
    box(p, black, 0, 0.43, t * (L + 0.04), W * 2, 0.15, 0.14)
  box(p, black, 0, belt - 0.25, -L - 0.05, 0.63, 0.2, 0.03)
  for (let j = 0; j < 4; j++)
    box(p, metal, 0, belt - 0.32 + j * 0.043, -L - 0.07, 0.61, 0.009, 0.01)
  print(
    p,
    'AI  2026  KI',
    '#162032',
    0,
    0.44,
    -L - 0.12,
    0.49,
    0.115,
    '#ffffff',
  ).rotation.y = PI
  rearDetails(p, index, W, L, H, end, roofEnd, belt)
  fleet[index] = p
  return p
}
const world = group(scene),
  chunks = [],
  gates = []
function onRoad(o, d, lane = 0, y = 0) {
  const a = heading(d)
  o.position.set(
    coordinate(routeX, d) + lane * Math.cos(a),
    y,
    coordinate(routeZ, d) + lane * Math.sin(a),
  )
  o.rotation.y = -a
  return o
}
const snowColor = '#b6c9e0',
  amber = '!#ffda92'
const colors = [
  '#55edff',
  '#ff8039',
  '#78bcff',
  '#ffbc68',
  '#ffe047',
  '#ff8ade',
  '#99ff72',
  '#ff6262',
  '#ffda4b',
]
function batch(chunk) {
  const sets = new Map()
  for (const m of chunk.children) {
    if (
      m.isInstancedMesh ||
      !m.isMesh ||
      m.geometry === plane ||
      m.material.isShaderMaterial
    )
      continue
    const key = m.geometry.id + '-' + m.material.id
    if (!sets.has(key)) sets.set(key, [])
    sets.get(key).push(m)
  }
  for (const list of sets.values()) {
    if (list.length < 2) continue
    const a = new T.InstancedMesh(
      list[0].geometry,
      list[0].material,
      list.length,
    )
    list.forEach((m, i) => {
      m.updateMatrix()
      a.setMatrixAt(i, m.matrix)
      chunk.remove(m)
    })
    chunk.add(a)
  }
}
const lightOrigin = new T.Vector2(),
  lightDirection = new T.Vector2()
const asphalt = document.createElement('canvas')
asphalt.width = 512
asphalt.height = 512
const grit = asphalt.getContext('2d'),
  pixels = grit.createImageData(512, 512)
for (let y = 0; y < 512; y++)
  for (let x = 0; x < 512; x++) {
    const offset = Math.abs((x - 256) / 32)
    const rut = Math.abs(
      Math.abs(offset - 3 + 0.077 * Math.sin((y * PI) / 128)) - 0.87,
    )
    const snowDepth = Math.min(1, Math.max(0, (offset - 4.85) * 0.85))
    let c =
      86 +
      snowDepth * 80 +
      Math.random() * 51 +
      5 * Math.sin(x * 7) +
      8 * Math.sin(x * 0.71 + y * 0.016)
    if (rut < 0.35) c -= (57 + Math.random() * 20) * (1 - (rut * rut) / 0.123)
    if (offset > 4.75)
      c += 17 * Math.sin(x * 0.254 + y * 0.044) + Math.random() * 21
    if (rut < 0.22 && (y + Math.round(rut * 15)) % 7 === 0) c += 23
    if ((offset < 0.09 && y < 224) || Math.abs(offset - 5.55) < 0.065) c += 72
    const index = (y * 512 + x) * 4
    pixels.data[index] = pixels.data[index + 1] = pixels.data[index + 2] = c
    pixels.data[index + 3] = 255
  }
grit.putImageData(pixels, 0, 0)
const tracks = new T.CanvasTexture(asphalt)
tracks.wrapS = tracks.wrapT = T.RepeatWrapping
tracks.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())
const roadUniforms = {
  origin: { value: lightOrigin },
  forward: { value: lightDirection },
  lamp: { value: 1 },
  tracks: { value: tracks },
}
const pavement = new T.ShaderMaterial({
  uniforms: roadUniforms,
  side: T.DoubleSide,
  vertexShader: `
varying vec2 at;
varying vec2 roadUV;
void main(){
 at=position.xz;
 roadUV=uv;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`,
  fragmentShader: `
uniform vec2 origin,forward;
uniform sampler2D tracks;
uniform float lamp;
varying vec2 at;
varying vec2 roadUV;
void main(){
 vec2 delta=at-origin;
 float z=dot(delta,forward);
 float side=abs(dot(delta,vec2(-forward.y,forward.x)));
 float light=1.-smoothstep(1.2+z*.16,3.8+z*.39,side);
 light*=smoothstep(0.,3.,z)*(1.-smoothstep(7.,lamp>1.5?74.:38.,z))*step(.5,lamp);
 float street=exp(-.013*pow(abs(mod(roadUV.y*16.+20.,40.)-20.),2.));
 vec3 base=vec3(.17,.205,.29)+vec3(.34,.19,.08)*street+vec3(1.31,1.12,.85)*light;
 float snow=texture2D(tracks,roadUV).r;
 float icy=smoothstep(.20,.41,abs(roadUV.x-.5));
 float lampPhase=mod(roadUV.y*16.+10.,40.)-20.;
 float spec=exp(-.016*lampPhase*lampPhase)*exp(-65.*pow(abs(abs(roadUV.x-.5)-.32),2.));
 float breakup=texture2D(tracks,roadUV*vec2(2.1,5.4)).r;
 base+=vec3(1.,.62,.28)*spec*clamp(breakup*1.15,.05,.92);
 base+=icy*vec3(.09,.21,.34)*(.3+breakup);
 base+=vec3(.17,.18,.19)*step(.74,snow);
 gl_FragColor=vec4(mix(base*snow,vec3(.049,.075,.139),smoothstep(65.,235.,length(delta))),1.);
}`,
})
function ribbon(chunk, start) {
  const coords = [],
    uv = [],
    indices = []
  const begin = start === 0 ? -16 : start
  for (let d = begin; d <= start + 200; d++) {
    const a = heading(d)
    for (const s of [-1, 1]) {
      coords.push(
        (d < 0 ? 0 : routeX[d]) + s * 8 * Math.cos(a),
        0,
        (d < 0 ? -d : routeZ[d]) + s * 8 * Math.sin(a),
      )
      uv.push((s + 1) / 2, d / 16)
    }
    const n = (d - begin) * 2
    if (n) indices.push(n - 2, n - 1, n, n, n - 1, n + 1)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  mesh(chunk, geo, pavement, 0, 0, 0)
}

function surfaceMap(paint, repeatX, repeatY) {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 512
  const ctx = tile.getContext('2d')
  paint(ctx)
  const map = new T.CanvasTexture(tile)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(repeatX, repeatY)
  map.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())
  return map
}
const masonry = surfaceMap(
  (ctx) => {
    ctx.fillStyle = '#f4f5fa'
    ctx.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 19000; i++) {
      ctx.fillStyle = i % 2 ? '#554b4721' : '#37353815'
      ctx.fillRect(
        Math.random() * 512,
        Math.random() * 512,
        Math.random() * 2,
        Math.random() * 4,
      )
    }
    for (let y = 0; y < 512; y += 128) {
      const shade = ctx.createLinearGradient(0, y, 0, y + 128)
      shade.addColorStop(0, '#1b1a2480')
      shade.addColorStop(0.17, '#1113210f')
      shade.addColorStop(1, '#ffffff08')
      ctx.fillStyle = shade
      ctx.fillRect(0, y, 512, 128)
      ctx.fillStyle = '#383c48'
      ctx.fillRect(0, y, 512, 2)
      for (let x = 0; x < 512; x += 128) {
        ctx.fillStyle = '#3f435160'
        ctx.fillRect(x, y, 2, 128)
        ctx.fillStyle = '#ffffffaa'
        ctx.fillRect(x + 2, y, 1, 128)
        for (let j = 0; j < 6; j++) {
          ctx.fillStyle = '#181b2616'
          ctx.fillRect(
            x + Math.random() * 120,
            y + 1,
            1 + Math.random() * 3,
            Math.random() * 65,
          )
        }
      }
    }
  },
  1,
  1,
)
const powder = surfaceMap(
  (ctx) => {
    ctx.fillStyle = '#b4c7e4'
    ctx.fillRect(0, 0, 512, 512)
    for (let j = 0; j < 4200; j++) {
      const x = Math.random() * 512,
        y = Math.random() * 512
      ctx.fillStyle = j % 3 ? '#566b9228' : '#ffffff57'
      ctx.beginPath()
      ctx.ellipse(x, y, Math.random() * 10, Math.random() * 2, 0, 0, 6.283)
      ctx.fill()
    }
  },
  4,
  1,
)
const snowBank = new T.MeshLambertMaterial({ map: powder, emissive: 0x172337 })
const architecture = new T.MeshBasicMaterial({
  map: masonry,
  vertexColors: true,
  side: T.DoubleSide,
  toneMapped: false,
})
const buildings = {}
for (const [name, [xyz, colors, faces]] of Object.entries(cityData)) {
  const positions = [],
    tints = []
  for (let i = 0; i < faces.length; i += 4) {
    const tint = new T.Color(colors[faces[i + 3]])
    for (let k = 0; k < 3; k++) {
      const index = 3 * faces[i + k]
      positions.push(
        xyz[index] * 0.01,
        xyz[index + 1] * 0.01,
        xyz[index + 2] * 0.01,
      )
      tints.push(tint.r, tint.g, tint.b)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.computeVertexNormals()
  const uv = []
  const normal = geo.attributes.normal
  for (let i = 0; i < normal.count; i++) {
    const side = Math.abs(normal.getX(i)) > 0.6
    const top = Math.abs(normal.getY(i)) > 0.6
    const bright = tints[i * 3] > 0.53
    if (bright) uv.push(0.37, 0.36)
    else
      uv.push(
        positions[i * 3 + (side ? 2 : 0)] / 12,
        positions[i * 3 + (top ? 2 : 1)] / 12,
      )
    const shade = 0.75 + normal.getY(i) * 0.22 + normal.getZ(i) * 0.14
    for (let k = 0; k < 3; k++) tints[3 * i + k] *= shade
  }
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setAttribute('color', new T.Float32BufferAttribute(tints, 3))
  buildings[name] = geo
  delete cityData[name]
}
function landmark(p, name, x, z, rotation = 0, size = 1) {
  const model = mesh(
    p,
    buildings[name],
    architecture,
    x,
    0,
    z,
    size,
    size,
    size,
  )
  model.rotation.y = rotation
  return model
}
function blockSide(p, d, x, s, curve) {
  const park = (d >= 400 && d <= 480) || (d >= 1000 && d <= 1080)
  const forest = d >= 1480 && d < 4240
  const service = [1700, 2630, 3680].some((at) => Math.abs(d - at) < 50)
  if (forest && service && s === 1) {
    if (d === 1700 || d === 2630 || d === 3680) {
      landmark(p, 'station', x + 23, -d, -0.5)
      box(p, '#384155', x + 25, 0.001, -d, 32, 0.02, 46)
      box(p, '#143a64', x + 11, 3, -d + 13, 3.5, 6, 0.28)
      print(p, 'АЗС', '#92ecff', x + 11, 5, -d + 13.2, 3, 1.25, '#0f2f58')
      print(p, '95   58.90', '#fff1ad', x + 11, 3.7, -d + 13.2, 3, 0.8)
      print(p, 'ДП   56.40', '#a4ffaf', x + 11, 2.8, -d + 13.2, 3, 0.8)
    }
    return
  }
  if (forest || park || curve) {
    for (let j = 0; j < (forest ? 3 : 2); j++) {
      const X = x + s * (14 + j * 7 + Math.sin(d) * 2)
      landmark(
        p,
        'spruce',
        X,
        -d + Math.cos(d + j) * 4,
        d * 0.07 + j,
        0.58 + Math.abs(Math.cos(37 * j + d)) * 0.76,
      )
    }
    if (park && d % 20 === 0) {
      box(p, black, x + s * 11, 1.65, -d, 0.1, 3.3, 0.1)
      disc(p, amber, x + s * 11, 3.4, -d, 0.33, 0.52)
    }
    return
  }
  if (d % 30 === 0 && !(s === -1 && d > 80 && d < 150)) {
    const tall = d >= 5600 || Math.sin(d * s * 0.12) > 0.52
    landmark(
      p,
      tall ? 'tower' : 'residence',
      x + s * (39 + Math.sin(d * 0.04) * 6),
      -d,
      -s * 1.26,
      0.91,
    )
  }
  if (d % 100 === 0 && d > 0) {
    landmark(p, 'shelter', x + s * 11, -d, (-s * PI) / 2)
    box(p, metal, x + s * 9.3, 1.5, -d + 3, 0.08, 3, 0.08)
    print(p, 'BUS', '#ffffff', x + s * 9.3, 3, -d + 3, 1.15, 0.89, '#1659a7')
  }
  if (d % 100 === 70 && s === 1) {
    landmark(p, 'spruce', x + 13, -d, 0, 0.88)
    landmark(p, 'spruce', x + 17, -d + 5, 0, 0.61)
  }
  if (d % 100 === 30 && s === 1 && d < 600 && Math.floor(d / 100) % 2 === 0) {
    landmark(p, 'diner', x + 18, -d, -0.46, 0.83)
    print(
      p,
      'КАВА',
      '#ffdda4',
      x + 15.76,
      3.84,
      -d + 4.52,
      5,
      1.18,
      '#251818',
    ).rotation.y = -0.46
  }
}
function attraction(p, d, x) {
  const i = Math.floor(d / 100),
    s = i === 9 || i === 13 ? -1 : i % 2 ? 1 : -1
  if (i === 13) {
    box(p, metal, x - 8, 3, -d, 0.15, 6, 0.15)
    print(p, 'КИЇВ →', '#fff', x - 8, 5.56, -d + 0.1, 5, 1.7, '#13477e')
    return
  }
  const name =
    i === 0
      ? 'terminal'
      : i === 4 || i === 10
        ? 'park'
        : i === 7 || i === 8
          ? 'diner'
          : i === 11
            ? 'residence'
            : 'shop'
  const angle = -s * (i === 0 ? 0.2 : 0.42),
    X = x + s * (i === 0 ? 28 : 18)
  const depthOffset = i === 0 ? -79 : 0
  landmark(p, name, X, -d + depthOffset, angle)
  const depth = i === 0 ? 13.1 : i === 11 ? 8.5 : name === 'park' ? 0.49 : 5.87
  const width = i === 0 ? 15 : i === 11 ? 17 : 10.7
  const y = i === 0 ? 7.58 : i === 11 ? 3.68 : name === 'park' ? 5.6 : 4.68
  print(
    p,
    signs[i],
    colors[i % 9],
    X + Math.sin(angle) * depth,
    y,
    -d + depthOffset + Math.cos(angle) * depth,
    width,
    i === 0 ? 3.2 : 1.54,
    '#111723',
  ).rotation.y = angle
}

function district(start) {
  const p = group(world),
    river = start >= 4800 && start < 5600
  chunks.push(p)
  const bounds = (p.userData.bounds = new T.Box3())
  const point = new T.Vector3()
  for (let d = start; d < start + 200; d += 10) {
    const x = routeX[d],
      a = heading(d),
      first = p.children.length
    bounds.expandByPoint(point.set(x, 0, routeZ[d]))
    const curve = Math.abs(heading(d + 5) - heading(d - 5)) > 0.01
    box(
      p,
      river ? '#254560' : snowColor,
      x,
      river ? -5 : -0.32 - 0.003 * Math.cos(d),
      -d,
      river ? 650 : 160,
      0.5,
      curve ? 26 : 10.05,
    )
    function strip(c, lane, y, w, h, len = 10.36) {
      const m = box(p, c, x + lane, y, -d, w, h, len)
      if (curve && len > 10) m.scale.z = 12.1
      return m
    }
    for (const s of [-1, 1]) {
      if (curve && d % 20 === 0) {
        const outside = heading(d + 5) > heading(d - 5) ? -1 : 1
        if (s === outside) {
          box(p, black, x + s * 7.85, 1.27, -d, 0.095, 2.4, 0.095)
          print(
            p,
            s === 1 ? '❮' : '❯',
            '#ffdd85',
            x + s * 7.85,
            1.85,
            -d + 0.09,
            1.1,
            1.22,
            '#a52d22',
          )
        }
      }
      strip(snowBank, s * 7.79, 0.11, 0.93, 0.36)
      if (!river)
        strip(
          snowBank,
          s * 7.46,
          0.055,
          0.89,
          0.19 + 0.08 * Math.sin(d * 0.54),
        ).rotation.z = s * 0.22
      if (d % 40 === 0) {
        box(p, metal, x + s * 7.9, 3.6, -d, 0.14, 7.2, 0.14)
        box(p, metal, x + s * 7, 7, -d, 2.1, 0.14, 0.14)
        box(p, amber, x + s * 6.2, 6.88, -d, 0.69, 0.14, 0.42)
      }
      if (river) {
        strip(metal, s * 8, 1, 0.15, 0.16)
        if (d % 100 === 0 && s === 1) landmark(p, 'pylon', x, -d)
        if (d % 40 === 0)
          box(p, '!#79caff', x + s * 8, 1.1, -d, 0.25, 0.24, 0.35)
        continue
      }
      blockSide(p, d, x, s, curve)
    }
    if (d % 100 === 40 && d < 1400) attraction(p, d, x)
    for (let k = first; k < p.children.length; k++) {
      const m = p.children[k],
        dx = m.position.x - x,
        dz = m.position.z + d
      m.position.x = x + dx * Math.cos(a) - dz * Math.sin(a)
      m.position.z = routeZ[d] + dx * Math.sin(a) + dz * Math.cos(a)
      m.rotateOnWorldAxis(upAxis, -a)
    }
  }
  bounds.expandByScalar(60)
  batch(p)
  ribbon(p, start)
  p.updateMatrixWorld(true)
  p.traverse((o) => (o.matrixAutoUpdate = false))
}
const upAxis = new T.Vector3(0, 1, 0)
for (let d = 0; d < 6000; d += 200) district(d)
for (const s of [-1, 1]) {
  const base = onRoad(group(world), bridgeAt, s * 7.6, 1)
  const pivot = group(base)
  gates.push(pivot)
  for (let j = 0; j < 10; j++)
    box(
      pivot,
      j % 2 ? red : white,
      -s * (j + 0.5) * 0.76,
      0,
      0,
      0.76,
      0.18,
      0.18,
    )
}
const flakes = new Float32Array(3600)
for (let i = 0; i < flakes.length; i++) flakes[i] = Math.random() * 50 - 25
const snowGeo = new T.BufferGeometry()
snowGeo.setAttribute('position', new T.BufferAttribute(flakes, 3))
const dot = document.createElement('canvas')
dot.width = dot.height = 32
const dc = dot.getContext('2d'),
  fade = dc.createRadialGradient(16, 16, 0, 16, 16, 16)
fade.addColorStop(0, 'white')
fade.addColorStop(0.36, '#ffffffaa')
fade.addColorStop(1, '#ffffff00')
dc.fillStyle = fade
dc.fillRect(0, 0, 32, 32)
const snow = place(
  world,
  new T.Points(
    snowGeo,
    new T.PointsMaterial({
      color: 0xf6fcff,
      size: 0.069,
      map: new T.CanvasTexture(dot),
      transparent: true,
      depthWrite: false,
    }),
  ),
)
const fog = new T.FogExp2(0x0d1427, 0.009),
  night = new T.Color(0x0d1427)
const rig = group(scene),
  beam = place(rig, new T.SpotLight(0xffdfb6, 3, 85, 0.48, 0.65), 0, 0.86, -1.9)
beam.target = group(rig, 0, -1, -23)
const lampPass = { value: 0 }
const crossing = { value: 0 }
function upholstered(base, shine, roughness) {
  return new T.ShaderMaterial({
    uniforms: {
      pigment: { value: new T.Color(base) },
      shine: { value: shine },
      roughness: { value: roughness },
      lampPass,
      crossing,
    },
    vertexShader: `
 varying vec3 n,eye,local;
 void main(){
   local=position;
   n=normalize(normalMatrix*normal);
   vec4 projected=modelViewMatrix*vec4(position,1.);
   eye=-projected.xyz;
   gl_Position=projectionMatrix*projected;
 }`,
    fragmentShader: `
 varying vec3 n,eye,local;
 uniform vec3 pigment;
 uniform float shine,roughness,lampPass,crossing;
 void main(){
   vec3 N=normalize(n),V=normalize(eye);
   vec3 lightDir=normalize(vec3(eye.x*3.,.68,-.42+lampPass*.7));
   float warm=max(0.,dot(N,lightDir));
   float edge=pow(1.-clamp(dot(N,V),0.,1.),2.);
   float cool=max(0.,dot(N,normalize(vec3(.64,1.,-.64))));
   float spec=pow(max(0.,dot(N,normalize(V+lightDir))),roughness);
   float noise=fract(sin(dot(floor(local*1700.),vec3(4.74,13.42,8.1)))*328.14)-.5;
   vec3 amb=vec3(.17,.17,.23)+vec3(.06,.075,.1)*max(0.,N.y);
   vec3 orange=vec3(1.,.59,.27);
   vec3 color=pigment*(amb+orange*(.33+.63*lampPass)*warm+noise*.041);
   color+=shine*(spec*orange*(.25+lampPass)+edge*(warm*.47*orange+cool*vec3(.12,.2,.32)));
   color+=vec3(.53,.68,.91)*crossing*(.22*cool+spec*.45);
   gl_FragColor=vec4(color,1.);
 }`,
  })
}
const leather = upholstered(0x452c23, 0.36, 28)
const graphite = upholstered(0x282734, 0.23, 42)
const brushed = upholstered(0x626672, 0.5, 55)
const sleeve = upholstered(0x242734, 0.09, 8)
const skin = upholstered(0xc37e5d, 0.21, 13)
const handGeometry = new T.BufferGeometry()
handGeometry.setAttribute(
  'position',
  new T.Float32BufferAttribute(gripData[0], 3),
)
handGeometry.scale(0.0001, 0.0001, 0.0001)
handGeometry.setIndex(gripData[1])
handGeometry.computeVertexNormals()
function softBox(parent, material, x, y, z, w, h, d, r) {
  const shape = new T.Shape()
  const a = w / 2,
    b = h / 2
  shape.moveTo(-a + r, -b)
  shape.lineTo(a - r, -b)
  shape.quadraticCurveTo(a, -b, a, -b + r)
  shape.lineTo(a, b - r)
  shape.quadraticCurveTo(a, b, a - r, b)
  shape.lineTo(-a + r, b)
  shape.quadraticCurveTo(-a, b, -a, b - r)
  shape.lineTo(-a, -b + r)
  shape.quadraticCurveTo(-a, -b, -a + r, -b)
  const bevel = Math.min(0.004, r * 0.33)
  const geom = new T.ExtrudeGeometry(shape, {
    depth: d,
    curveSegments: 5,
    bevelSegments: 3,
    bevelSize: bevel,
    bevelThickness: bevel,
  })
  return mesh(parent, geom, material, x, y, z - d * 0.5)
}

const driverSeat = -0.37,
  lookRight = 0.147
const cab = group(camera),
  hood = box(camera, body, 0, -0.59, -1.36, 2.4, 0.13, 1.55)
scene.add(camera)
const trim = new T.MeshBasicMaterial({ transparent: true, opacity: 0.64 })
box(cab, black, -driverSeat, -0.432, -0.86, 1.64, 0.54, 0.54)
softBox(cab, graphite, -driverSeat, -0.164, -0.84, 1.65, 0.07, 0.48, 0.03)
box(cab, trim, 0.66, -0.247, -0.577, 0.56, 0.0015, 0.008)
softBox(cab, graphite, 0.63, -0.32, -0.594, 0.49, 0.128, 0.037, 0.014)
softBox(cab, brushed, 0.6, -0.283, -0.57, 0.105, 0.009, 0.006, 0.003)
softBox(cab, graphite, -0.397, -0.319, -0.395, 0.07, 0.285, 0.74, 0.027)
box(cab, trim, -0.359, -0.233, -0.393, 0.004, 0.002, 0.65)
box(cab, brushed, -0.352, -0.265, -0.411, 0.009, 0.021, 0.14).rotation.x = 0.09
softBox(cab, graphite, -0.248, -0.186, -0.609, 0.125, 0.091, 0.058, 0.011)
for (let i = 0; i < 7; i++)
  box(cab, brushed, -0.25, -0.161 - i * 0.008, -0.573, 0.106, 0.002, 0.009)
softBox(cab, leather, 0.296, -0.272, -0.6, 0.201, 0.268, 0.054, 0.021)
softBox(cab, graphite, 0.296, -0.276, -0.561, 0.192, 0.24, 0.023, 0.014)
for (let i = 0; i < 7; i++)
  box(cab, brushed, 0.3, -0.159 - i * 0.007, -0.547, 0.164, 0.002, 0.009)
box(cab, black, 0.3, -0.182, -0.538, 0.006, 0.059, 0.01)
print(
  cab,
  'A/C     •     21°C     AUTO',
  '#ffc164',
  0.294,
  -0.264,
  -0.536,
  0.138,
  0.018,
  '#151013',
)

for (const s of [-1, 1]) {
  box(
    cab,
    black,
    s * 0.763 - driverSeat,
    0.035,
    -0.94,
    0.076,
    1.45,
    0.045,
  ).rotation.z = s * 0.38
}
function gauge(x, r, max, step, caption) {
  const y = -0.125
  const face = document.createElement('canvas')
  face.width = face.height = 384
  const c = face.getContext('2d')
  c.translate(192, 192)
  const ring = c.createRadialGradient(0, 0, 65, 0, 0, 189)
  ring.addColorStop(0, '#141417')
  ring.addColorStop(0.88, '#221911')
  ring.addColorStop(0.95, '#9b825a')
  ring.addColorStop(1, '#0c0d12')
  c.fillStyle = ring
  c.beginPath()
  c.arc(0, 0, 190, 0, 2 * PI)
  c.fill()
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = 'bold 27px Arial'
  c.shadowBlur = 8
  c.shadowColor = '#ffab46'
  for (let j = 0; j <= (max / step) * 5; j++) {
    const a = -2.28 + (4.56 * j * step) / (5 * max)
    c.save()
    c.rotate(a)
    c.fillStyle = j * step > max * 4.4 ? '#fe5828' : '#fff3c4'
    c.fillRect(-2, -166, j % 5 ? 3 : 6, j % 5 ? 11 : 23)
    c.restore()
    if (j % 5 === 0) {
      c.fillStyle = '#fff0cb'
      c.fillText(String((j * step) / 5), 120 * Math.sin(a), -120 * Math.cos(a))
    }
  }
  c.font = 'bold 19px Arial'
  c.fillText(caption, 0, 74)
  const dial = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(face),
    transparent: true,
  })
  mesh(cab, plane, dial, x, y, -0.593, r * 2, r * 2, 1)
  const needle = group(cab, x, y, -0.582)
  box(needle, white, 0, 0.37 * r, 0, 0.002, 0.84 * r, 0.002)
  disc(needle, black, 0, 0, 0.003, 0.006, 0.005)
  return needle
}
const speedNeedle = gauge(0, 0.055, 220, 20, 'КМ/ГОД')
const rpmNeedle = gauge(-0.101, 0.041, 8, 1, '× 1000')
gauge(0.101, 0.041, 100, 20, 'ПАЛЬНЕ').rotation.z = -0.92
softBox(cab, graphite, 0, -0.157, -0.648, 0.327, 0.192, 0.067, 0.071)
for (let i = 0; i < 7; i++) {
  box(cab, black, 0.22 + i * 0.025, -0.231, -0.538, 0.023, 0.027, 0.014)
  box(
    cab,
    i === 3 ? red : white,
    0.22 + i * 0.025,
    -0.231,
    -0.527,
    0.007,
    0.0014,
    0.003,
  )
}
print(cab, '△', '#ff5635', 0.295, -0.229, -0.519, 0.025, 0.024)
print(cab, 'БРОВАРЧАНИ', '#cc7a43', 0.49, -0.224, -0.566, 0.172, 0.023)
for (let i = 0; i < 2; i++) {
  disc(cab, metal, 0.24 + i * 0.108, -0.301, -0.54, 0.023, 0.012)
  disc(cab, black, 0.24 + i * 0.108, -0.301, -0.53, 0.018, 0.012)
}
box(cab, black, 0.21, 0.515, -0.94, 4.1, 0.49, 0.1)

batch(cab)
const wheel = group(cab, 0, -0.169, -0.49)
wheel.scale.setScalar(0.76)
mesh(wheel, new T.TorusGeometry(0.18, 0.018, 14, 64), leather)
mesh(wheel, new T.TorusGeometry(0.164, 0.001, 6, 96), brushed, 0, 0, 0.009)
box(wheel, trim, 0, 0.181, 0.018, 0.006, 0.03, 0.001)
for (const sign of [-1, 1]) {
  const branch = softBox(
    wheel,
    graphite,
    sign * 0.115,
    -0.011,
    0,
    0.124,
    0.047,
    0.022,
    0.014,
  )
  branch.rotation.z = sign * 0.17
  softBox(
    wheel,
    brushed,
    sign * 0.112,
    -0.035,
    0.011,
    0.103,
    0.006,
    0.006,
    0.002,
  ).rotation.z = sign * 0.17
  for (let j = 0; j < 3; j++)
    box(
      wheel,
      '!#aa956d',
      sign * (0.098 + j * 0.014),
      -0.006,
      0.016,
      0.006,
      0.0013,
      0.001,
    )
  softBox(
    wheel,
    graphite,
    sign * 0.053,
    -0.112,
    -0.004,
    0.026,
    0.123,
    0.02,
    0.009,
  ).rotation.z = sign * 0.34
}
softBox(wheel, graphite, 0, -0.014, 0, 0.177, 0.126, 0.053, 0.046)
mesh(
  wheel,
  new T.TorusGeometry(0.033, 0.0023, 8, 48),
  brushed,
  0,
  0.012,
  0.033,
  1.18,
  0.83,
  1,
)
print(wheel, 'Б', '#dfcfa9', 0, 0.012, 0.034, 0.045, 0.045)
print(wheel, 'AIRBAG', '#847476', 0, -0.048, 0.034, 0.044, 0.009)
const arms = []
for (const s of [-1, 1]) {
  const hand = group(wheel, s * 0.166, 0.064, 0.002)
  mesh(hand, handGeometry, skin, 0, 0, 0, s, 1, 1)
  const arm = mesh(
    cab,
    new T.CylinderGeometry(0.72, 1.27, 1, 20),
    sleeve,
    0,
    0,
    0,
    0.036,
    1,
    0.036,
  )
  arms.push({
    hand,
    wrist: new T.Vector3(0.016 * s, -0.054, 0.038),
    arm,
    base: new T.Vector3(s * 0.28, -0.4, -0.21),
    end: new T.Vector3(),
  })
  if (s < 0) {
    box(hand, graphite, -0.018, -0.052, 0.037, 0.051, 0.034, 0.049)
    disc(hand, brushed, -0.018, -0.052, 0.066, 0.026, 0.012)
    disc(hand, black, -0.018, -0.052, 0.074, 0.022, 0.01)
    for (let j = 0; j < 12; j++) {
      const a = (j * PI) / 6
      box(
        hand,
        white,
        -0.018 + Math.sin(a) * 0.018,
        -0.053 + Math.cos(a) * 0.018,
        0.08,
        0.0015,
        0.003,
        0.002,
      ).rotation.z = -a
    }
    box(hand, white, -0.018, -0.045, 0.081, 0.003, 0.015, 0.003)
  }
}
const up = new T.Vector3(0, 1, 0),
  delta = new T.Vector3()
const flakesTrail = new Float32Array(420 * 6)
const streakGeometry = new T.BufferGeometry()
streakGeometry.setAttribute(
  'position',
  new T.BufferAttribute(flakesTrail, 3).setUsage(T.DynamicDrawUsage),
)
const streaks = place(
  cab,
  new T.LineSegments(
    streakGeometry,
    new T.LineBasicMaterial({
      color: 0xfff3dd,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    }),
  ),
)
streaks.frustumCulled = false
function snowStreaks(speed, weather) {
  streaks.visible = weather === 0 && speed > 12
  if (!streaks.visible) return
  for (let i = 0; i < flakesTrail.length; i += 6) {
    const x = Math.random() * 2.3 - 1.15,
      y = Math.random() * 0.47 - 0.155
    const length = ((0.003 + Math.random() * 0.018) * speed) / 105
    flakesTrail[i] = x
    flakesTrail[i + 1] = y
    flakesTrail[i + 2] = -1.01
    flakesTrail[i + 3] = x * (1 + length)
    flakesTrail[i + 4] = y * (1 + length) - 0.002
    flakesTrail[i + 5] = -1.01
  }
  streakGeometry.attributes.position.needsUpdate = true
}
const blades = []
for (const x of [-0.395, 0.34]) {
  const pivot = group(cab, x, -0.169, -1)
  box(pivot, black, 0, 0.39, 0, 0.007, 0.78, 0.018)
  box(pivot, graphite, 0, 0.54, 0.01, 0.014, 0.47, 0.006)
  blades.push(pivot)
}
const pane = document.createElement('canvas')
pane.width = 768
pane.height = 432
const wet = pane.getContext('2d'),
  texture = new T.CanvasTexture(pane)
texture.generateMipmaps = false
texture.minFilter = T.LinearFilter
const windshield = mesh(
  cab,
  plane,
  new T.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
  }),
  0,
  0,
  -1.02,
  2.4,
  1.35,
  1,
)
function glassUpdate(angle, weather, active) {
  if (weather === 2) {
    windshield.visible = false
    return
  }
  windshield.visible = true
  wet.globalCompositeOperation = 'destination-out'
  wet.fillStyle = 'rgba(0,0,0,.009)'
  wet.fillRect(0, 0, 768, 432)
  wet.globalCompositeOperation = 'source-over'
  wet.fillStyle = weather ? '#b8dfff54' : '#faffff97'
  for (let i = 0; i < 14; i++) {
    wet.beginPath()
    wet.ellipse(
      Math.random() * 768,
      Math.random() * 432,
      0.81,
      weather ? 2.4 : 1.08,
      0,
      0,
      PI * 2,
    )
    wet.fill()
    const dx = Math.random() * 768,
      dy = Math.random() * 432
    wet.beginPath()
    wet.ellipse(dx, dy, 1.45, 0.88, 0, 0, PI)
    wet.strokeStyle = '#e2f5ff97'
    wet.lineWidth = 0.58
    wet.stroke()
  }
  if (active) {
    wet.globalCompositeOperation = 'destination-out'
    for (let x = 260; x <= 491; x += 231) {
      wet.beginPath()
      wet.moveTo(x, 272)
      wet.arc(x, 272, 250, -1.57 - angle - 0.39, -1.57 - angle + 0.39)
      wet.fill()
    }
    wet.globalCompositeOperation = 'source-over'
  }
  texture.needsUpdate = true
}
const frustum = new T.Frustum(),
  clipMatrix = new T.Matrix4()
function cull(cam) {
  cam.updateMatrixWorld()
  clipMatrix.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)
  frustum.setFromProjectionMatrix(clipMatrix)
  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i]
    chunk.visible =
      Math.abs(i * 200 + 100 - distance) < (fast ? 320 : 420) &&
      frustum.intersectsBox(chunk.userData.bounds)
  }
}
function utility(p, c) {
  const truck = group(p)
  box(truck, c, 0, 0.73, 0, 2, 0.83, 4.4)
  box(truck, glass, 0, 1.37, 0.15, 1.86, 0.66, 2.4)
  box(truck, c, 0, 1.74, 0.15, 1.94, 0.12, 2.57)
  for (const s of [-1, 1]) {
    box(truck, red, 0.73 * s, 0.8, 2.22, 0.41, 0.16, 0.06)
    for (const t of [-1, 1])
      mesh(truck, tube, black, s, 0.41, t * 1.48, 0.41, 0.25, 0.41).rotation.z =
        PI / 2
  }
  return truck
}
const patrol = onRoad(utility(world, '#eef4ff'), 4785)
patrol.rotation.y += PI / 2
box(patrol, '!#1652cc', -1.01, 0.81, 0, 0.05, 0.34, 4.36)
const badge = print(patrol, 'ПАТРУЛЬ', '#ffffff', -1.045, 0.81, 0, 2.8, 0.33)
badge.rotation.y = -PI / 2
const flashBlue = box(patrol, '!#2686ff', 0, 2.03, 0.43, 0.68, 0.5, 0.85)
const flashRed = box(patrol, red, 0, 2.03, -0.43, 0.68, 0.5, 0.85)
const checkpoint = group(world),
  wreck = group(world),
  plow = utility(world, '#f38a28'),
  icePatch = group(world)
for (let i = 0; i < 8; i++)
  box(checkpoint, i % 2 ? red : white, i * 0.7 - 2.45, 0.88, 0, 0.7, 0.44, 0.28)
for (const x of [-2, 2]) box(checkpoint, metal, x, 0.5, 0, 0.15, 1, 0.14)
utility(wreck, '#a63325').rotation.y = 0.68
const second = utility(wreck, '#aec3db')
second.position.z = -4
second.rotation.y = -0.54
box(plow, '#ffc447', 0, 0.48, -2.66, 3.55, 0.92, 0.26).rotation.y = 0.18
box(plow, amber, 0, 1.98, 0, 0.4, 0.4, 0.4)
box(
  icePatch,
  new T.MeshBasicMaterial({
    color: 0x83bfee,
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
  }),
  0,
  0.024,
  0,
  11.2,
  0.016,
  84,
)
const props = [checkpoint, wreck, plow, icePatch]
const traffic = []
const glowMap = new T.CanvasTexture(dot)
function halo(parent, color, x, y, z, w, h) {
  const sprite = place(
    parent,
    new T.Sprite(
      new T.SpriteMaterial({
        map: glowMap,
        color,
        transparent: true,
        opacity: 0.47,
        toneMapped: false,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    ),
    x,
    y,
    z,
  )
  sprite.scale.set(w, h, 1)
  return sprite
}
for (let i = 0; i < 3; i++) {
  const source = car([0, 2, 4][i])
  source.visible = false
  const auto = source.clone()
  world.add(auto)
  const paint = new T.MeshPhongMaterial({
    color: [0xc6a878, 0x546577, 0x813423][i],
    shininess: 62,
  })
  auto.traverse((m) => {
    if (m.material === body) m.material = paint
  })
  batch(auto)
  const length = models[[0, 2, 4][i]][3] / 2
  traffic.push(auto)
  const shadow = mesh(
    auto,
    plane,
    new T.MeshBasicMaterial({
      map: glowMap,
      color: 0x000000,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    }),
    0,
    0.05,
    0,
    4.8,
    7.8,
    1,
  )
  shadow.rotation.x = -PI / 2
  for (const x of [-0.73, 0.73]) {
    const lightTrail = mesh(
      auto,
      plane,
      new T.MeshBasicMaterial({
        map: glowMap,
        color: 0xff4024,
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
      x,
      0.038,
      3.7,
      0.9,
      5,
      1,
    )
    lightTrail.rotation.x = -PI / 2
  }
  for (const s of [-1, 1]) {
    halo(auto, 0xffedbe, s * 0.73, 0.72, -length - 0.22, 7, 3.6)
    halo(auto, 0xff2716, s * 0.73, 0.76, length + 0.13, 1.8, 1.1)
  }
}
const lampGlows = []
for (let i = 0; i < 14; i++)
  lampGlows.push(halo(world, 0xff9c45, 0, 0, 0, 8.4, 8.4))
const moon = disc(world, '!#e8f3ff', 0, 0, 0, 2.45, 0.1)
moon.material = new T.MeshBasicMaterial({ color: 0xfafcff, fog: false })
const moonHalo = halo(world, 0x6198ff, 0, 0, 0, 46, 46)
moonHalo.material.fog = false
function updateLights(x, z) {
  for (let i = 0; i < lampGlows.length; i++) {
    const d = Math.floor(distance / 40) * 40 + Math.floor(i / 2) * 40
    const lamp = lampGlows[i]
    lamp.visible = d < 6000
    if (lamp.visible) onRoad(lamp, d, i % 2 ? 6.2 : -6.2, 6.78)
  }
  moon.position.set(x + 15, 28, z - 167)
  moonHalo.position.copy(moon.position)
}
const followLight = place(rig, new T.PointLight(0xffdbac, 1, 9), -2, 4.2, 2.6)
const cones = group(rig)
const mistBeam = new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: T.AdditiveBlending,
  side: T.BackSide,
  uniforms: { opacity: { value: 0.1 } },
  vertexShader: `
 varying vec2 vUv;
 void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,
  fragmentShader: `
 uniform float opacity;
 varying vec2 vUv;
 void main(){
  float strength=opacity*pow(vUv.y,2.)*(.6+.4*sin(vUv.x*6.283));
  gl_FragColor=vec4(1.,.84,.56,strength);
 }`,
})
for (const side of [-1, 1]) {
  const ray = mesh(
    cones,
    new T.CylinderGeometry(0.16, 5.4, 1, 36, 1, true),
    mistBeam,
    side * 0.75,
    0,
    -0.5,
  )
  ray.rotation.x = PI / 2
  ray.scale.z = 0.34
}
const rearGlow = group(vehicle)
const contact = mesh(
  rearGlow,
  plane,
  new T.MeshBasicMaterial({
    map: glowMap,
    color: 0x010204,
    transparent: true,
    opacity: 1,
    depthWrite: false,
  }),
  0,
  0.036,
  0,
  4.7,
  8.2,
  1,
)
contact.rotation.x = -PI / 2
const backLights = []
for (const side of [-1, 1]) {
  const flare = halo(rearGlow, 0xff1d0a, side * 0.62, 0.8, 2.4, 1.38, 0.58)
  flare.material.toneMapped = false
  const reflection = mesh(
    rearGlow,
    plane,
    new T.MeshBasicMaterial({
      map: glowMap,
      color: 0xff2515,
      opacity: 0.41,
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
    side * 0.65,
    0.046,
    3,
    1.43,
    3.9,
    1,
  )
  reflection.rotation.x = -PI / 2
  backLights.push({ flare, reflection })
}
const vaporGeo = new T.BufferGeometry(),
  puffs = new Float32Array(22 * 3),
  ages = new Float32Array(22)
for (let i = 0; i < ages.length; i++) ages[i] = i / ages.length
vaporGeo.setAttribute(
  'position',
  new T.BufferAttribute(puffs, 3).setUsage(T.DynamicDrawUsage),
)
vaporGeo.setAttribute(
  'age',
  new T.BufferAttribute(ages, 1).setUsage(T.DynamicDrawUsage),
)
const exhaust = place(
  rearGlow,
  new T.Points(
    vaporGeo,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { scale: { value: 300 } },
      vertexShader: `
 attribute float age;
 uniform float scale;
 varying float strength;
 void main(){
  vec4 local=modelViewMatrix*vec4(position,1.);
  strength=(1.-age)*.045;
  gl_Position=projectionMatrix*local;
  gl_PointSize=clamp(scale*(.18+age*.85)/max(.1,-local.z),1.,140.);
 }`,
      fragmentShader: `
 varying float strength;
 void main(){
  float mask=1.-smoothstep(.02,.5,length(gl_PointCoord-.5));
  gl_FragColor=vec4(.85,.88,1.,strength*mask);
 }`,
    }),
  ),
)
exhaust.frustumCulled = false
function updateExterior(dt, light) {
  const len = models[data.car][3] / 2
  const braking = keys.has('Space') || keys.has('KeyS') || keys.has('ArrowDown')
  const belt = models[data.car][4] > 1.8 ? 1.17 : 0.94
  tailLens.color.set(braking ? 0xff5040 : 0xeb0e08)
  followLight.intensity =
    view === 2
      ? 0.26 + 0.41 * Math.pow(Math.cos((distance * PI) / 40), 12)
      : 0.18
  rearGlow.visible = view === 2
  cones.visible = light > 0
  cones.position.set(0, belt - 0.25, -len)
  cones.scale.z = light === 1 ? 20 : 35
  mistBeam.uniforms.opacity = light === 1 ? 0.085 : 0.145
  if (view !== 2) return
  for (let i = 0; i < 2; i++) {
    const lamp = backLights[i]
    lamp.flare.position.z = len + 0.15
    lamp.flare.position.y = belt - 0.175
    lamp.flare.material.opacity = braking ? 0.94 : 0.62
    lamp.reflection.position.z = len + 1.02
    lamp.reflection.material.opacity = braking ? 0.65 : 0.32
  }
  exhaust.material.uniforms.scale.value = renderer.domElement.height
  for (let i = 0; i < ages.length; i++) {
    const age = (ages[i] = (ages[i] + dt * (0.86 + speed * 0.021)) % 1)
    const drift = Math.sin(i * 3.1 + age * 6)
    puffs[i * 3] = -0.54 + age * 0.17 * drift
    puffs[i * 3 + 1] = 0.267 + age * (0.38 + 0.14 * Math.cos(i))
    puffs[i * 3 + 2] = len + 0.24 + age * (0.66 + Math.min(1.9, speed * 0.02))
  }
  vaporGeo.attributes.position.needsUpdate = true
  vaporGeo.attributes.age.needsUpdate = true
}
