/**
 * Edge Image Compression
 * Compresses images on the client-side to <50KB before upload
 * Saves farmer's mobile data plan
 */

export interface CompressedImage {
  blob: Blob
  dataUrl: string
  originalSize: number
  compressedSize: number
  compressionRatio: number
}

export async function compressImage(
  file: File,
  maxSizeKB: number = 50,
  maxWidth: number = 800,
  maxHeight: number = 600
): Promise<CompressedImage> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = (e) => {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      
      img.onload = () => {
        // Calculate new dimensions
        let width = img.width
        let height = img.height
        
        if (width > maxWidth) {
          height = (height * maxWidth) / width
          width = maxWidth
        }
        
        if (height > maxHeight) {
          width = (width * maxHeight) / height
          height = maxHeight
        }
        
        // Create canvas for compression
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('Could not get canvas context'))
          return
        }
        
        // Draw image
        ctx.drawImage(img, 0, 0, width, height)
        
        // Start with quality 0.7 and reduce until under size limit
        let quality = 0.7
        const maxBytes = maxSizeKB * 1024
        
        const compress = () => {
          canvas.toBlob(
            (blob) => {
              if (!blob) {
                reject(new Error('Could not compress image'))
                return
              }
              
              if (blob.size > maxBytes && quality > 0.1) {
                quality -= 0.1
                compress()
                return
              }
              
              // Convert to data URL for preview
              const dataUrl = canvas.toDataURL('image/jpeg', quality)
              
              resolve({
                blob,
                dataUrl,
                originalSize: file.size,
                compressedSize: blob.size,
                compressionRatio: Math.round((1 - blob.size / file.size) * 100),
              })
            },
            'image/jpeg',
            quality
          )
        }
        
        compress()
      }
      
      img.onerror = () => reject(new Error('Could not load image'))
      img.src = e.target?.result as string
    }
    
    reader.onerror = () => reject(new Error('Could not read file'))
    reader.readAsDataURL(file)
  })
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
