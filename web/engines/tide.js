import { scoreFromStones, readRose } from './amphion.js'
import { readScore } from './score.js'

export const pigmentsOfTide = ['#26335f', '#36c9c0', '#ff7050', '#ffe166', '#96568a', '#ffffed']
const rgbTide = pigmentsOfTide.map((hex) => [1, 3, 5].map((j) => parseInt(hex.slice(j, j + 2), 16)))

// Coordinates on a 1000-unit square, measured clockwise from the top.
// Each fish swims opposite the sector containing the same eighteen colors.
export function slot(j) {
  return [46 + Math.floor(j / 2) * 12, (j % 2 ? 1 : -1) * 8.1]
}
export function keel(row, s, y = 0) {
  const theta = Math.PI + (row * Math.PI) / 4 + 0.29 - s / 324
  const r = 324 + y + 11 * Math.sin(s / 36 - 0.4)
  return [r * Math.sin(theta), -r * Math.cos(theta)]
}
export function diamond(i) {
  return [475 * Math.sin((i * Math.PI) / 72), -475 * Math.cos((i * Math.PI) / 72)]
}
export function pondCopy(source, data) {
  const score = readScore(data),
    marker = '<script type="application/json" id="nereid-score">'
  const i = source.indexOf(marker)
  if (i < 0 || !score) return
  const end = source.indexOf('</script>', i + marker.length)
  if (end < 0) return
  return source.slice(0, i + marker.length) + JSON.stringify(score) + source.slice(end)
}

// A one-way path lights a fish after a delay. Trace several fish to make
// a closed canon without copying the previous performance history.
export function cast(hits) {
  if (hits.length < 2) return
  const edges = []
  for (let j = 0; j < hits.length; j++) {
    const [a, t] = hits[j],
      [b, u] = hits[(j + 1) % hits.length]
    const steps =
      j === hits.length - 1
        ? Math.round((t - hits[0][1]) / 333 / (hits.length - 1))
        : Math.round((u - t) / 333)
    edges.push([a, b, Math.min(12, Math.max(1, steps)), []])
  }
  return readScore({ start: hits[0][0], edges })
}

// Find the circles in a page or an uncropped screenshot using the outer
// gold contour. No system OCR, server, image metadata or embedded source.
function circlesIn({ width: w, height: h, data }) {
  const candidates = []
  function add(x, y, d) {
    if (d < 275 || d > Math.min(w, h) * 1.045) return
    if (!candidates.some(([a, b, c]) => Math.abs(x - a) + Math.abs(y - b) + Math.abs(c - d) < 1))
      candidates.push([x, y, d])
  }
  add(w / 2, h / 2, Math.min(w, h))
  // Cycle atlases reserve the center half of the page for one readable tree.
  add(w / 2, h / 2, Math.min(w, h) / 2)
  const mask = new Uint8Array(w * h),
    queue = new Uint32Array(w * h)
  for (let i = 0; i < w * h; i++) {
    const j = 4 * i,
      a = data[j],
      b = data[j + 1],
      c = data[j + 2]
    if (a > 109 && a > b && b > c * 1.18 && b > a * 0.58 && a - c > 45 && data[j + 3] > 80) mask[i] = 1
  }
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i]) continue
    queue[0] = i
    mask[i] = 0
    let left = w,
      right = 0,
      top = h,
      base = 0,
      last = 1
    for (let j = 0; j < last; j++) {
      const k = queue[j],
        x = k % w,
        y = Math.floor(k / w)
      if (x < left) left = x
      if (x > right) right = x
      if (y < top) top = y
      if (y > base) base = y
      for (let v = Math.max(0, y - 1); v <= Math.min(h - 1, y + 1); v++)
        for (let u = Math.max(0, x - 1); u <= Math.min(w - 1, x + 1); u++) {
          const n = v * w + u
          if (mask[n]) {
            mask[n] = 0
            queue[last++] = n
          }
        }
    }
    const size = right - left + 1,
      height = base - top + 1
    if (size < 260 || Math.abs(size - height) > size * 0.18) continue
    const cx = (left + right + 1) / 2,
      cy = (top + base + 1) / 2
    // An uncovered diameter and either tangent fix the whole circle,
    // even if one side of the print has been overpainted.
    const ratio = 0.993
    add(cx, cy, (size + height) / (2 * ratio))
    if (Math.abs(size - height) > 1) {
      add(cx, base + 1 - size / 2, size / ratio)
      add(cx, top + size / 2, size / ratio)
      add(left + height / 2, cy, height / ratio)
      add(right + 1 - height / 2, cy, height / ratio)
    }
  }
  return candidates.slice(0, 12)
}

