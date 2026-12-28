const T = THREE,
  $ = (id) => document.getElementById(id),
  PI = Math.PI
const renderer = new T.WebGLRenderer({
  canvas: $('view'),
  alpha: true,
  antialias: !matchMedia('(pointer: coarse)').matches,
})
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
    new T.MeshBasicMaterial({ map, transparent: true }),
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
    glass,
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
      const wheel = group(p, s * (W - 0.064), R, (t * base) / 2)
      if (t === -1) front.push(wheel)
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
    box(p, red, s * 0.62, belt - 0.19, L + 0.05, 0.37, 0.19, 0.03)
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
  if (index === 9) box(p, black, 0, 1.31, L, 1.9, 0.08, 0.3)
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
    if (!m.isMesh || m.geometry === plane) continue
    const key = m.geometry.id + '-' + m.material.id
    if (!sets.has(key)) sets.set(key, [])
    sets.get(key).push(m)
  }
  for (const list of sets.values()) {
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
    const rut = Math.abs(Math.abs(offset - 3) - 0.87)
    const snowDepth = Math.min(1, Math.max(0, (offset - 4.85) * 0.85))
    let c =
      118 +
      snowDepth * 80 +
      Math.random() * 39 +
      5 * Math.sin(x * 7) +
      8 * Math.sin(x * 0.71 + y * 0.016)
    if (rut < 0.26) c -= 65 * (1 - (rut * rut) / 0.068)
    if ((offset < 0.09 && y < 224) || Math.abs(offset - 5.55) < 0.065) c += 72
    const index = (y * 512 + x) * 4
    pixels.data[index] = pixels.data[index + 1] = pixels.data[index + 2] = c
    pixels.data[index + 3] = 255
  }
