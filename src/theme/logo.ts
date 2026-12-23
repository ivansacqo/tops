import { toHex } from './themes'

const MAX_SIDE = 512

async function load(file: File) {
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    return image
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** Shrinks the picture on the device. It is stored here and never sent anywhere. */
export async function readLogo(file: File) {
  const image = await load(file)
  // An SVG without its own size reports zero.
  const width = image.naturalWidth || MAX_SIDE
  const height = image.naturalHeight || MAX_SIDE
  const scale = Math.min(1, MAX_SIDE / Math.max(width, height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(width * scale))
  canvas.height = Math.max(1, Math.round(height * scale))
  const context = canvas.getContext('2d', { willReadFrequently: true })!
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data
  return { logo: canvas.toDataURL('image/webp', 0.92), colour: mainColour(pixels) }
}

/** The most common vivid colour, or undefined for a black and white logo. */
export function mainColour(pixels: Uint8ClampedArray) {
  const bins = new Map<number, { weight: number; sum: number[] }>()
  for (let at = 0; at < pixels.length; at += 16) {
    const [r, g, b, alpha] = pixels.subarray(at, at + 4)
    const spread = Math.max(r, g, b) - Math.min(r, g, b)
    if (alpha < 200 || spread < 60) continue
    const key = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5)
    const bin = bins.get(key) ?? { weight: 0, sum: [0, 0, 0] }
    bin.weight += spread
    bin.sum = [bin.sum[0] + r * spread, bin.sum[1] + g * spread, bin.sum[2] + b * spread]
    bins.set(key, bin)
  }
  const top = [...bins.values()].sort((a, b) => b.weight - a.weight)[0]
  return top && toHex(top.sum.map((value) => value / top.weight))
}
