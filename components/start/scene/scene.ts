import { best, type Cut as Coded, type Film as Flight, openFilm, type Picture, readable } from '@/components/site/flight'
import { type Engine, painter, piston, R0, read, ROD, SHADERS } from './engine'
import { context, move, mul, program, ready, target, texture, turn, bind, type Program, type Values } from './gl'
import { FACE_FS, type Frame, GLASS_FS, type Layer, sheets } from './glasses'
import * as S from './shaders'

// The first screens of the start page, drawn from the scroll position alone: the same place always gives the same picture.
// Each stop is one colour. A word wears the colour that was there before the liquid came.
type Vec = [number, number]
type Vec3 = [number, number, number]
type Letter = { x: number; w: number; v: number[]; i: number[]; vao: WebGLVertexArrayObject; n: number }
type Cut = 't' | 'w'
type Letters = Record<string, Record<Cut, { width: number; letters: Letter[] }>>
type Face = { w: number; h: number; lens: Vec[][] }
type FilmTrack = { n: number; track: Vec3[]; from: number; tall: number; group: number; rest: Vec; cuts: Record<string, Omit<Coded, 'dir'>>; drift: { from: number; most: number[] } } // the last six: the film a large screen and a phone get (design/tools/film4k.py)
type FilmNow = { fa: WebGLTexture; fb: WebGLTexture; ft: number; slide: Vec3; crop: number[]; fbox: number[]; sun: Vec; horizon: number }
type Sharp = { i: number; tex: WebGLTexture; set: string }
type Slot = { tex: WebGLTexture; i: number; large: boolean }
type Place = { x?: number; y: number; cap: number }
export type Scene = { stop(): void; place(): { y: number; speed: number }; run(): void; at(y: number, time: number, pictures?: number): Promise<void>; loaded(): boolean }

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as Vec3
const GREEN = rgb('#0c4a3b'), GREEN_DEEP = rgb('#042b22'), BLUSH = rgb('#f6c3b2'), ROSE = rgb('#d98a86')
const ORANGE = rgb('#f58a1f'), HOT = rgb('#ffd08a'), VIOLET = rgb('#35245f'), DUSK = rgb('#1b0d45') // the darkest dusk in the film: the only colour that is read against its whole sky
const PINK = rgb('#ffc8d2')

// Where things happen, counted in screens of scroll. END is also in components/start/stage.tsx.
const POUR = [0.12, 1.5] as Vec, FILM = [1.5, 3.5] as Vec, SUN = [3.25, 4.85] as Vec, OPEN = [4.9, 6.3] as Vec, SMOKE = [6.4, 7.7] as Vec, END = 8.2
// When each text is there: fades in between the first two, out between the last two.
const TEXTS = [[-1, -0.5, 0.1, 0.32], [1.35, 1.6, 3.2, 3.45], [4.7, 4.95, 6.3, 6.55], [7.45, 7.75, 99, 100]]
const TONES = [{ until: 1.27, field: '#0c4a3b', ink: '#fbe4da' }, { until: SUN[0] + 0.36, field: '#35245f', ink: '#ffffff' }, { until: SUN[0] + 0.72, field: '#35245f', ink: '#2a1a52' }, { until: SMOKE[0] + 0.7, field: '#f58a1f', ink: '#2a1a52' }, { until: 99, field: '#ffc8d2', ink: '#330a1e' }]

// Between the whole pictures. Whoever stops here never sees half a word: the scene goes on by itself to the nearest whole picture.
const TURNS = [[TEXTS[0]![2]!, TEXTS[1]![1]!], [3.05, TEXTS[2]![1]!], [TEXTS[2]![2]!, TEXTS[3]![1]!]] as Vec[]
const turnAt = (y: number) => TURNS.find(([a, b]) => y > a + 0.001 && y < b - 0.001)
const nearest = (y: number) => { const t = turnAt(y); return t ? (y - t[0] < t[1] - y ? t[0] : t[1]) : y }


const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const seg = (y: number, [a, b]: Vec) => clamp((y - a) / (b - a))
const ease = (t: number) => t * t * (3 - 2 * t)

