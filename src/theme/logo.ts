import { toHex } from './themes'

const SIDE = 512

export interface Picture { image: HTMLImageElement; width: number; height: number }
/** `zoom` 1 shows the whole picture. `x` and `y` move its centre, in parts of the frame. */
export interface Crop { zoom: number; x: number; y: number; round: boolean }

export async function openPicture(file: File): Promise<Picture> {
  const image = new Image()
  image.src = URL.createObjectURL(file)
  try {
    await image.decode()
  } catch (error) {
    URL.revokeObjectURL(image.src)
    throw error
  }
  // An SVG without its own size reports zero.
  return { image, width: image.naturalWidth || SIDE, height: image.naturalHeight || SIDE }
}

/** Size of the picture in parts of the square frame. */
export function placed({ width, height }: Pick<Picture, 'width' | 'height'>, zoom: number) {
  const longest = Math.max(width, height)
  return { w: (width / longest) * zoom, h: (height / longest) * zoom }
}

/** Keeps the frame filled where the picture is larger than it, and the picture centred where it is not. */
export function keepInside(picture: Pick<Picture, 'width' | 'height'>, crop: Crop): Crop {
  const zoom = Math.min(8, Math.max(1, crop.zoom))
  const { w, h } = placed(picture, zoom)
  const hold = (value: number, size: number) => {
    const room = Math.max(0, (size - 1) / 2)
    return Math.min(room, Math.max(-room, value)) || 0
  }
  return { ...crop, zoom, x: hold(crop.x, w), y: hold(crop.y, h) }
}

/** Cuts the logo out on the device. It is stored here and never sent anywhere. */
export function cutLogo(picture: Picture, crop: Crop) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIDE
  const context = canvas.getContext('2d', { willReadFrequently: true })!
  if (crop.round) {
    context.arc(SIDE / 2, SIDE / 2, SIDE / 2, 0, Math.PI * 2)
    context.clip()
  }
  context.imageSmoothingQuality = 'high'
  const { w, h } = placed(picture, crop.zoom)
  context.drawImage(picture.image, (0.5 + crop.x - w / 2) * SIDE, (0.5 + crop.y - h / 2) * SIDE, w * SIDE, h * SIDE)
  return { logo: canvas.toDataURL('image/webp', 0.92), colour: mainColour(context.getImageData(0, 0, SIDE, SIDE).data) }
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
