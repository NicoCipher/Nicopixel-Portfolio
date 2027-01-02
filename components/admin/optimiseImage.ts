// Keep animations, vectors and unsupported formats intact.
export async function optimiseImage(file: File): Promise<File> {
  if (
    !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
    typeof createImageBitmap !== 'function'
  )
    return file
  let bitmap: ImageBitmap | undefined
  try {
    if (file.type !== 'image/jpeg') {
      const header = new TextDecoder('latin1').decode(await file.arrayBuffer())
      if (/acTL|ANIM/.test(header)) return file
    }
    bitmap = await createImageBitmap(file)
    const ratio = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * ratio))
    canvas.height = Math.max(1, Math.round(bitmap.height * ratio))
    const ctx = canvas.getContext('2d')
    if (!ctx) return file
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>((done) =>
      canvas.toBlob(done, 'image/webp', 0.91),
    )
    if (!blob || blob.type !== 'image/webp' || blob.size >= file.size)
      return file
    return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.webp', {
      type: blob.type,
    })
  } catch {
    return file
  } finally {
    bitmap?.close()
  }
}
