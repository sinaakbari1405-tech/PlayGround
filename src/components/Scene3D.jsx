import { useEffect, useRef } from 'react'
import * as THREE from 'three'

function makeWindowTexture(base, light, cols = 6, rows = 10) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128
  const g = c.getContext('2d')
  g.fillStyle = base; g.fillRect(0, 0, 64, 128)
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const on = Math.random() > 0.35
    g.fillStyle = on ? light : 'rgba(0,0,0,0.35)'
    g.fillRect(4 + x * 10, 5 + y * 12, 5, 6)
  }
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter
  return t
}
function makeCrowdTexture(colors) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 32
  const g = c.getContext('2d'); g.fillStyle = '#11162b'; g.fillRect(0, 0, 128, 32)
  for (let i = 0; i < 900; i++) {
    g.fillStyle = colors[Math.floor(Math.random() * colors.length)]
    g.globalAlpha = 0.35 + Math.random() * 0.65
    g.fillRect(Math.floor(Math.random() * 128), Math.floor(Math.random() * 32), 2, 2)
  }
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter
  return t
}
function makePitchTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 384
  const g = c.getContext('2d')
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#1e7a45' : '#238a4e'; g.fillRect(0, i * 48, 256, 48) }
  g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 3
  g.strokeRect(6, 6, 244, 372)
  g.beginPath(); g.moveTo(6, 192); g.lineTo(250, 192); g.stroke()
  g.beginPath(); g.arc(128, 192, 34, 0, Math.PI * 2); g.stroke()
  g.beginPath(); g.arc(128, 192, 3, 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill()
  g.strokeRect(76, 6, 104, 46); g.strokeRect(76, 332, 104, 46)
  g.strokeRect(100, 6, 56, 18); g.strokeRect(100, 360, 56, 18)
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter
  return t
}
const mat = (color, opts = {}) => new THREE.MeshLambertMaterial({ color, ...opts })
function box(w, h, d, color, x = 0, y = 0, z = 0, opts) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, opts)); m.position.set(x, y + h / 2, z); return m
}
function addBuilding(group, x, z, w, h, d, base, light, depthOrder = 0) {
  const tex = makeWindowTexture(base, light)
  const side = new THREE.MeshLambertMaterial({ map: tex })
  const top = mat(base)
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, top, top, side, side])
  b.position.set(x, h / 2, z); group.add(b)
  if (Math.random() > 0.55) group.add(box(w * 0.3, Math.min(3, h * 0.18), d * 0.3, base, x + (Math.random() - 0.5) * w * 0.4, h, z))
  return b
}
function tree(group, x, z, s = 1) {
  group.add(box(0.22 * s, 1.3 * s, 0.22 * s, '#4a2f23', x, 0, z))
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.85 * s, 2.1 * s, 6), mat('#1f6f4a')); cone.position.set(x, 2.2 * s, z); group.add(cone)
}
function lamp(group, x, z, accent = '#ffd166') {
  group.add(box(0.12, 3.2, 0.12, '#2b3550', x, 0, z))
  const l = new THREE.Mesh(new THREE.SphereGeometry(0.25, 6, 5), new THREE.MeshBasicMaterial({ color: accent })); l.position.set(x, 3.35, z); group.add(l)
  const pl = new THREE.PointLight(accent, 6, 12); pl.position.set(x, 3.4, z); group.add(pl)
}
function sky(scene, colors) {
  const geo = new THREE.PlaneGeometry(340, 170)
  const m = new THREE.ShaderMaterial({
    uniforms: { top: { value: new THREE.Color(colors[0]) }, mid: { value: new THREE.Color(colors[1]) }, bot: { value: new THREE.Color(colors[2]) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'varying vec2 vUv; uniform vec3 top; uniform vec3 mid; uniform vec3 bot; void main(){ vec3 c = vUv.y > 0.5 ? mix(mid, top, (vUv.y-0.5)*2.0) : mix(bot, mid, vUv.y*2.0); gl_FragColor = vec4(c,1.0); }',
    depthWrite: false,
  })
  const p = new THREE.Mesh(geo, m); p.position.set(0, 30, -95); scene.add(p)
  // pixel stars
  const starGeo = new THREE.BufferGeometry(); const pts = []
  for (let i = 0; i < 160; i++) pts.push((Math.random() - 0.5) * 230, 28 + Math.random() * 55, -80 - Math.random() * 20)
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#fff6cc', size: 1.1, sizeAttenuation: true })); scene.add(stars)
  const moon = new THREE.Mesh(new THREE.CircleGeometry(7, 12), new THREE.MeshBasicMaterial({ color: '#ffe8a3' })); moon.position.set(58, 54, -88); scene.add(moon)
}
function mountains(group, color, z = -70) {
  for (let i = 0; i < 9; i++) {
    const h = 16 + Math.random() * 20, r = 14 + Math.random() * 12
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 4), mat(color)); m.position.set(-90 + i * 23 + Math.random() * 6, h / 2 - 1, z - Math.random() * 10); m.rotation.y = Math.PI / 4; group.add(m)
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.32, h * 0.22, 4), mat('#f4f7ff')); cap.position.set(m.position.x, h - h * 0.11 - 1, m.position.z); cap.rotation.y = Math.PI / 4; group.add(cap)
  }
}
function buildLandmark(group, type, accent) {
  const white = '#e9eefc', dark = '#2a3357'
  if (type === 'tehran') {
    // Milad tower
    group.add(box(3.2, 20, 3.2, '#8b93b5', 0, 0, -8))
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(5, 4.2, 4, 8), mat('#dfe5f7')); deck.position.set(0, 22, -8); group.add(deck)
    const spike = new THREE.Mesh(new THREE.ConeGeometry(1.1, 13, 6), mat('#cfd7f0')); spike.position.set(0, 30.5, -8); group.add(spike)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(5.4, 0.35, 4, 10), mat(accent)); ring.position.set(0, 22, -8); ring.rotation.x = Math.PI / 2; group.add(ring)
    // Azadi arch
    const arch = new THREE.Mesh(new THREE.TorusGeometry(7, 1.5, 5, 10, Math.PI), mat('#f1f4ff')); arch.position.set(-24, 6, -2); group.add(arch)
    group.add(box(16, 6, 3, '#f1f4ff', -24, 0, -2))
  } else if (type === 'isfahan' || type === 'mosque') {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(6.5, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat('#37b3a8')); dome.position.set(0, 9, -10); group.add(dome)
    group.add(box(16, 9, 14, '#d9c9a8', 0, 0, -10))
    for (const dx of [-10, 10]) {
      group.add(box(2, 22, 2, '#e7dcc4', dx, 0, -10))
      const md = new THREE.Mesh(new THREE.ConeGeometry(1.5, 4, 6), mat('#37b3a8')); md.position.set(dx, 24, -10); group.add(md)
    }
    // bridge arches
    for (let i = 0; i < 5; i++) { const a = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.45, 4, 8, Math.PI), mat('#c9b28a')); a.position.set(-30 + i * 8, 2.5, 6); group.add(a); group.add(box(1, 4, 1.2, '#c9b28a', -33.5 + i * 8, 0, 6)) }
  } else if (type === 'london') {
    group.add(box(3, 26, 3, '#c9b27a', 0, 0, -8))
    group.add(box(4, 4, 4, '#f3e7c4', 0, 26, -8))
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 5, 4), mat('#3b3f63')); roof.position.set(0, 30.5, -8); roof.rotation.y = Math.PI / 4; group.add(roof)
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(8, 0.45, 4, 16), mat('#dfe6ff')); wheel.position.set(22, 10, -6); group.add(wheel)
    for (let i = 0; i < 8; i++) { const sp = box(0.15, 16, 0.15, '#9fb0d8', 22, 2, -6); sp.rotation.z = (i / 8) * Math.PI; group.add(sp) }
  } else if (type === 'paris') {
    for (let i = 0; i < 5; i++) { const w = 10 - i * 1.7; group.add(box(w, 7, w, '#8a7a63', 0, i * 7, -8)); if (i % 2 === 0) group.add(box(w * 0.55, 2.4, w * 0.55, '#6d604e', 0, i * 7 + 2, -8)) }
    const sp = new THREE.Mesh(new THREE.ConeGeometry(1.2, 6, 5), mat('#d9c9a0')); sp.position.set(0, 39, -8); group.add(sp)
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.5, 18, 5), new THREE.MeshBasicMaterial({ color: '#ffe9a8', transparent: true, opacity: 0.35 })); beam.position.set(0, 50, -8); group.add(beam)
  } else if (type === 'milan' || type === 'rome' || type === 'stadium') {
    // arena stadium
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(13, 15, 7, 12, 1, true), mat('#d8d2c4', { side: THREE.DoubleSide })); bowl.scale.set(1.3, 1, 1); bowl.position.set(0, 3.5, -8); group.add(bowl)
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; group.add(box(1.2, 6, 1.2, '#bfb7a5', Math.cos(a) * 17 * 1.3, 2, -8 + Math.sin(a) * 17)) }
    const glow = new THREE.PointLight(accent, 18, 45); glow.position.set(0, 10, -8); group.add(glow)
  } else if (type === 'barcelona') {
    for (let i = 0; i < 6; i++) { group.add(box(1.8, 12 + i * 2.4, 1.8, '#c9b28f', -8 + i * 3.2, 0, -8)); const t = new THREE.Mesh(new THREE.ConeGeometry(1.1, 4, 5), mat('#a8926e')); t.position.set(-8 + i * 3.2, 14 + i * 2.4, -8); group.add(t) }
  } else if (type === 'riyadh') {
    const tw = box(7, 30, 7, '#c9b28a', 0, 0, -8); group.add(tw)
    const arch = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.8, 5, 10, Math.PI), mat('#f3e7c4')); arch.position.set(0, 28, -4.3); group.add(arch)
    group.add(box(10, 3, 10, '#e7d9b8', 0, 30, -8))
  } else if (type === 'istanbul') {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(7, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat('#8b93b5')); dome.position.set(0, 10, -8); group.add(dome)
    group.add(box(16, 10, 16, '#b7a98e', 0, 0, -8))
    for (const dx of [-10, 10]) { group.add(box(1.6, 20, 1.6, '#d8ccb2', dx, 0, -8)); const c = new THREE.Mesh(new THREE.ConeGeometry(1.4, 4, 6), mat('#3f486e')); c.position.set(dx, 22, -8); group.add(c) }
  } else if (type === 'amsterdam') {
    for (let i = 0; i < 5; i++) { group.add(box(4, 7 + (i % 3) * 1.5, 4, ['#9b5b45', '#3b5a7a', '#7a4a63'][i % 3], -12 + i * 6, 0, -8)); const g = new THREE.Mesh(new THREE.ConeGeometry(2.6, 2.4, 4), mat('#2a3357')); g.position.set(-12 + i * 6, 9 + (i % 3) * 1.5, -8); g.rotation.y = Math.PI / 4; group.add(g) }
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(7, 0.4, 4, 16), mat('#dfe6ff')); wheel.position.set(22, 9, -6); group.add(wheel)
  } else if (type === 'munich') {
    const s = new THREE.Mesh(new THREE.SphereGeometry(11, 12, 6), mat('#e7edff')); s.scale.set(1.3, 0.5, 1); s.position.set(0, 2, -8); group.add(s)
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; group.add(box(0.7, 1.2, 0.7, accent, Math.cos(a) * 14, 2.2, -8 + Math.sin(a) * 9)) }
  } else if (type === 'losangeles') {
    for (let i = 0; i < 6; i++) { const x = -20 + i * 8; group.add(box(0.4, 9, 0.4, '#6b4d32', x, 0, -3)); for (let l = 0; l < 5; l++) { const leaf = box(3.6, 0.35, 0.6, '#2c7a54', x, 8.5, -3); leaf.rotation.z = l % 2 ? 0.5 : -0.5; leaf.rotation.y = (l / 5) * Math.PI; group.add(leaf) } }
    group.add(box(8, 26, 8, '#313c66', 4, 0, -14))
  } else {
    // generic skyline tower with ring
    group.add(box(6, 28, 6, '#4a5580', 0, 0, -10))
    const ring = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.35, 4, 10), mat(accent)); ring.position.set(0, 22, -10); ring.rotation.x = Math.PI / 2; group.add(ring)
    const sp = new THREE.Mesh(new THREE.ConeGeometry(1.4, 8, 6), mat('#c9d2ef')); sp.position.set(0, 32, -10); group.add(sp)
  }
}

