import { suggestCheckout } from '@/engine/checkout'
import { dartLabel, dartValue, type Dart, type Multiplier } from '@/engine/types'
import { playDarts } from '@/engine/x01'
import { THEMES, themeColours, type ThemeId } from '@/theme/themes'
import { fieldAt, ORDER, RINGS } from './board'

const by = <T extends Element>(id: string) => document.getElementById(id) as unknown as T
const NS = 'http://www.w3.org/2000/svg'
const svg = (name: string, attributes: Record<string, string | number>) => {
  const node = document.createElementNS(NS, name)
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value))
  return node
}

// The board: rings drawn wider than on a real one, so a finger can hit a treble.
const board = by<SVGSVGElement>('board')
const point = (radius: number, degrees: number) => {
  const angle = ((degrees - 90) * Math.PI) / 180
  return `${(radius * Math.cos(angle)).toFixed(2)} ${(radius * Math.sin(angle)).toFixed(2)}`
}
const bed = (inner: number, outer: number, middle: number) =>
  `M${point(inner, middle - 9)}L${point(outer, middle - 9)}A${outer} ${outer} 0 0 1 ${point(outer, middle + 9)}L${point(inner, middle + 9)}A${inner} ${inner} 0 0 0 ${point(inner, middle - 9)}Z`
const beds = new Map<string, SVGElement[]>()
const add = (label: string, node: SVGElement) => {
  board.append(node)
  beds.set(label, [...(beds.get(label) ?? []), node])
}
board.append(svg('circle', { r: 212, class: 'rim' }))
ORDER.forEach((segment, i) => {
  const middle = i * 18
  const tone = i % 2 ? 'light' : 'dark'
  add(`${segment}`, svg('path', { d: bed(RINGS.outerBull, RINGS.trebleIn, middle), class: tone }))
  add(`${segment}`, svg('path', { d: bed(RINGS.trebleOut, RINGS.doubleIn, middle), class: tone }))
  add(`T${segment}`, svg('path', { d: bed(RINGS.trebleIn, RINGS.trebleOut, middle), class: i % 2 ? 'green' : 'red' }))
  add(`D${segment}`, svg('path', { d: bed(RINGS.doubleIn, RINGS.doubleOut, middle), class: i % 2 ? 'green' : 'red' }))
  const [x, y] = point(194, middle).split(' ')
  const number = svg('text', { x, y, class: 'number' })
  number.textContent = String(segment)
  board.append(number)
})
add('25', svg('circle', { r: RINGS.outerBull, class: 'green' }))
add('Bull', svg('circle', { r: RINGS.bull, class: 'red' }))
const marks = svg('g', { class: 'darts' })
board.append(marks)

// The same rules and routes as in the app.
const RULES = { start: 501, in: 'single', out: 'double', legs: 1, sets: 1 } as const
const TARGETS = [170, 121, 141, 96, 167, 84, 132]
let round = 0
let from = TARGETS[0]
let darts: Dart[] = []

function draw() {
  const turn = playDarts({ remaining: from, opened: true }, darts, RULES)
  const ended = turn.won || turn.bust || turn.over
  const route = ended ? null : suggestCheckout(turn.remaining, 'double', 3 - darts.length)
  by<HTMLElement>('state').textContent = turn.won ? 'Zatvoreno!' : turn.bust ? 'Bust' : ended ? 'Dolazak je gotov' : darts.length ? 'Ostaje' : `Zatvori ${from}`
  by<HTMLElement>('score').textContent = String(turn.remaining)
  by<HTMLElement>('throw').textContent = ended ? 'Novi pokušaj' : route ? 'Baci prijedlog' : 'Kreni ispočetka'
  by<HTMLElement>('slots').replaceChildren(...[0, 1, 2].map((at) => {
    const slot = document.createElement('span')
    const next = route?.[at - darts.length]
    slot.className = darts[at] ? 'thrown' : ''
    slot.textContent = darts[at] ? dartLabel(darts[at]) : next ? dartLabel(next) : ''
    return slot
  }))
  for (const nodes of beds.values()) for (const node of nodes) node.classList.remove('aim')
  if (route) for (const node of beds.get(dartLabel(route[0])) ?? []) node.classList.add('aim')
  return { ended, route }
}
function restart(next: number) {
  round += next
  from = TARGETS[round % TARGETS.length]
  darts = []
  marks.replaceChildren()
  draw()
}
function hit(dart: Dart, x: number, y: number) {
  if (draw().ended) return restart(1)
  darts.push(dart)
  marks.append(svg('circle', { cx: x, cy: y, r: 6 }))
  draw()
}
board.addEventListener('click', (event) => {
  const spot = new DOMPoint(event.clientX, event.clientY).matrixTransform(board.getScreenCTM()!.inverse())
  hit(fieldAt(spot.x, spot.y), spot.x, spot.y)
})
by<HTMLElement>('throw').addEventListener('click', () => {
  const { ended, route } = draw()
  if (ended) return restart(1)
  if (!route) return restart(0)
  const [dart] = route
  const radius = dart.segment === 25 ? (dart.multiplier === 2 ? 0 : (RINGS.bull + RINGS.outerBull) / 2)
    : { 1: (RINGS.trebleOut + RINGS.doubleIn) / 2, 2: (RINGS.doubleIn + RINGS.doubleOut) / 2, 3: (RINGS.trebleIn + RINGS.trebleOut) / 2 }[dart.multiplier as Multiplier]
  // Darts in the same bed sit side by side.
  const again = darts.filter((other) => dartValue(other) === dartValue(dart)).length
  const [x, y] = point(radius, ORDER.indexOf(dart.segment) * 18 + again * 5).split(' ').map(Number)
  hit(dart, x, y)
})
draw()

const picker = by<HTMLElement>('themes')
function paint(id: ThemeId) {
  const root = document.documentElement
  for (const [name, value] of Object.entries(themeColours(THEMES[id]))) root.style.setProperty(`--${name}`, value)
  root.style.colorScheme = THEMES[id].dark ? 'dark' : 'light'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEMES[id].page)
  for (const image of document.querySelectorAll<HTMLImageElement>('[data-shot]')) image.src = `/site/${id}-${image.dataset.shot}.webp`
  for (const option of picker.children) option.setAttribute('aria-checked', String((option as HTMLElement).dataset.id === id))
}
for (const id of Object.keys(THEMES) as ThemeId[]) {
  const theme = THEMES[id]
  const option = document.createElement('button')
  option.type = 'button'
  option.dataset.id = id
  option.setAttribute('role', 'radio')
  option.setAttribute('aria-checked', String(id === 'ploca'))
  option.style.cssText = `background:${theme.page};color:${theme.ink}`
  option.innerHTML = `<b style="background:${theme.accent}"></b><b style="background:${theme.panel}"></b><b style="background:${theme.key}"></b><span>${theme.name}</span>`
  option.addEventListener('click', () => paint(id))
  picker.append(option)
}