const rimPoints = Array.from({ length: 144 }, (_, j) => diamond(j))
const scalePoints = Array.from({ length: 144 }, (_, j) => keel(Math.floor(j / 18), ...slot(j % 18)))
// A second, optional band records the 48 chords that grew an Orpheus tree.
// Each spoke has four two-bit digits and one check digit.
export function spoke(j) {
  const a = (Math.floor(j / 5) * Math.PI) / 24
  const r = 370 + 20 * (j % 5)
  return [r * Math.sin(a), -r * Math.cos(a)]
}
const spokes = Array.from({ length: 240 }, (_, i) => spoke(i))
export function innerBand(song) {
  return song.flatMap((mask, i) => {
    const row = [0, 2, 4, 6].map((n) => (mask >> n) & 3)
    row.push(row.reduce((sum, x) => sum + x, i) % 4)
    return row
  })
}
function readBand(digits) {
  if (digits.includes(-1)) return
  const song = []
  for (let i = 0; i < 240; i += 5) {
    const [a, b, c, d, e] = digits.slice(i, i + 5)
    if ((a + b + c + d + i / 5) % 4 !== e) return
    song.push(a + 4 * b + 16 * c + 64 * d)
  }
  return song
}
function colorsIn(image, points, x, y, d) {
  const { data, width, height } = image,
    ratio = d / 1000
  return points.map(([u, v], j) => {
    const a = x + u * ratio,
      b = y + v * ratio
    if (a < 1 || b < 1 || a >= width - 1 || b >= height - 1) return -1
    const sample = (Math.floor(b) * width + Math.floor(a)) * 4
    if (data[sample + 3] < 200) return -1
    let best = -1,
      minError = 78 * 78
    const head = points !== spokes && j % 18 === 0
    for (let k = head ? 4 : 0; k < (head ? 6 : 4); k++) {
      const [r, g, blue] = rgbTide[k]
      const error =
        (r - data[sample]) ** 2 + (g - data[sample + 1]) ** 2 + (blue - data[sample + 2]) ** 2
      if (error < minError) {
        best = k
        minError = error
      }
    }
    return best
  })
}
function validBand(row) {
  if (row.includes(-1) || row.length !== 18 || row[0] < 4) return false
  let check = row[0] - 4
  for (let j = 1; j < 17; j++) check += row[j]
  for (let j = 1; j < 17; j += 2) if (row[j] * 4 + row[j + 1] > 12) return false
  return check % 4 === row[17]
}
function reconcile(rim, scales) {
  const stones = []
  let repaired = 0
  for (let i = 0; i < 144; i += 18) {
    const a = rim.slice(i, i + 18),
      b = scales.slice(i, i + 18)
    const front = validBand(a),
      back = validBand(b)
    if (front && back && a.some((v, j) => v !== b[j])) return
    const row = front ? a : back ? b : a.map((v, j) => (v === -1 ? b[j] : v))
    if (!validBand(row)) return
    repaired += row.filter((v, j) => v !== a[j]).length
    stones.push(...row.map((v) => pigmentsOfTide[v]))
  }
  const score = scoreFromStones(stones)
  if (score) return { score, repaired }
}
export function scanPrint(image) {
  const { width: w, height: h, data } = image
  if (!w || !h || w * h > 4400000 || data.length !== w * h * 4) return
  for (const [x, y, d] of circlesIn(image)) {
    for (const offset of [0, -0.65, 0.65, -1.4, 1.4, -2.2, 2.2]) {
      const rim = colorsIn(image, rimPoints, x, y, d + offset)
      const back = colorsIn(image, scalePoints, x, y, d + offset)
      const good = back.filter((n, i) => i % 18 === 0 && n >= 4).length
      const koi = good >= 6
      if (!koi && rim.includes(-1)) continue
      const recovered = reconcile(rim, koi ? back : [])
      if (recovered) {
        const song = readBand(colorsIn(image, spokes, x, y, d + offset))
        if (song) return { ...recovered, kind: 'Orpheus', song }
        return { ...recovered, kind: koi ? 'Koi' : 'Rose' }
      }
    }
  }
}