function buildCity(scene, profile) {
  sky(scene, profile.sky)
  scene.fog = new THREE.Fog(profile.sky[0], 70, 190)
  const g = new THREE.Group(); scene.add(g)
  if (profile.landmark === 'tehran' || profile.style === 'iran') mountains(g, '#2a3a63', -78)
  g.add(box(240, 1, 140, profile.ground, 0, -1, -20))
  // road
  g.add(box(200, 0.3, 10, '#222a44', 0, -0.5, 24))
  for (let i = -9; i <= 9; i++) g.add(box(5, 0.34, 0.5, '#ffd166', i * 10, -0.45, 24))
  // background buildings
  const bases = ['#1d2a52', '#24335f', '#2b2b5b', '#1a3350', '#322a5e']
  const lights = ['#ffd166', '#9fe8ff', '#ffb3c7', '#c7ff3e']
  for (let i = 0; i < 34; i++) {
    const x = -88 + i * 5.3 + (Math.random() - 0.5) * 2
    const z = -52 + Math.random() * 18
    const w = 3.4 + Math.random() * 3.4, h = 6 + Math.random() * 17, d = 4 + Math.random() * 3
    addBuilding(g, x, z, w, h, d, bases[i % bases.length], lights[i % lights.length])
  }
  buildLandmark(g, profile.landmark, profile.accent)
  // foreground: trees, lamps, small houses, road traffic
  for (let i = 0; i < 12; i++) { const x = -62 + i * 11; if (Math.abs(x) < 10) continue; tree(g, x, 39 + (i % 2) * 3, 0.9 + (i % 3) * 0.2) }
  for (let i = -4; i <= 4; i++) lamp(g, i * 14, 30, i % 2 ? profile.accent : '#ffd166')
  for (let i = 0; i < 5; i++) {
    const x = -48 + i * 24 + (Math.random() - 0.5) * 6
    addBuilding(g, x, 46, 7, 4 + (i % 3) * 1.6, 6, ['#3b335f', '#2d3a60'][i % 2], '#ffd166')
  }
  // cars
  for (let i = 0; i < 5; i++) {
    const car = box(3.2, 1.1, 1.5, ['#ff5d8f', '#4cc9f0', '#ffd166', '#c7ff3e', '#f4f7ff'][i], -60 + i * 28, 0.1, 22 + (i % 2) * 4)
    car.userData.car = { speed: 4 + i, offset: Math.random() * 80 }; g.add(car)
  }
  g.traverse(o => { if (o.userData.car) o.userData.isCar = true })
  return g
}

