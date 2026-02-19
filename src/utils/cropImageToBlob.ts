import type { PixelCrop } from 'react-image-crop'

/**
 * Draws the cropped area of the image onto a canvas and returns the result as a Blob.
 * Crop coordinates are in display pixels (same as the img element size).
 */
export function cropImageToBlob(
  image: HTMLImageElement,
  crop: PixelCrop,
  mimeType: string = 'image/jpeg',
  quality: number = 0.9
): Promise<Blob> {
  const scaleX = image.naturalWidth / image.width
  const scaleY = image.naturalHeight / image.height

  const canvas = document.createElement('canvas')
  canvas.width = Math.floor(crop.width * scaleX)
  canvas.height = Math.floor(crop.height * scaleY)

  const ctx = canvas.getContext('2d')
  if (!ctx) return Promise.reject(new Error('No 2d context'))

  ctx.imageSmoothingQuality = 'high'
  const cropX = crop.x * scaleX
  const cropY = crop.y * scaleY
  const cropW = crop.width * scaleX
  const cropH = crop.height * scaleY

  ctx.drawImage(
    image,
    cropX, cropY, cropW, cropH,  // source rect (natural coords)
    0, 0, canvas.width, canvas.height  // dest rect
  )

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Failed to create blob'))),
      mimeType,
      quality
    )
  })
}