function sampleArtwork(source, w, h) {
  const shrink = Math.min(1, 2048 / Math.max(w, h))
  const cv = document.createElement('canvas')
  cv.width = Math.round(w * shrink)
  cv.height = Math.round(h * shrink)
  if (Math.min(cv.width, cv.height) < 270) return
  const c = cv.getContext('2d', { willReadFrequently: true })
  c.imageSmoothingQuality = 'high'
  c.drawImage(source, 0, 0, cv.width, cv.height)
  return scanPrint(c.getImageData(0, 0, cv.width, cv.height))
}

// Sample a bounded number of stills. Neither playback nor the audio track
// participates in decoding. Release decoder resources even on unsupported codecs.
async function readFilm(file) {
  const video = document.createElement('video')
  video.muted = video.playsInline = true
  video.preload = 'auto'
  const url = URL.createObjectURL(file)
  const stop = Date.now() + 12000
  function waitFor(event, act) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(fail, Math.max(0, stop - Date.now()))
      function cleanup() {
        clearTimeout(timer)
        video.removeEventListener(event, done)
        video.removeEventListener('error', fail)
      }
      function done() {
        cleanup()
        resolve()
      }
      function fail() {
        cleanup()
        reject(new Error('Unreadable film'))
      }
      video.addEventListener(event, done)
      video.addEventListener('error', fail)
      act()
    })
  }
  try {
    await waitFor('loadedmetadata', () => {
      video.src = url
    })
    if (!Number.isFinite(video.duration) || video.duration <= 0) return
    // Try the middle and transitions between acts first. Every seek
    // may decode several seconds of video back to the last keyframe.
    for (const share of [0.5, 1 / 3, 2 / 3, 0.25, 0.75, 0.125, 0.375, 0.625, 0.875, 0.01, 0.99]) {
      if (Date.now() > stop) return
      await waitFor('seeked', () => {
        video.currentTime = video.duration * share
      })
      const image = sampleArtwork(video, video.videoWidth, video.videoHeight)
      if (image) return { ...image, second: video.currentTime }
    }
  } finally {
    video.removeAttribute('src')
    video.load()
    URL.revokeObjectURL(url)
  }
}

// Read bytes locally. SVG stays text and is never mounted in the document.
export async function readArtwork(file) {
  if (!file || file.size > 64000000) return
  if (file.type === 'image/svg+xml' || /\.svg$/i.test(file.name)) {
    if (file.size > 1000000) return
    const score = readRose(await file.text())
    return score && { score, kind: 'SVG', repaired: 0 }
  }
  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer())
  const movie =
    String.fromCharCode(...head.slice(4, 8)) === 'ftyp' || head.slice(0, 4).join(',') === '26,69,223,163'
  if (movie) return readFilm(file)
  if (file.size > 16000000) return
  const png = head[0] === 137 && head[1] === 80 && head[2] === 78 && head[3] === 71
  const jpeg = head[0] === 255 && head[1] === 216 && head[2] === 255
  if (!png && !jpeg) return
  const bitmap = await createImageBitmap(file)
  try {
    return sampleArtwork(bitmap, bitmap.width, bitmap.height)
  } finally {
    bitmap.close()
  }
}