function buildStadium(scene, profile, homeColors, awayColors) {
  sky(scene, profile.sky)
  scene.fog = new THREE.Fog(profile.sky[0], 100, 260)
  const g = new THREE.Group(); scene.add(g)
  g.add(box(260, 1, 200, profile.ground, 0, -1, 0))
  // pitch
  const pitch = new THREE.Mesh(new THREE.PlaneGeometry(68, 105), new THREE.MeshLambertMaterial({ map: makePitchTexture() })); pitch.rotation.x = -Math.PI / 2; pitch.position.y = 0.05; g.add(pitch)
  // stands
  const crowd = makeCrowdTexture([...homeColors, ...awayColors, '#e9eefc', '#11162b', '#ffd166'])
  const standMat = new THREE.MeshLambertMaterial({ map: crowd })
  const tiers = [[0, 41, 62, 5, 34], [0, -41, 62, 5, 34], [41, 0, 34, 5, 86], [-41, 0, 34, 5, 86]]
  for (const [x, z, w, h, d] of tiers) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [mat('#1d2748'), mat('#1d2748'), mat('#2a355e'), mat('#1d2748'), standMat, standMat]); wall.position.set(x, h / 2 + 1.4, z); g.add(wall)
    const roof = box(w + 2, 0.6, d + 2, '#121a33', x, h + 2.0, z); g.add(roof)
    // roof supports
    const n = 8; for (let i = 0; i < n; i++) {
      if (Math.abs(z) > 30) g.add(box(0.35, h + 2, 0.35, '#2c3966', x - w / 2 + (i / (n - 1)) * w, 0, z + (z > 0 ? -d / 2 : d / 2) * 0.9))
      else g.add(box(0.35, h + 2, 0.35, '#2c3966', x + (x > 0 ? -w / 2 : w / 2) * 0.9, 0, z - d / 2 + (i / (n - 1)) * d))
    }
    // floodlights
    for (const sx of [-0.35, 0.35]) {
      const lx = Math.abs(z) > 30 ? x + sx * w : x, lz = Math.abs(z) > 30 ? z : z + sx * d
      const pole = box(0.3, 17, 0.3, '#3b4a7a', lx, 0, lz); g.add(pole)
      const head = box(4.2, 1.4, 0.7, '#fff6d6', lx, 17, lz); head.material = new THREE.MeshBasicMaterial({ color: '#fff6d6' }); head.lookAt(0, 0, 0); g.add(head)
      const pl = new THREE.PointLight('#fff1c9', 26, 80); pl.position.set(lx, 17, lz); g.add(pl)
    }
  }
  // goals
  for (const gz of [-52.5, 52.5]) {
    for (const gx of [-3.66, 3.66]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.44, 6), mat('#fff')); post.position.set(gx, 1.22, gz); g.add(post) }
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 7.32, 6), mat('#fff')); bar.rotation.z = Math.PI / 2; bar.position.set(0, 2.44, gz); g.add(bar)
    const net = new THREE.Mesh(new THREE.PlaneGeometry(7.32, 2.44), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.14, side: THREE.DoubleSide })); net.position.set(0, 1.22, gz + Math.sign(gz) * 1.6); g.add(net)
  }
  // corner flags
  for (const x of [-34, 34]) for (const z of [-52.5, 52.5]) g.add(box(0.1, 1.6, 0.1, '#ffd166', x, 0, z))
  // simple players for ambience
  const mkPlayer = (color, x, z) => { const grp = new THREE.Group(); grp.add(box(0.7, 1.3, 0.4, color, 0, 0.75, 0)); grp.add(box(0.5, 0.5, 0.5, '#f2c6a0', 0, 2.05, 0)); grp.position.set(x, 0, z); g.add(grp); return grp }
  for (let i = 0; i < 10; i++) mkPlayer(homeColors[0], -24 + (i % 5) * 12, 18 + Math.floor(i / 5) * 14)
  for (let i = 0; i < 10; i++) mkPlayer(awayColors[0], -24 + (i % 5) * 12, -18 - Math.floor(i / 5) * 14)
  return g
}