const from = (name: string) => fetch(`/scene/${name}`).then((r) => { if (!r.ok) throw Error(`${name}: ${r.status}`); return r })
const json = <T,>(name: string) => from(name).then((r) => r.json() as Promise<T>)
const bytes = (name: string) => from(name).then((r) => r.arrayBuffer())
const unzip = (name: string) => from(name).then((r) => new Response(r.body!.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
const image = async (name: string) => createImageBitmap(await (await from(name)).blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })
// Gives the page a turn between heavy steps, so a scroll or a press is never kept waiting.
const breathe = () => new Promise<void>((r) => setTimeout(r))

export async function start(stage: HTMLElement): Promise<Scene | null> {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const canvas = stage.querySelector('canvas')!, visible = stage.querySelector<HTMLElement>('[data-visible]')!
  const texts = [...stage.querySelectorAll<HTMLElement>('[data-stop]')]
  const maybe = context(canvas)
  if (!maybe) return null
  const gl = maybe
  const shaders: Record<string, Vec2String> = {
    letter: [S.LETTER_VS, S.LETTER_FS], film: [S.FULL, S.FILM_FS], filmLetter: [S.LETTER_VS, S.FILM_LETTER_FS],
    pieces: [...SHADERS.pieces], ink: [S.FULL, SHADERS.ink], shot: [S.FULL, S.SHOT_FS], copy: [S.FULL, S.COPY_FS], shade: [S.FULL, S.SHADE_FS], fade: [S.FULL, S.FADE_FS],
    face: [S.FULL, FACE_FS], glass: [S.FULL, GLASS_FS], sun: [S.FULL, S.SUN_FS], smoke: [S.FULL, S.SMOKE_FS],
  }
  const later = gl.getExtension('KHR_parallel_shader_compile')
  const P: Record<string, Program> = {}
  for (const k in shaders) { P[k] = program(gl, ...shaders[k]!); await breathe() }

  const [letters, face, film, near, photo, frame] = await Promise.all([json<Letters>('letters.json'), json<Face>('portrait.json'), json<FilmTrack>('film/film.json'), bytes('frame.bin'), image('portrait.webp'), json<Frame>('frame.json')])
  for (const k in P) {
    while (later && !gl.getProgramParameter(P[k]!.p, later.COMPLETION_STATUS_KHR)) await new Promise((r) => setTimeout(r, 16))
    ready(gl, P[k]!)
    await breathe()
  }

  const none = gl.createVertexArray()
  const full = (p: Program, values: Values) => { bind(gl, p, { size: [W, H], ...values }); gl.bindVertexArray(none); gl.drawArrays(gl.TRIANGLES, 0, 3) }
  const upload = (img: Picture, t = texture(gl)) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img); return t }
  const buffer = (kind: number, data: AllowSharedBufferSource) => { gl.bindBuffer(kind, gl.createBuffer()); gl.bufferData(kind, data, gl.STATIC_DRAW) }

  // ---- geometry
  for (const word in letters) for (const cut of ['t', 'w'] as const) for (const l of letters[word]![cut].letters) {
    l.vao = gl.createVertexArray(); gl.bindVertexArray(l.vao)
    buffer(gl.ARRAY_BUFFER, new Float32Array(l.v)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    buffer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(l.i)); l.n = l.i.length
  }
  let motor: Engine | undefined, still: { tex: WebGLTexture; w: number; h: number } | null = null, stillAt = 0
  const paint = painter(gl, P.pieces!, P.ink!)
  async function loadEngine() {
    const [info, data] = await Promise.all([json<Parameters<typeof read>[1]>('v8.json'), unzip('v8.bin.gz')])
    motor = await read(gl, info, data, breathe)
  }

  // ---- pictures
  const photoTex = upload(photo, texture(gl, gl.LINEAR_MIPMAP_LINEAR)); gl.generateMipmap(gl.TEXTURE_2D)
  const shotTex: Record<Cut, WebGLTexture | null> = { t: null, w: null }
  const frameEdges = texture(gl)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, ...frame.cells, 0, gl.RG, gl.HALF_FLOAT, new Uint16Array(near))
  const rt = { portrait: target(gl), film: target(gl, { mips: true }), engine: target(gl), shot: target(gl) }

  // ---- layout. W x H is the picture, V the part of its height that is always seen, also with the browser's bars out.
  let W = 0, H = 0, V = 0, tall = true, quality = 1, tries = 0
  let L = { cut: 't' as Cut, s: 1, m: 18, wing: 0, box: [0, 0, 0, 0], film: [0, 0, 0, 0], berkay: { cap: 0, y: 0 } as Place, orhan: { cap: 0, y: 0 } as Place, cap: {} as Record<string, number>, say: [] as number[], pipe: [0, 0] as Vec, dir: [0, 1] as Vec }
  // Two pixels to a point while things move. Where one rests in the film a phone gets all three it has.
  // A machine that cannot keep up draws fewer pixels while things move, and all of them where one rests.
  let dense = false
  // `large`: not a phone, and the film covers more pixels than the light set has. `entire`: the frames are the film's whole width, not the upright crop.
  const net = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection
  let large = false, entire = true
  function size() { const d = Math.min(devicePixelRatio || 1, dense ? 3 : 2) * (dense ? 1 : quality); canvas.width = Math.round(W * d); canvas.height = Math.round(H * d) }
  function layout() {
    texts.forEach((t) => { t.classList.remove('less'); t.classList.toggle('less', t.offsetTop < (visible.clientHeight || innerHeight) * 0.52 || (innerWidth > innerHeight && parseFloat(getComputedStyle(document.documentElement).fontSize) > 24)) }) // very large text: the sentence also stands in the list below
    W = canvas.clientWidth; H = canvas.clientHeight; V = Math.min(H, visible.clientHeight || H); tall = W / V < 0.8
    large = Math.min(W, V) >= 600 && Math.max(W / 1440, H / 810) * Math.min(devicePixelRatio || 1, 2) > 1.05 && !net?.saveData && !/2g|3g/.test(net?.effectiveType ?? '')
    entire = !tall || large
    size()
    const cut: Cut = tall ? 't' : 'w', m = parseFloat(getComputedStyle(texts[1] ?? visible).paddingLeft) || 18
    const cap = Object.fromEntries(Object.keys(letters).map((w) => [w, Math.min((W - 2 * m) / letters[w]![cut].width, tall ? Infinity : V * 0.5)])) // half the screen at most: an ultrawide one is not filled from side to side
    // The same sums as in stage.css, so the drawn first screen lies exactly on the one that came with the page.
    const s = tall ? Math.min(W * 0.00104, V * 0.00054) : Math.min(V * (V <= 520 ? 0.0005 : 0.00062), W * 0.00042), eyes = V * (tall ? 0.452 : V <= 520 ? 0.36 : 0.468)
    const [bw, ow] = [letters.Berkay![cut].width, letters.Orhan![cut].width], ultra = V > 520 && W / V >= 3.2, one = (W - 2 * m - V * 0.48) / (bw + ow), side = V > 520 ? Math.max(m, m + (W - V * 2.2) / 2) : m, name = (w: number) => (W - 2 * side) / w
    const box = [W / 2 - 515 * s + (ultra ? (bw - ow) / 2 * one : 0), eyes - 690 * s, face.w * s, face.h * s]
    cap.Upstage = Math.min(cap.Upstage!, name(letters.Upstage![cut].width)) // the page's column on an ultrawide screen, so that there is room for the chart
    // the film covers the screen, centred on the tower
    const [fw, fh, cx] = entire ? [1440, 810, 0.5] as const : [960, 960, 0.5] as const, k = Math.max(W / fw, H / fh)
    const onto = (x: number) => Math.round(x * canvas.width / W) * W / canvas.width // a whole pixel, so that nothing is blurred between two
    L = {
      cut, s, m, box, cap, wing: side - m, pipe: [0, 0], dir: [0, 1],
      say: texts.map((t) => t.offsetTop || V), // where the text of each stop begins
      film: [onto(clamp(W / 2 - fw * k * cx, W - fw * k, 0)), onto((H - fh * k) * (tall ? 0.5 : 0.55)), fw * k, fh * k],
      berkay: ultra ? { cap: one, y: V / 2 + one / 2, x: m + one * bw / 2 } : { cap: name(bw), y: tall ? eyes - 465 * s + name(bw) * 0.2 : 64 + name(bw) * (V <= 520 ? 1 : 1.17) },
      orhan: ultra ? { cap: one, y: V / 2 + one / 2, x: W - m - one * ow / 2 } : { cap: name(ow), y: tall ? eyes + 385 * s + name(ow) * 1.3 : V - m * 1.05 },
    }
  }

  // ---- film frames
  // Slow nets and the first moments have the light set: small pictures, one for each frame. A large screen has the film cut from the 4K master, unpacked by
  // the browser's own decoder, and so has a phone whose own chip can do it, in its upright crop. That and every fourth small picture weigh no more than all of them.
  const frames: Blob[] = [], bitmaps = new Map<number, ImageBitmap | null>(), slots: Slot[] = [0, 1, 2].map(() => ({ tex: texture(gl), i: -1, large: false }))
  let drift: WebGLTexture | null = null // how everything moves between two frames, in the same cut as they have. Without it they are only faded into each other.
  let set = '', hurry = () => {}, engineCame = () => {}, flight: Flight | undefined, opening = false, able4k = true, plays4k = false, began = false, tired = false
  const moved = new Promise<void>((r) => (hurry = () => { began = true; r() })), engine = new Promise<void>((r) => (engineCame = r))
  const wide4k = () => L.film[2]! * canvas.width / W // how many of the screen's pixels the film is wide
  const first = () => (large ? film.from : film.tall)
  // On a phone the film is only the part of the square that an upright screen shows. `view` as in drawFilm.
  const CROP = [372 / 2160, 1408 / 2160] as const, within = ([x, , w]: number[], view = 1) => { const at = (px: number) => (W / 2 + (px - W / 2) * view - x!) / w!; return at(0) > CROP[0] && at(W) < CROP[0] + CROP[1] }
  async function openFlight() {
    const phone = !entire && within(L.film) && !tired && !net?.saveData && !/2g|3g/.test(net?.effectiveType ?? '') && pace < 500 && ((navigator as { deviceMemory?: number }).deviceMemory ?? 4) >= 4
    if (flight || opening || !(large || phone)) return
    opening = true
    const of = (k: string) => ({ ...film.cuts[k]!, dir: `/scene/film/${k}/` }), most = film.cuts['av1-4k']!, here = set
    if (phone && !large) {
      for (const c of best(['av1-t', 'hevc-t'].map(of))) {
        const d = await navigator.mediaCapabilities?.decodingInfo({ type: 'file', video: { contentType: `video/mp4; codecs="${c.codec}"`, width: c.w, height: c.h, bitrate: 8e6, framerate: 30 } }).catch(() => undefined)
        if (!(d?.smooth && d.powerEfficient && await readable([c])) || set !== here || dead) continue
        flight = openFilm(c, film.n, () => {}, (k) => k >= film.tall, { piece: film.group, key: film.group })
        break
      }
      return
    }
    // The 4K film only for a screen that shows more than 2560, and a machine whose own chip unpacks it.
    const easy = able4k && wide4k() > 2560 * 1.05 && ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) >= 8 && await navigator.mediaCapabilities?.decodingInfo({ type: 'file', video: { contentType: `video/mp4; codecs="${most.codec}"`, width: most.w, height: most.h, bitrate: 4e7, framerate: 30 } }).then((d) => d.smooth && d.powerEfficient, () => false)
    const cut = await readable([...(easy ? ['av1-4k'] : []), 'av1', 'hevc'].map(of))
    plays4k = !!cut?.dir.endsWith('-4k/')
    if (cut && !dead && set === here) flight = openFilm(cut, film.n, () => {}, (k) => k >= film.from, { piece: film.group, key: film.group })
  }
  async function loadFilm() {
    const want = entire ? 'w' : 't'
    if (set === want) { if (began) await openFlight(); return } // a window made larger
    flight?.stop(); flight = undefined; opening = false
    set = want; drift = null; frames.length = 0; slots.forEach((s) => { s.i = -1; s.large = false })
    for (const b of bitmaps.values()) b?.close()
    bitmaps.clear()
    const order: number[] = []
    for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i < film.n; i += step) if (!order.includes(i)) order.push(i)
    let got = 0
    const get = async (i: number) => { const t = performance.now(), b = await (await from(`film/${want}/${String(i).padStart(3, '0')}.webp`)).blob(); pace = mix(pace, performance.now() - t, 0.2); got += b.size; if (set === want) frames[i] = b }
    await Promise.all([get(order.shift()!), get(order.shift()!)])
    // A few frames show the first screen. The rest of the flight comes when the visitor starts to move.
    const t = performance.now(), so = got
    await Promise.all(order.splice(0, 6).map(get))
    const quick = (got - so) / (performance.now() - t) > 2000 // bytes a millisecond: some 25 Mbit/s and a short way
    if (large && quick) { // its first pieces lie ready when one begins, and the small pictures that swing in the glasses, all of them, so that they flow
      await Promise.race([moved, new Promise((r) => setTimeout(r, 2500))])
      await Promise.all([openFlight(), ...order.filter((i) => i > 11 && i <= film.from).map((i) => { order.splice(order.indexOf(i), 1); return get(i).catch(() => {}) })])
    }
    await moved
    const slides = () => image(`film/drift${want === 't' ? '-t' : ''}.avif`).then((b) => { if (set === want) drift ??= upload(b); b.close() }).catch(() => {})
    if (entire) slides()
    await Promise.all(order.splice(0, 9).map(get))
    // With the film one does not need the small pictures between these. On a slower net they come first, and then the film, however slow the start was.
    const need = () => (set !== want || !order.length ? -1 : !flight || flight.broken() ? 0 : large ? -1 : order.findIndex((i) => i < film.tall + 4 || i % 4 === 0)) // the next small picture's place in the row
    const next = async () => { for (let k; (k = need()) >= 0;) await get(order.splice(k, 1)[0]!).catch(() => {}) }
    more = () => { if (need() >= 0) next().catch(console.error) }
    lacks = () => need() >= 0
    if (!entire) await openFlight()
    await Promise.all([next(), next(), engine.then(() => Promise.all([next(), next(), next(), next()]))]) // the engine first
    if (!entire && !net?.saveData) await slides() // a phone has all its pictures first
    await openFlight()
  }
  let more = () => {}, lacks = () => true
  function wantFrame(i: number) {
    if (bitmaps.has(i) || !frames[i]) return
    bitmaps.set(i, null)
    createImageBitmap(frames[i], { colorSpaceConversion: 'none' }).then((b) => bitmaps.set(i, b), () => bitmaps.delete(i))
  }
  // The nearest picture there is, the sharp film's before a small one that is not much nearer.
  function frameTex(i: number, sees: boolean, keep?: Slot): Slot { // sees: the film shows all that is asked for
    const off = (k: number) => Math.abs(k - i), hit = sees && slots.find((s) => s.i === i && s.large)
    if (hit) return hit
    const big = sees ? flight?.near(i, film.n) : undefined
    let k = -1
    for (const [j, b] of bitmaps) if (b && (k < 0 || off(j) < off(k))) k = j
    const use = big && (k < 0 || off(big[0]) <= off(k) + (i < first() ? 0 : large ? film.group : 1))
    if (use) k = big[0]
    if (k < 0) return slots[0]!
    const same = slots.find((s) => s.i === k && s.large === !!use)
    if (same) return same
    const s = slots.filter((s) => s !== keep).sort((a, b) => off(b.i) - off(a.i))[0]!
    upload(use ? big[1] : bitmaps.get(k)!, s.tex); s.i = k; s.large = !!use
    return s
  }
  // Where one rests, the frame from the 4K master takes over. It is one picture of its own, fetched when the scroll stands still (the scene glides on for
  // a moment after that) and not before, and only where the screen can show it. `aim`: the frame one is on the way to.
  let sharp: Sharp | null = null, asking = '', there = 0, pace = 0, stood = 0
  function sharpen(f: number, aim: number, stays: boolean, resting: boolean, dt: number) {
    const h = L.film[3]!, upright = !entire && within(L.film)
    const want = large ? 'w4' : upright ? 't2' : 'w2', i = large ? clamp(Math.round(aim), ...film.rest) : clamp(2 * Math.round(aim / 2), 44, 106), key = `${want}/${i}`
    const may = large || (h * (canvas.width / W) > (tall ? 960 : 810) * 1.05 && !net?.saveData && !/2g|3g/.test(net?.effectiveType ?? '') && pace < 500)
    if (stays && may && !(sharp?.i === i && sharp.set === want) && asking !== key && there === 0) {
      asking = key
      image(`film/${want}/${String(i).padStart(3, '0')}.avif`).then((b) => {
        if (asking !== key || there) { asking = ''; return b.close() }
        sharp = { i, set: want, tex: upload(b, sharp?.tex) }; b.close()
      }).catch(() => {}).finally(() => { if (asking === key && !(sharp?.i === i && sharp.set === want)) asking = '' })
    }
    const ready = may && resting && sharp?.i === i && sharp.set === want
    there = clamp(there + (ready ? dt / (large ? 240 : 420) : -dt / 160))
    return there ? mix(f, sharp!.i, ease(there)) : f
  }
  const sharpBox = ([x, y, w, h]: number[]) => (sharp?.set === 't2' ? [x! + w! * 372 / 2160, y!, w! * 1408 / 2160, h!] : !entire ? [x! - w! * 840 / 2160, y!, w! * 3840 / 2160, h!] : [x!, y!, w!, h!])
  let before = 0, heading = 1
  function filmState(f: number, fbox: number[], view: number): FilmNow {
    const a = Math.floor(f), b = Math.min(a + 1, film.n - 1)
    let close = 0
    if (a !== before) heading = Math.sign(a - before)
    if (flight) flight.want(Math.max(a, first()), heading, began && (large || !lacks()) ? Math.ceil(film.n / film.group) : 2)
    before = a
    if (flight?.broken()) more()
    for (let k = -3; k < 9; k++) if (frames[a + k]) { wantFrame(a + k); close++ }
    if (close < 3) for (let k = 0; k < film.n; k++) if (frames[k] && Math.abs(k - a) <= 16) wantFrame(k) // early on only every sixteenth is here
    for (const [k, bmp] of bitmaps) if (bmp && Math.abs(k - a) > 18) { bmp.close(); bitmaps.delete(k) }
    const sees = large || (!entire && within(fbox, view)), A = frameTex(a, sees), B = frameTex(b, sees, A), at = film.track[a]!, to = film.track[b]!, t = A.i === a && B.i === b ? f - a : 0 // two frames far apart are never laid over each other
    const [sx, sy, hz] = at.map((v, i) => mix(v, to[i]!, t)) as Vec3, x = entire ? sx : (sx * 1920 - 420) / 1080, [bx, by, bw, bh] = fbox as [number, number, number, number]
    const most = drift && A.i === a ? (film.drift.most[a - film.drift.from] ?? 0) * (entire ? 1 : 3840 / 2160) : 0
    const part = ({ large: film }: Slot) => (film && !large ? [1 / CROP[1], -CROP[0] / CROP[1]] : [1, 0])
    return { fa: A.tex, fb: B.tex, ft: t, crop: [...part(A), ...part(B)], slide: [2 * (a - film.drift.from), most, sharp ? clamp(sharp.i - a - t, -1, 1) : 0], fbox, sun: [bx + x * bw, by + sy * bh], horizon: by + hz * bh }
  }

  // ---- drawing
  function word(prog: Program, name: string, { x = W / 2, y, cap }: Place, ink: Vec3, extra: Values = {}, one?: (i: number) => Vec) { // one: how far down each letter stands, and how much of it is there
    letters[name]![L.cut].letters.forEach((l, i) => {
      const [down, there] = one?.(i) ?? [0, 1]
      bind(gl, prog, { size: [W, H], at: [x + l.x * cap, y + down], cap, spin: 0, depth: 0, ink, sa: 1, ...extra, alpha: Number(extra.alpha ?? 1) * there })
      gl.bindVertexArray(l.vao); gl.drawElements(gl.TRIANGLES, l.n, gl.UNSIGNED_SHORT, 0)
    })
  }
  // colour blends, but the alpha channel keeps saying "something stands here"
  const over = () => { gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE) }
  const clear = (c: Vec3) => { gl.clearColor(...c, 0); gl.clear(gl.COLOR_BUFFER_BIT) }
  const pw = () => [canvas.width, canvas.height] as const

  // `view` is how much more of the world than the screen's own is drawn: a small glass far away shows a wide sky.
  function drawFilm(F: FilmNow, y: number, view: number) {
    const x_ = (x: number) => W / 2 + (x - W / 2) / view, y_ = (y: number) => H / 2 + (y - H / 2) / view, box = ([x, y, w, h]: number[]) => [x_(x!), y_(y!), w! / view, h! / view]
    const U: Values = { fa: F.fa, fb: F.fb, ft: F.ft, drift: drift ?? F.fa, slide: F.slide, crop: F.crop, fbox: box(F.fbox), crisp: large ? canvas.width / W : 0, sharp: sharp?.tex ?? F.fa, there: sharp ? ease(there) : 0, sbox: box(sharpBox(F.fbox)) }
    rt.film.begin(...pw()); gl.disable(gl.BLEND)
    full(P.film!, { ...U, floorInk: VIOLET, lift: !tall && V <= 520 ? 100 / view : 0, rise: (tall ? [Math.min(V * 0.6, L.say[1]! - 120), Math.min(V * 0.9, L.say[1]! + 70)] : [Math.min(V * 0.7, L.say[1]! - 60), Math.min(V * 0.97, L.say[1]! + 60)]).map(y_) }); over()
    // The word rises out of the clouds behind the tower, like the light does, and stays high in the sky, where only the spires pass in
    // front of it. It is gone before the sun grows.
    const cap = L.cap.Meridian!, sky = tall ? V * 0.215 : Math.max(58, V * 0.115) + cap, up = calm ? 1 : seg(y, [0.78, POUR[1] + 0.12])
    const base = mix(Math.max(F.horizon, sky) + cap * 1.25, sky, 1 - Math.pow(1 - up, 2.2) * (1 + 1.2 * up))
    if (up) word(P.filmLetter!, 'Meridian', { cap: cap / view, y: y_(base) }, DUSK, { ...U, foot: [base - cap * 0.7, base + cap * 0.1].map(y_), alpha: 1 - ease(seg(y, [3.05, 3.35])) })
    gl.disable(gl.BLEND); rt.film.end()
  }
  const wide = (t: number) => Math.exp(Math.log(tall ? 6.4 : 5) * Math.pow(1 - t, 1.12)) // how much smaller the city is in the glass than on the screen

  // His face from the camera's place, and the glasses with the film in them. `t` is how much of the way is done.
  const put = (a: Layer, [x, y, w, h]: number[]) => [a.o[0] + x! * a.k, a.o[1] + y! * a.k, w! * a.k, h! * a.k]
  const sheet = (a: Layer, p: Place): Place => ({ x: a.o[0] + (p.x ?? W / 2) * a.k, y: a.o[1] + p.y * a.k, cap: p.cap * a.k })
  function drawFace(t: number, time: number) {
    const mid: Vec = [W / 2, H / 2], s = L.s, [l, r] = frame.lens.map(([x, y]) => [L.box[0]! + x * s, L.box[1]! + y * s]) as [Vec, Vec]
    const one = frame.lens[0]!, most = 1.16 * Math.max(W / (one[2] * s), H / (one[3] * s))
    const rest = 1 - clamp(t * 5), sway: Vec = calm ? [0, 0] : [Math.sin(time * 0.55) * 5 * rest * Math.min(1, time / 3), Math.sin(time * 0.41 + 1) * 2.5 * rest * Math.min(1, time / 3)]
    const a = sheets(t, l, mid, most, sway)
    const eye = (p: Vec): Vec => [a.face.o[0] + p[0] * a.face.k, a.face.o[1] + p[1] * a.face.k]
    const near = ease(clamp((a.size - 1.05) / 1.6))
    const focus: Vec = [mix(W / 2, W / 2, t) - sway[0] * 5, mix(L.film[1]! + L.film[3]! * (tall ? 0.4 : 0.47), H / 2, ease(t)) - sway[1] * 5]
    rt.portrait.begin(...pw()); clear(GREEN); over()
    word(P.letter!, 'Berkay', sheet(a.far, L.berkay), BLUSH, { alpha: 1 - ease(seg(t, [0.1, 0.36])) }) // behind him, it sinks into the field before half letters could hang under the bar
    full(P.face!, { photo: photoTex, box: put(a.face, L.box), field: GREEN, deep: GREEN_DEEP, light: BLUSH })
    const flat = (q: Layer) => [q.o[0] + L.box[0]! * q.k, q.o[1] + L.box[1]! * q.k, s * q.k]
    const U: Values = { frame: frameEdges, film: rt.film.tex, photo: photoTex, grid: frame.grid, box: put(a.face, L.box), glass: flat(a.face), rim: flat(a.rim), focus, eyes: [521, 684, 0, 0], eyeL: eye(l), eyeR: eye(r), mid,
      deep: GREEN_DEEP, light: BLUSH, rose: ROSE, dpr: canvas.width / W, time, near, world: wide(t), view: wide(t) }
    full(P.glass!, { ...U, pass: seg(t, [0.72, 1]), solid: ease(clamp((a.size - 1.15) / 0.9)) })
    if (!a.nearGone) word(P.letter!, 'Orhan', sheet(a.near, L.orhan), BLUSH)
    gl.disable(gl.BLEND); rt.portrait.end()
  }

  function drawEngine(y: number, time: number) {
    const come = ease(seg(y, [SUN[0] + 0.5, SUN[1] + 0.15])), go = seg(y, [SUN[1], SMOKE[1]])
    const open = ease(seg(y, [OPEN[0], mix(...OPEN, 0.5)])) * (1 - ease(seg(y, [mix(...OPEN, 0.58), OPEN[1]])))
    const yaw = -2.45 + go * 0.95 + (calm ? 0 : Math.sin(time * 0.22) * 0.05), pitch = 0.34 - 0.1 * open, crank = y * 260 + (calm ? 0 : time * 70)
    const cap = L.cap.Ignition!, place = { cap, y: (tall ? V * 0.13 : Math.max(64, V * 0.125)) + cap }
    // the letters come up one after the other, as the pistons do
    const up = calm ? 1 : seg(seg(y, SUN), [0.7, 1]), bob = (i: number): Vec => { const t = clamp(up * 3.1 - i * 0.3); return [-(piston(crank, i + 1).d - ROD) / R0 * cap * 0.13 + (1 - ease(t)) * cap * 0.7, clamp(t * 2.5)] }
    // camera: long lens, engine placed on the screen by shifting the picture, not the view
    const f = 1 / Math.tan(0.2), dist = 2.6, unit = tall ? W / 390 : Math.min(W / 1440, V / 900)
    const low = place.y + cap * 0.3, room = L.say[2]! - low // between the word and the text
    const back = ease(seg(y, [OPEN[1] - 0.2, SMOKE[0] + 0.12])) // upright the engine steps back, so that its pipe is in the picture
    const px = (tall ? mix(Math.min(W * 1.34, room * 1.3), Math.min(W * 0.93, room * 0.79), open) : 960 * unit * (V <= 520 ? 0.82 : 1) * mix(1, 0.55, open)) * mix(0.94, 1, come) * (tall ? 1 - 0.2 * back : 1), zoom = px * dist / (f * 0.5) // the engine is about px wide
    const sx = zoom * f / W, sy = zoom * f / H
    const goal: Vec = [W * (tall ? 0.5 + 0.05 * back : 0.5), tall ? low + room * 0.44 : V * 0.655]
    const cx = goal[0], cy = goal[1] + (1 - come) * V * 0.05 + open * (tall ? 14 : 20) * unit
    const n = 1, far = 5, proj = new Float32Array([sx, 0, 0, 0, 0, sy, 0, 0, -(cx / W * 2 - 1), -(1 - cy / H * 2), -(far + n) / (far - n), -1, 0, 0, -2 * far * n / (far - n), 0])
    const view = move(0, -0.03 - open * 0.1, -dist), model = mul(turn('x', pitch), turn('y', yaw)), vp = mul(proj, view)
    if (motor) paint.pieces(...pw(), canvas.width / W, motor, { vp, model, points: px, crank, open })
    rt.engine.begin(...pw()); clear(ORANGE); over()
    if (motor) { word(P.letter!, 'Ignition', place, VIOLET, {}, bob); paint.lines(canvas.width / W, ...pw()); over() }
    const now = performance.now()
    if (!motor) stillAt = now // it is on the screen, and fades when the engine has come
    const there = still && stillAt ? 1 - clamp((now - stillAt) / 250) : 0
    if (there) { const k = Math.max(W / still!.w, H / still!.h), w = still!.w * k; full(P.shot!, { shot: still!.tex, field: ORANGE, top: 0, drawn: 9, pics: [1, 1, 1, 1], there, fade: [2 * H, 3 * H], box: [(W - w) / 2, 0, w, still!.h * k] }) }
    gl.disable(gl.BLEND); rt.engine.end()
    // where the near exhaust pipe ends, for the smoke
    const e = mul(vp, model), at = (z: number): Vec => { const q = [0.22 + 0.19 * open, -0.005, z], c = [0, 1, 3].map((i) => e[i]! * q[0]! + e[4 + i]! * q[1]! + e[8 + i]! * q[2]! + e[12 + i]!) as Vec3; return [(c[0] / c[2] * 0.5 + 0.5) * W, (0.5 - c[1] / c[2] * 0.5) * H] }
    L.pipe = at(0.275); const to = at(0.4), len = Math.hypot(to[0] - L.pipe[0], to[1] - L.pipe[1]); L.dir = [(to[0] - L.pipe[0]) / len, (to[1] - L.pipe[1]) / len]
  }
  let most = 10 // rows with an artist's picture
  function drawShot(y: number) {
    rt.shot.begin(...pw()); clear(PINK)
    const cap = L.cap.Upstage!, k = tall ? W / 390 : (W - 2 * L.wing) / 1440, base = (tall ? V * 0.1 : Math.max(58, V * 0.11)) + cap
    over()
    word(P.letter!, 'Upstage', { cap, y: base }, ORANGE, {}) // the smoke leaves it standing there
    const list = shotTex[L.cut]
    const fade = tall ? [L.say[3]! - 70, L.say[3]! - 4] : [Math.min(V - 100, L.say[3]! - 8) - Math.min(100, V * 0.12), Math.min(V - 100, L.say[3]! - 8)]
    const [w, h] = tall ? [390, 844] : [1440, 900], at = base + cap * (tall ? 0.52 : V <= 520 ? 0.38 : 0.5) - (tall ? 330 : 340) * k
    // In the screenshot's own points: a little before the artists' pictures on the first row and on the others, where the first row ends, and a row's height. The last picture is that of the last row that is whole.
    const [big, small, first, row] = tall ? [292, 338, 422.2, 46.15] : [1335, 1385, 448.8, 49.35], whole = Math.min(most, Math.floor(((fade[0]! - at) / k - first) / row) + 1)
    if (list) full(P.shot!, { shot: list, there: 1, field: PINK, top: tall ? 0.39 : 0.388, drawn: calm ? 1.2 : 1.2 * ease(seg(y, [SMOKE[0] + 0.42, SMOKE[0] + 1.12])), fade, pics: [big / w, small / w, first / h, whole < 1 ? 0 : (first + (whole - 1) * row) / h], box: [L.wing, at, w * k, h * k] })
    gl.disable(gl.BLEND); rt.shot.end()
  }

  function render(y: number, time: number) {
    const one = seg(y, POUR), t0 = calm ? Math.round(one) : one, t1 = seg(y, SUN), t2 = seg(y, SMOKE), t = calm ? 0 : time
    let F: FilmNow | undefined
    if (y < SUN[1]) {
      // In the glasses the film moves by itself. On the whole screen the picture holds still and is sharp, and the camera breathes.
      const flown = (y: number) => mix(18, 46, seg(y, POUR)) + mix(0, 70, seg(y, FILM)) + mix(0, 19, seg(y, [FILM[1], SUN[1]]))
      const f = flown(y) + (calm ? 4 : 5 * Math.sin(time * 0.3)) * (1 - ease(clamp(y / 0.8))), rests = (y: number) => y >= POUR[1] && y <= TURNS[1]![0]
      const at = sharpen(f, flown(goal), stood > 80 && rests(goal), rested > (large ? 40 : 140) && rests(y), since), breath = !large ? 1 : Math.max(1 - ease(seg(y, [0.7, 1.2])), wide4k() < 3700 ? ease(there) : 0) // on a large screen only where the picture has pixels to spare for it
      const k = calm ? 1 : 1 + 0.006 * (1 - Math.cos(time * 0.3)) * breath, [x, top, w, h] = L.film as [number, number, number, number]
      F = filmState(clamp(at, 0, film.n - 1.001), [W / 2 + (x - W / 2) * k, H / 2 + (top - H / 2) * k, w * k, h * k], t0 < 1 ? wide(t0) : 1)
      drawFilm(F, y, t0 < 1 ? wide(t0) : 1)
    }
    else flight?.sleep() // for one who turns back the sun covers the screen until it is awake again
    if (y > SUN[0] && y < SMOKE[1]) drawEngine(y, t)
    if (y > SMOKE[0]) drawShot(y)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, ...pw()); gl.disable(gl.BLEND)
    const far = (x: number, y: number) => Math.hypot(Math.max(x, W - x), Math.max(y, H - y)), small = Math.min(W, H)
    const step = (tone: number) => (y < TONES[tone]!.until ? 0 : 1) // without movement one picture follows the other, never two at once, when the bar's words change
    const p = rt.portrait.tex, f = rt.film.tex, e = rt.engine.tex, s = rt.shot.tex
    if (t0 < 1) {
      drawFace(t0, t); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, ...pw()); full(P.copy!, { a: p }); const k = ease(seg(y, [0.14, 0.3])) * (1 - ease(seg(y, [1.12, 1.4]))), c = ease(seg(y, [0.6, 1.1])); if (k) { over(); full(P.shade!, { there: k, deep: tall ? 168 : 150, ink: GREEN.map((v, i) => mix(v, GREEN_DEEP[i]!, c)) }); gl.disable(gl.BLEND) }
    } else if (t1 > 0 && t1 < 1 && F) {
      if (calm) full(P.fade!, { a: f, b: e, t: step(1) })
      else full(P.sun!, { a: f, b: e, sun: F.sun, R: Math.pow(clamp(t1 / 0.68), 1.6) * (far(...F.sun) * 1.06 + small * 0.1), show: ease(seg(t1, [0.6, 0.84])), time: t, field: ORANGE, hot: HOT })
    } else if (t2 > 0 && t2 < 1) {
      if (calm) full(P.fade!, { a: e, b: s, t: step(3) })
      else full(P.smoke!, { a: e, b: s, pipe: L.pipe, dir: L.dir, reach: ease(clamp(t2 / 0.5)) * small * 0.95, swell: Math.pow(clamp((t2 - 0.08) / 0.44), 2) * (far(...L.pipe) * 1.25 + small * 0.2), thin: t2 < 0.54 ? 0 : 0.001 + ease(seg(t2, [0.54, 1])), time: t + y * 2, field: PINK, fold: ROSE })
    } else full(P.copy!, { a: t2 >= 1 ? s : t1 >= 1 ? e : f })
    words(y)
  }

  // ---- the few words, and the colour the bar and the browser take
  let tone = -1
  function words(y: number) {
    texts.forEach((s, i) => {
      const [a, b, c, d] = TEXTS[i] as [number, number, number, number], o = seg(y, [a, b]) * (1 - seg(y, [c, d]))
      s.style.opacity = o.toFixed(3); s.classList.toggle('out', o < 0.3)
    })
    const i = TONES.findIndex((t) => y < t.until)
    if (i === tone) return
    tone = i
    const { field, ink } = TONES[i]!
    stage.dataset.field = field; stage.dataset.ink = ink
    stage.style.background = field // an iPhone shows it above and below the picture, behind its own bars
    dispatchEvent(new Event('ground'))
  }

  // ---- run
  let y = 0, goal = 0, speed = 0, last = 0, slow = 0, rested = 0, since = 16, running = false, dead = false
  const born = performance.now()
  let kept = born
  const top = () => { const r = stage.getBoundingClientRect(); return clamp(-r.top / (r.height - H) * END, 0, END) } // with less motion the page is shorter (--long in site.css)
  layout()
  // The picture one left, by a reload or by a link and Back, is the picture one comes back to.
  let left: number | undefined, scrolled = scrollY
  try { const [path, at, to] = JSON.parse(sessionStorage.getItem('scene') || '[]'); if (path === location.pathname && Math.abs(at - scrollY) < 4) left = to } catch {}
  y = goal = (!calm && left) || nearest(top())
  // The page's own scroll is never touched. `off` is how far the scene has gone on by itself from the place of the page. When the scroll
  // goes on the same way it catches up at half speed, and the other way the scene goes back to it: never against the finger.
  let place = top(), off = y - place, quiet = 0, way = 1, held = false, glide: { from: number; to: number; at: number; ms: number } | null = null
  // The first clear push is enough: whoever scrolls slowly would else see the picture turn back at every pause.
  const whole = (at: number) => { const t = turnAt(at); return t ? ((at - t[0]) / (t[1] - t[0]) > (way > 0 ? 0.05 : 0.95) ? t[1] : t[0]) : at }
  const keep = () => {
    const to = whole(glide ? place + glide.to : y)
    try { if (seen && !calm) sessionStorage.setItem('scene', JSON.stringify([location.pathname, scrolled, to, TURNS.filter((t) => to > t[1] - 0.01).length])); else sessionStorage.removeItem('scene') } catch {}
  }
  function settle(now: number, dt: number) {
    const goal = top(), moved = goal - place
    place = goal; scrolled = scrollY
    if (moved) { quiet = now; way = Math.sign(moved); glide = null }
    if (off && now - quiet < 120) off -= Math.sign(off) * Math.min(Math.abs(off), off * moved > 0 ? Math.abs(moved) / 2 : off * way < 0 ? Math.abs(off) * (1 - Math.exp(-dt / 200)) : 0)
    off = Math.max(off, -Math.max(goal, 0)) // never above the first picture
    const here = goal + off, t = turnAt(here)
    if (t && !glide && !held && now - quiet > 120) {
      const to = whole(here)
      glide = { from: y - goal, to: to - goal, at: now, ms: 260 + 260 * Math.abs(to - here) } // from what is on the screen
    }
    if (glide) { const k = clamp((now - glide.at) / glide.ms); off = mix(glide.from, glide.to, ease(k)); if (k === 1) glide = null }
    return goal + off
  }
  loadFilm().catch(console.error)
  await new Promise<void>((r) => { const t = setInterval(() => { if (frames.filter(Boolean).length > 1) { clearInterval(t); r() } }, 30) })
  // The small pictures of what is further down come first, then the engine, and last the rest of the flight. On a slow net the engine's own
  // still picture stands there until the engine has come.
  const rest = async () => {
    const chart = (k: Cut) => image(`upstage-${k === 'w' && W * devicePixelRatio > 2880 ? 'x' : k}.webp`).then((b) => { shotTex[k] = upload(b) }) // -x is the wide one for the largest screens
    const small = (k: Cut) => Promise.all([chart(k), image(k === 't' ? 'still-2.jpg' : 'still-wide-2.jpg').then((b) => { still = { tex: upload(b), w: b.width, h: b.height } })])
    await small(L.cut).catch(console.error)
    await loadEngine().finally(engineCame)
    await chart(L.cut === 't' ? 'w' : 't') // for a screen that is turned
  }
  let asked = false
  const ask = () => { if (!asked) { asked = true; hurry(); rest().catch(console.error) } }
  function tick(now: number) {
    if (!running) return
    const dt = clamp(now - last, 0, 100); last = now
    const to = calm ? nearest(top()) : settle(now, dt)
    stood = Math.abs(to - goal) < 0.0004 && !glide ? stood + dt : 0; goal = to
    if (goal > 0.02) ask()
    const was = y
    if (calm && TURNS.some(([a, b]) => (was <= a && goal >= b) || (was >= b && goal <= a))) canvas.animate({ opacity: [0, 1] }, 260) // out of the next picture's own colour
    y = calm || glide ? goal : mix(y, goal, 1 - Math.exp(-dt / 90))
    speed = dt ? (y - was) / dt * 1000 : 0
    if (Math.abs(goal - y) < 0.0004) y = goal
    rested = Math.abs(speed) < 0.004 && !glide ? rested + dt : 0; since = dt
    slow = mix(slow, dt, 0.04)
    // Before the drawing: a canvas with a new size is empty. A slow start is not the machine's last word: when it has kept up for a while it gets its pixels back, twice.
    if (slow > 24 && quality > 0.7 && now - born > 4000 && !dense) {
      slow = 0; kept = now
      if (plays4k && y < SUN[1]) { able4k = plays4k = opening = false; flight?.stop(); flight = undefined; openFlight().catch(console.error) } // the film at 2560 while it moves; where one rests the 4K still comes as before
      else if (flight && !large) { tired = true; flight.stop(); flight = undefined; more() } // a phone that can't keep up goes back to the small pictures
      else { quality -= 0.15; tries++; layout() }
    }
    else if (quality < 1 && slow < 18 && now - kept > 5000 && tries < 3) { quality = 1; kept = now; layout() }
    const all = there === 1 || (dense && there > 0)
    if (all !== dense && (devicePixelRatio > 2 || quality < 1 || dense)) { dense = all; size() }
    try { render(y, (now - born) / 1000) } catch (e) { console.error(e); lost(); return } // never a black screen
    requestAnimationFrame(tick)
  }
  const lost = () => { run(false); stage.classList.remove('on', 'live') }
  const run = (on: boolean) => { if (dead || on === running) return; running = on; if (on) { last = performance.now(); requestAnimationFrame(tick) } else flight?.sleep() }
  let seen = true
  const io = new IntersectionObserver(([e]) => { seen = e!.isIntersecting; run(seen && !document.hidden) })
  // The keyboard reaches the links of every stop, and the page goes there.
  const onFocus = (e: FocusEvent) => {
    const i = texts.findIndex((t) => t.contains(e.target as Node))
    if (i > 0 && texts[i]!.classList.contains('out')) scrollTo({ top: scrollY + stage.getBoundingClientRect().top + [0, 2.4, 5.4, 7.9][i]! / END * (stage.offsetHeight - H), behavior: 'instant' })
  }
  const onTouch = (e: TouchEvent) => { held = e.touches.length > 0 }
  const onHide = () => run(seen && !document.hidden)
  const onSize = () => { if (canvas.clientWidth !== W || canvas.clientHeight !== H || visible.clientHeight !== V) { layout(); loadFilm().catch(console.error) } }
  io.observe(stage); addEventListener('pagehide', keep); addEventListener('resize', onSize); stage.addEventListener('focusin', onFocus); document.addEventListener('visibilitychange', onHide)
  for (const k of ['touchstart', 'touchend', 'touchcancel'] as const) addEventListener(k, onTouch, { passive: true })
  canvas.addEventListener('webglcontextlost', lost)
  run(!document.hidden)
  return {
    stop() { keep(); removeEventListener('pagehide', keep); run(false); dead = true; flight?.stop(); io.disconnect(); removeEventListener('resize', onSize); stage.removeEventListener('focusin', onFocus); document.removeEventListener('visibilitychange', onHide); for (const k of ['touchstart', 'touchend', 'touchcancel'] as const) removeEventListener(k, onTouch); gl.getExtension('WEBGL_lose_context')?.loseContext() },
    run: () => run(true),
    // in screens and screens a second; far away once the stage has left the window
    place: () => (running ? { y, speed } : { y: 99, speed: 0 }),
    loaded: () => { ask(); return !!motor && !!shotTex.t && !!shotTex.w && !!drift && (frames.filter(Boolean).length === film.n || (!lacks() && (flight?.loaded() ?? 0) >= (film.n - first()) / film.group)) },
    async at(yy, time, pictures = 10) { // for recordings, frame by frame
      running = false; most = pictures
      const rest = yy >= POUR[1] && yy <= TURNS[1]![0]
      rested = stood = rest ? 999 : 0; since = 999; goal = yy
      for (let i = 0; i < 90; i++) { render(yy, time); if (![...bitmaps.values()].includes(null) && bitmaps.size && (!rest || there === 1) && (!flight || yy >= SUN[1] || flight.has(Math.max(before, first())))) break; await new Promise((r) => setTimeout(r, 12)) }
      render(yy, time); gl.finish()
    },
  }
}
type Vec2String = [string, string]