grit.putImageData(pixels, 0, 0)
const tracks = new T.CanvasTexture(asphalt)
tracks.wrapT = T.RepeatWrapping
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
 gl_FragColor=vec4(mix(base*snow,vec3(.049,.075,.139),smoothstep(65.,235.,length(delta))),1.);
}`,
})
function ribbon(chunk, start) {
  const coords = [],
    uv = [],
    indices = []
  for (let d = start; d <= start + 200; d++) {
    const a = heading(d)
    for (const s of [-1, 1]) {
      coords.push(
        routeX[d] + s * 8 * Math.cos(a),
        0,
        routeZ[d] + s * 8 * Math.sin(a),
      )
      uv.push((s + 1) / 2, d / 16)
    }
    const n = (d - start) * 2
    if (n) indices.push(n - 2, n - 1, n, n, n - 1, n + 1)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  mesh(chunk, geo, pavement, 0, 0, 0)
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
      river ? -5 : -0.31,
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
      strip(snowColor, s * 8, 0.17, 0.52, 0.34)
      if (d % 40 === 0) {
        box(p, metal, x + s * 7.9, 3.6, -d, 0.14, 7.2, 0.14)
        box(p, metal, x + s * 7, 7, -d, 2.1, 0.14, 0.14)
        box(p, amber, x + s * 6.2, 6.88, -d, 0.69, 0.14, 0.42)
      }
      if (river) {
        strip(metal, s * 8, 1, 0.15, 0.16)
        if (d % 100 === 0) {
          box(p, metal, x + s * 8, 10, -d, 1, 30, 1)
          box(p, red, x + s * 8, 25, -d, 1.1, 0.4, 1.1)
          box(p, metal, x, 19, -d, 17, 1, 1)
        }
        box(
          p,
          snowColor,
          x + s * 8,
          12 - Math.abs((d % 100) - 50) * 0.24,
          -d,
          0.18,
          0.18,
          15.8,
        ).rotation.x = (d % 100 < 50 ? -1 : 1) * 0.88
        continue
      }
      if (
        (d >= 1480 && d < 4240) ||
        (((d >= 400 && d < 500) || (d >= 1000 && d < 1100)) && s === 1)
      ) {
        for (let j = 0; j < 6; j++) {
          const z = -d + Math.sin(j * 43 + d) * 5,
            X = x + s * (13 + j * 7 + Math.cos(d + j) * 4),
            h = 5 + 3 * Math.sin(j + d)
          box(p, '#4a3e39', X, h * 0.38, z, 0.42, h * 0.76, 0.42)
          mesh(p, pine, '#21414a', X, h * 0.73, z, 2.3, h, 2.3)
          mesh(p, pine, snowColor, X, h * 0.9, z, 2, h * 0.83, 2)
        }
      } else if (!curve && d % 40 === 0) {
        const h = 12 + Math.abs(16 * Math.sin(d + 3 * s)),
          X = x + s * 27
        box(p, '#68758a', X, h / 2, -d, 15, h, 32)
        box(p, snowColor, X, h, -d, 15.6, 0.5, 32.6)
        for (let k = 2; k < h - 1; k += 3)
          for (let j = -14; j < 15; j += 4) {
            const c = Math.cos(k * j + d) > 0.25 ? amber : '#273a51'
            box(p, c, X - s * 7.55, k, -d + j, 0.13, 1.36, 1.68)
            if (j >= 0) box(p, c, X + j - 6, k, 16 - d, 1.6, 1.36, 0.1)
          }
      }
    }
    if (d % 100 === 40 && d < 1400) {
      const i = Math.floor(d / 100),
        s = i === 9 || i === 13 ? -1 : i % 2 ? 1 : -1,
        X = x + s * 15
      box(p, black, X, 3, -d, 12, 6, 9)
      box(p, snowColor, X, 6, -d, 12.4, 0.35, 9.3)
      print(p, signs[i], colors[i % 9], X, 4.4, 4.6 - d, 11.7, 2.5, '#141729')
      for (let j = -4; j <= 4; j += 2)
        box(p, amber, X + j, 1.6, 4.55 - d, 1.6, 2.6, 0.06)
    }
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
      size: 0.06,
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
const rear = new T.PerspectiveCamera(53, 3, 0.2, 200),
  rt = new T.WebGLRenderTarget(384, 128)
const mirror = new T.MeshBasicMaterial({ map: rt.texture })
const cab = group(camera),
  hood = box(camera, body, 0, -0.59, -1.36, 2.4, 0.13, 1.55)
scene.add(camera)
const trim = new T.MeshBasicMaterial({ transparent: true, opacity: 0.64 })
box(cab, black, 0, -0.495, -0.86, 2.64, 0.54, 0.54)
box(cab, '#222433', 0, -0.245, -0.84, 2.7, 0.07, 0.48)
box(cab, trim, 0, -0.276, -0.577, 2.58, 0.002, 0.014)
for (const s of [-1, 1]) {
  box(cab, black, s * 0.96, 0.035, -0.94, 0.11, 1.45, 0.16).rotation.z =
    s * 0.31
  const m = mesh(cab, plane, mirror, s * 0.69, -0.123, -0.79, -0.214, 0.118, 1)
  box(cab, black, m.position.x, m.position.y, -0.81, 0.245, 0.151, 0.03)
}
box(cab, black, 0.4, 0.308, -0.76, 0.41, 0.148, 0.04)
mesh(cab, plane, mirror, 0.4, 0.308, -0.734, -0.38, 0.117, 1)
function gauge(x, max, step) {
  const y = -0.17
  disc(cab, metal, x, y, -0.638, 0.111, 0.036)
  disc(cab, '!#100e12', x, y, -0.61, 0.105, 0.028)
  for (let n = 0; n <= max; n += step) {
    const a = -2.28 + (4.56 * n) / max
    box(
      cab,
      n > max * 0.8 ? red : white,
      x + 0.094 * Math.sin(a),
      y + 0.094 * Math.cos(a),
      -0.594,
      0.003,
      0.011,
      0.002,
    ).rotation.z = -a
    print(
      cab,
      String(n),
      '#ffe9c2',
      x + 0.072 * Math.sin(a),
      y + 0.072 * Math.cos(a),
      -0.593,
      0.031,
      0.016,
    )
  }
  for (let j = 0; j < 41; j++) {
    const a = -2.28 + (j * 4.56) / 40
    box(
      cab,
      '!#e9bd89',
      x + 0.097 * Math.sin(a),
      y + 0.097 * Math.cos(a),
      -0.594,
      0.001,
      0.005,
      0.002,
    ).rotation.z = -a
  }
  const needle = group(cab, x, y, -0.585)
  box(needle, red, 0, 0.04, 0, 0.004, 0.084, 0.002)
  disc(needle, metal, 0, 0, 0.003, 0.01, 0.008)
  return needle
}
const speedNeedle = gauge(-0.107, 220, 20),
  rpmNeedle = gauge(0.123, 8, 1)
for (let j = 0; j < 8; j++) {
  box(cab, black, 0.29 + j * 0.046, -0.308, -0.559, 0.038, 0.038, 0.03)
  box(
    cab,
    j === 2 ? red : trim,
    0.29 + j * 0.046,
    -0.308,
    -0.54,
    0.021,
    0.004,
    0.004,
  )
  box(cab, '#191f27', 0.363, -0.217 - j * 0.006, -0.58, 0.179, 0.003, 0.014)
}
box(cab, black, 0, 0.595, -0.94, 2.52, 0.49, 0.1)
box(cab, black, 0.38, 0.33, -0.82, 0.07, 0.16, 0.06)
batch(cab)
const wheel = group(cab, 0, -0.191, -0.49)
wheel.scale.setScalar(0.73)
mesh(wheel, new T.TorusGeometry(0.18, 0.017, 10, 48), black)
for (let i = 0; i < 3; i++) {
  const spoke = group(wheel)
  spoke.rotation.z = [PI / 2, -PI / 2, PI][i]
  box(spoke, '#36435a', 0, 0.094, 0, 0.051, 0.166, 0.028)
}
disc(wheel, black, 0, 0, 0, 0.075, 0.061)
print(wheel, 'Б', '#ffcf62', 0, 0, 0.032, 0.06, 0.06)
const skin = new T.MeshLambertMaterial({ color: 0xcf865c, emissive: 0x412216 })
const palm = new T.SphereGeometry(1, 12, 8)
const arms = []
for (const s of [-1, 1]) {
  const hand = group(wheel, s * 0.17, 0.052, 0.012)
  mesh(hand, palm, skin, 0, 0, 0, 0.039, 0.048, 0.035)
  for (let j = 0; j < 4; j++)
    mesh(
      hand,
      palm,
      skin,
      -s * 0.01,
      0.025 - j * 0.016,
      0.023,
      0.028,
      0.011,
      0.016,
    )
  mesh(
    hand,
    palm,
    skin,
    -s * 0.031,
    0.012,
    0.033,
    0.012,
    0.03,
    0.012,
  ).rotation.z = -s * 0.52
  const arm = mesh(cab, tube, '#344056', 0, 0, 0, 0.032, 1, 0.032)
  arms.push({
    hand,
    arm,
    base: new T.Vector3(s * 0.28, -0.4, -0.21),
    end: new T.Vector3(),
  })
  if (s < 0) {
    box(hand, black, -0.026, -0.05, 0.021, 0.079, 0.036, 0.056)
    disc(hand, metal, -0.026, -0.053, 0.09, 0.026, 0.012)
    disc(hand, black, -0.026, -0.053, 0.099, 0.022, 0.01)
    for (let j = 0; j < 12; j++) {
      const a = (j * PI) / 6
      box(
        hand,
        white,
        -0.026 + Math.sin(a) * 0.018,
        -0.053 + Math.cos(a) * 0.018,
        0.105,
        0.0015,
        0.003,
        0.002,
      ).rotation.z = -a
    }
    box(hand, white, -0.026, -0.045, 0.106, 0.003, 0.015, 0.003)
  }
}
const up = new T.Vector3(0, 1, 0),
  delta = new T.Vector3()
const blades = []
for (const x of [-0.76, 0.12]) {
  const pivot = group(cab, x, -0.245, -1)
  box(pivot, black, 0, 0.46, 0, 0.008, 0.91, 0.018)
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
  wet.fillStyle = weather ? '#b8dfff54' : '#faffff80'
  for (let i = 0; i < 10; i++) {
    wet.beginPath()
    wet.ellipse(
      Math.random() * 768,
      Math.random() * 432,
      0.65,
      weather ? 2.4 : 0.9,
      0,
      0,
      PI * 2,
    )
    wet.fill()
  }
  if (active) {
    wet.globalCompositeOperation = 'destination-out'
    for (let x = 145; x <= 422; x += 277) {
      wet.beginPath()
      wet.moveTo(x, 294)
      wet.arc(x, 294, 291, -1.57 - angle - 0.39, -1.57 - angle + 0.39)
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
box(icePatch, '#789cb9', 0, 0.024, 0, 11.2, 0.016, 84)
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
  const auto = utility(world, ['#c6a878', '#546577', '#813423'][i])
  traffic.push(auto)
  for (const s of [-1, 1]) {
    box(auto, white, 0.73 * s, 0.81, -2.23, 0.5, 0.2, 0.06)
    halo(auto, 0xffedbe, s * 0.73, 0.81, -2.32, 3.6, 2)
    halo(auto, 0xff2716, s * 0.73, 0.81, 2.31, 1.3, 0.9)
  }
  box(auto, black, 0, 0.44, 2.24, 2, 0.22, 0.1)
  box(auto, white, 0, 0.73, 2.22, 0.51, 0.13, 0.02)
}
const lampGlows = []
for (let i = 0; i < 14; i++)
  lampGlows.push(halo(world, 0xff9c45, 0, 0, 0, 12, 12))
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