function buildHouse(scene, profile, level = 1, colors = ['#22c55e', '#fff']) {
  sky(scene, profile.sky)
  scene.fog = new THREE.Fog(profile.sky[0], 80, 200)
  const g = new THREE.Group(); scene.add(g)
  g.add(box(200, 1, 140, '#1c3a32', 0, -1, -20))
  // distant skyline
  for (let i = 0; i < 18; i++) addBuilding(g, -70 + i * 8.4, -58 - Math.random() * 10, 5 + Math.random() * 2, 8 + Math.random() * 16, 5, ['#1d2a52', '#24335f', '#2b2b5b'][i % 3], '#ffd166')
  // road
  g.add(box(180, 0.3, 14, '#222a44', 0, -0.45, 34))
  for (let i = -8; i <= 8; i++) g.add(box(5, 0.34, 0.6, '#ffd166', i * 10, -0.4, 34))
  // garden
  g.add(box(42, 0.5, 30, '#236a43', 0, -0.3, 4))
  // fence
  for (let i = -20; i <= 20; i += 2) g.add(box(0.3, 1.2, 0.3, '#e9dcc0', i, 0.2, 19))
  g.add(box(41, 0.25, 0.25, '#e9dcc0', 0, 1.4, 19))
  // house
  const wall = ['#c9b79a', '#e6dcc8', '#f0e6d2', '#f7edd8'][Math.min(3, level - 1)]
  const roofC = ['#7a4b3a', '#3f5a7a', '#5a3b6a', '#8a6a2a'][Math.min(3, level - 1)]
  const hw = 14 + (level - 1) * 4, hh = 6 + (level - 1) * 1.6, hd = 11 + (level - 1) * 2
  const house = new THREE.Mesh(new THREE.BoxGeometry(hw, hh, hd), [new THREE.MeshLambertMaterial({ map: makeWindowTexture(wall, '#ffe29a', 5, 3) }), new THREE.MeshLambertMaterial({ map: makeWindowTexture(wall, '#ffe29a', 5, 3) }), mat(wall), mat(wall), new THREE.MeshLambertMaterial({ map: makeWindowTexture(wall, '#ffe29a', 5, 3) }), new THREE.MeshLambertMaterial({ map: makeWindowTexture(wall, '#ffe29a', 5, 3) })])
  house.position.set(0, hh / 2 + 0.1, 0); g.add(house)
  const roof = new THREE.Mesh(new THREE.ConeGeometry(hw * 0.78, 4.2 + level * 0.5, 4), mat(roofC)); roof.position.set(0, hh + 2.2 + level * 0.25, 0); roof.rotation.y = Math.PI / 4; g.add(roof)
  // door
  g.add(box(2.2, 3.2, 0.3, '#4a2f23', 0, 0.1, hd / 2 + 0.1))
  // chimney
  g.add(box(1.3, 3.2, 1.3, '#8a5a44', hw * 0.28, hh + 2.6, -1))
  // windows glow light
  const inner = new THREE.PointLight('#ffcf7a', 14, 26); inner.position.set(0, hh * 0.6, hd / 2 + 5); g.add(inner)
  // level 2: garage + car
  if (level >= 2) {
    g.add(box(8, 3.6, 7, wall, hw / 2 + 5.5, 0, 1))
    g.add(box(8.6, 0.4, 7.6, roofC, hw / 2 + 5.5, 3.6, 1))
    const car = box(4.4, 1.2, 2.0, ['#ff5d8f', '#4cc9f0', '#c7ff3e', '#ffd166'][level - 1], hw / 2 + 5.5, 0.4, 12); g.add(car); g.add(box(2.4, 0.9, 1.8, '#1b2444', hw / 2 + 5.3, 1.5, 12))
  }
  // level 3: pool
  if (level >= 3) {
    g.add(box(12, 0.3, 7, '#d9e2f2', -15, 0.05, 7))
    g.add(box(11, 0.35, 6, '#38bdf8', -15, 0.15, 7))
    const pool = new THREE.PointLight('#4cc9f0', 9, 16); pool.position.set(-15, 1.2, 7); g.add(pool)
  }
  // level 4: second wing, helipad, fountain
  if (level >= 4) {
    g.add(box(10, 8, 10, wall, -hw / 2 - 5.5, 0, -1))
    const r2 = new THREE.Mesh(new THREE.ConeGeometry(8, 3.4, 4), mat(roofC)); r2.position.set(-hw / 2 - 5.5, 9.7, -1); r2.rotation.y = Math.PI / 4; g.add(r2)
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(4.7, 4.7, 0.3, 16), mat('#33406a')); pad.position.set(15, 0.25, 11); g.add(pad)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.8, 0.18, 4, 20), mat('#ffd166')); ring.rotation.x = Math.PI / 2; ring.position.set(15, 0.45, 11); g.add(ring)
  }
  // trees
  for (const [x, z, s] of [[-17, 12, 1.1], [17, 15, 1], [-20, -2, 1.2], [21, -4, 1], [-10, 14, 0.8]]) tree(g, x, z, s)
  // training goal in yard
  for (const gx of [-8, -3]) g.add(box(0.15, 2, 0.15, '#fff', gx, 0.3, 16))
  g.add(box(5.15, 0.15, 0.15, '#fff', -5.5, 2.3, 16))
  // lamps
  lamp(g, -9, 18, profile.accent); lamp(g, 9, 18, '#ffd166')
  // foreground car on road
  const car2 = box(4.6, 1.3, 2.1, colors[0], 0, 0.1, 34); g.add(car2)
  g.add(box(2.4, 0.9, 1.9, '#141c38', 0, 1.35, 34))
  return g
}

function buildMatch(scene, profile, homeColors, awayColors) {
  sky(scene, profile.sky)
  scene.fog = new THREE.Fog(profile.sky[0], 120, 260)
  const g = new THREE.Group(); scene.add(g)
  g.add(box(260, 1, 220, profile.ground, 0, -1.2, 0))
  const pitch = new THREE.Mesh(new THREE.PlaneGeometry(68, 105), new THREE.MeshLambertMaterial({ map: makePitchTexture() })); pitch.rotation.x = -Math.PI / 2; pitch.position.y = 0; g.add(pitch)
  // stands
  const crowdTex = makeCrowdTexture([...homeColors, ...awayColors, '#f4f7ff', '#ffd166', '#11162b'])
  const standMat = new THREE.MeshLambertMaterial({ map: crowdTex })
  for (const [x, z, w, h, d] of [[0, 62, 78, 7, 16], [0, -62, 78, 7, 16], [48, 0, 16, 7, 112], [-48, 0, 16, 7, 112]]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [mat('#1a2547'), mat('#1a2547'), mat('#26325c'), mat('#1a2547'), x === 0 ? mat('#1a2547') : standMat, x === 0 ? standMat : mat('#1a2547')]); wall.position.set(x, h / 2, z); g.add(wall)
    g.add(box(w + 1, 0.6, d + 1, '#101830', x, h, z))
  }
  for (const [x, z] of [[-52, -50], [52, -50], [-52, 50], [52, 50]]) {
    g.add(box(0.5, 26, 0.5, '#3b4a7a', x, 0, z))
    const head = box(7, 2, 0.8, '#fff6d6', x, 26, z); head.material = new THREE.MeshBasicMaterial({ color: '#fff6d6' }); head.lookAt(0, 0, 0); g.add(head)
    const pl = new THREE.PointLight('#fff1c9', 38, 110); pl.position.set(x, 26, z); g.add(pl)
  }
  for (const gz of [-52.5, 52.5]) {
    for (const gx of [-3.66, 3.66]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.44, 6), mat('#fff')); post.position.set(gx, 1.22, gz); g.add(post) }
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 7.32, 6), mat('#fff')); bar.rotation.z = Math.PI / 2; bar.position.set(0, 2.44, gz); g.add(bar)
    const net = new THREE.Mesh(new THREE.PlaneGeometry(7.32, 2.44), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.16, side: THREE.DoubleSide })); net.position.set(0, 1.22, gz + Math.sign(gz) * 1.8); g.add(net)
  }
  // players
  const players = []
  const formation = [[0, 50], [-9, 38], [0, 38], [9, 38], [-22, 26], [22, 26], [-8, 22], [8, 22], [-14, 12], [0, 14], [14, 12]]
  const makePlayer = (color, x, z, user, idx) => {
    const grp = new THREE.Group()
    const body = box(0.85, 1.25, 0.5, color, 0, 0.75, 0); grp.add(body)
    const head = box(0.55, 0.55, 0.55, '#f2c6a0', 0, 2.0, 0); grp.add(head)
    const legs = box(0.75, 0.7, 0.45, '#16203f', 0, 0.05, 0); grp.add(legs)
    if (user) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.09, 4, 12), new THREE.MeshBasicMaterial({ color: '#c7ff3e' })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.1; grp.add(ring); grp.userData.user = true }
    grp.position.set(x, 0, z); grp.userData = { ...grp.userData, baseX: x, baseZ: z, idx, team: user === 'home' || user === true ? 'home' : 'away' }
    g.add(grp); players.push(grp); return grp
  }
  formation.forEach(([x, z], i) => makePlayer(homeColors[0], x, z, i === 9, i))
  formation.forEach(([x, z], i) => makePlayer(awayColors[0], -x, -z, false, i + 11))
  // ball
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 6), mat('#ffffff')); ball.position.set(0, 0.45, 14); g.add(ball)
  const userMarker = players.find(p => p.userData.user)
  return { group: g, ball, players, userMarker }
}

export default function Scene3D({
  variant = 'city', profile, colors = ['#22c55e', '#fff'], awayColors = ['#ef4444', '#fff'],
  houseLevel = 1, cameraMode = 'eye', motion, className = '', overlay = false, quality = 0.5,
}) {
  const mountRef = useRef(null)
  const stateRef = useRef({ motion, cameraMode, profile })
  stateRef.current = { motion, cameraMode, profile }

  useEffect(() => {
    const mount = mountRef.current; if (!mount) return
    const prof = profile || { sky: ['#101b3a', '#3b2a5e', '#f08a5d'], ground: '#1b2a2f', accent: '#ffd166', landmark: 'skyline', style: 'europe' }
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'default' })
    } catch (e) {
      mount.innerHTML = '<div class="scene-fallback">صحنه سه‌بعدی در دسترس نیست</div>'
      return
    }
    renderer.setPixelRatio(1)
    const scale = 0.34
    const w = Math.max(160, mount.clientWidth), h = Math.max(160, mount.clientHeight)
    renderer.setSize(Math.round(w * scale), Math.round(h * scale), false)
    renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%'
    renderer.domElement.style.imageRendering = 'pixelated'
    renderer.domElement.style.display = 'block'
    mount.appendChild(renderer.domElement)
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(prof.sky[0])
    const camera = new THREE.PerspectiveCamera(52, w / h, 0.1, 400)
    scene.add(new THREE.AmbientLight('#8aa0d8', 1.35))
    const sun = new THREE.DirectionalLight('#ffe4b5', 1.25); sun.position.set(-30, 50, 30); scene.add(sun)
    let world, ball, players = [], userMarker
    let baseCam = { pos: new THREE.Vector3(0, 20, 50), look: new THREE.Vector3(0, 6, 0) }
    if (variant === 'city') {
      world = buildCity(scene, prof)
      baseCam = { pos: new THREE.Vector3(0, 17, 68), look: new THREE.Vector3(0, 10, -12) }
    } else if (variant === 'stadium') {
      world = buildStadium(scene, prof, colors, awayColors)
      baseCam = { pos: new THREE.Vector3(0, 46, 86), look: new THREE.Vector3(0, 2, 0) }
    } else if (variant === 'house') {
      world = buildHouse(scene, prof, houseLevel, colors)
      baseCam = { pos: new THREE.Vector3(0, 14, 44), look: new THREE.Vector3(0, 4, 2) }
    } else if (variant === 'match') {
      const m = buildMatch(scene, prof, colors, awayColors)
      world = m.group; ball = m.ball; players = m.players; userMarker = m.userMarker
      baseCam = { pos: new THREE.Vector3(0, 3.2, 42), look: new THREE.Vector3(0, 1.4, -10) }
    } else {
      world = buildCity(scene, prof)
      baseCam = { pos: new THREE.Vector3(0, 14, 60), look: new THREE.Vector3(0, 12, -14) }
      // podium + trophy for ceremony
      const stage = box(26, 1.6, 12, '#2a2150', 0, 0, 28); world.add(stage)
      const podium = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.8, 2.6, 8), mat('#ffd166')); podium.position.set(0, 2.9, 28); world.add(podium)
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 0.5, 2.8, 8), mat('#ffd75e')); cup.position.set(0, 5.7, 28); world.add(cup)
      const spot = new THREE.PointLight('#ffe08a', 30, 40); spot.position.set(0, 14, 28); world.add(spot)
    }
    const clock = new THREE.Clock()
    let raf = 0
    function resize() {
      const nw = Math.max(160, mount.clientWidth), nh = Math.max(160, mount.clientHeight)
      renderer.setSize(Math.round(nw * scale), Math.round(nh * scale), false)
      camera.aspect = nw / nh; camera.updateProjectionMatrix()
    }
    const ro = new ResizeObserver(resize); ro.observe(mount)
    function animate() {
      raf = requestAnimationFrame(animate)
      const t = clock.getElapsedTime()
      const st = stateRef.current
      if (variant === 'match') {
        const mot = st.motion || { x: 0, z: 0.1, active: false, attack: 1 }
        const bx = (mot.x ?? 0) * 30, bz = -(mot.z ?? 0.1) * 44 + 4
        ball.position.x += (bx - ball.position.x) * 0.12
        ball.position.z += (bz - ball.position.z) * 0.12
        ball.position.y = 0.45 + Math.abs(Math.sin(t * 5)) * 0.45
        for (const p of players) {
          const ph = t * 2 + p.userData.idx
          p.position.x = p.userData.baseX + Math.sin(ph) * 1.3 + Math.sin(t * 6 + p.userData.idx) * 0.4
          p.position.z = p.userData.baseZ + Math.cos(ph * 0.7) * 1.2
          p.position.y = Math.abs(Math.sin(t * 5 + p.userData.idx)) * 0.1
        }
        const mode = st.cameraMode || 'eye'
        if (mode === 'eye') {
          if (userMarker) { camera.position.set(userMarker.position.x * 0.4, 3.4, userMarker.position.z + 7.5); camera.lookAt(ball.position.x * 0.55, 1.1, ball.position.z - 16) }
        } else if (mode === 'tactical') {
          camera.position.set(0, 58, 34); camera.lookAt(0, 0, 0)
        } else {
          camera.position.set(Math.sin(t * 0.25) * 30, 24, 62); camera.lookAt(0, 0, 0)
        }
      } else {
        const drift = Math.sin(t * 0.18) * (variant === 'house' ? 9 : 5)
        camera.position.set(baseCam.pos.x + drift, baseCam.pos.y + Math.sin(t * 0.3) * 0.8, baseCam.pos.z)
        camera.lookAt(baseCam.look)
        if (variant === 'city' && world) {
          world.children.forEach(o => {
            if (o.userData.car) {
              const c = o.userData.car; o.position.x += c.speed * 0.01
              if (o.position.x > 85) o.position.x = -85
            }
          })
        }
      }
      renderer.render(scene, camera)
    }
    animate()
    return () => {
      cancelAnimationFrame(raf); ro.disconnect()
      scene.traverse(o => {
        if (o.geometry) o.geometry.dispose()
        if (o.material) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(m => { if (m.map) m.map.dispose(); m.dispose() }) }
      })
      renderer.dispose()
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement)
    }
  }, [variant, houseLevel, profile?.landmark, profile?.sky?.join(','), colors?.join(','), awayColors?.join(',')])

  return <div ref={mountRef} className={`scene3d ${className}`} aria-hidden="true" />
}
