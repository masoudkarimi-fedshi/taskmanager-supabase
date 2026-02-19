import { useState, useRef, useCallback } from 'react'
import { createPortal } from 'react-dom'
import ReactCrop, {
  type Crop,
  type PixelCrop,
  centerCrop,
  makeAspectCrop,
  convertToPixelCrop,
} from 'react-image-crop'
import 'react-image-crop/dist/ReactCrop.css'
import { supabase } from '../supabase-client'
import { cropImageToBlob } from '../utils/cropImageToBlob'

interface ProfilePictureDialogProps {
  open: boolean
  onClose: () => void
  userId: string
  onSuccess: () => void
}

function centerAspectCrop(
  mediaWidth: number,
  mediaHeight: number,
  aspect: number
): Crop {
  return centerCrop(
    makeAspectCrop(
      { unit: '%', width: 90 },
      aspect,
      mediaWidth,
      mediaHeight
    ),
    mediaWidth,
    mediaHeight
  )
}

export function ProfilePictureDialog({
  open,
  onClose,
  userId,
  onSuccess,
}: ProfilePictureDialogProps) {
  const [src, setSrc] = useState<string | null>(null)
  const [crop, setCrop] = useState<Crop>()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const onImageLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth, naturalHeight } = e.currentTarget
    setCrop(centerAspectCrop(naturalWidth, naturalHeight, 1))
  }, [])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file.')
      return
    }
    setError(null)
    const url = URL.createObjectURL(file)
    setSrc(url)
    setCrop(undefined)
  }

  const handleClose = () => {
    if (src) URL.revokeObjectURL(src)
    setSrc(null)
    setCrop(undefined)
    setError(null)
    setLoading(false)
    if (fileInputRef.current) fileInputRef.current.value = ''
    onClose()
  }

  const handleSubmit = async () => {
    if (!imgRef.current || !crop) return
    setLoading(true)
    setError(null)
    try {
      const pixelCrop =
        crop.unit === 'px'
          ? (crop as PixelCrop)
          : convertToPixelCrop(crop, imgRef.current.width, imgRef.current.height)
      const blob = await cropImageToBlob(imgRef.current, pixelCrop, 'image/jpeg', 0.9)
      const ext = 'jpg'
      const path = `${userId}/avatar-${Date.now()}.${ext}`

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(path, blob, {
          contentType: 'image/jpeg',
          upsert: true,
        })

      if (uploadError) {
        setError(uploadError.message)
        return
      }

      const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(path)
      const publicUrl = urlData.publicUrl

      const { error: profileError } = await supabase
        .from('profiles')
        .upsert({ id: userId, avatar_url: publicUrl }, { onConflict: 'id' })

      if (profileError) {
        setError(profileError.message)
        return
      }

      onSuccess()
      handleClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  if (!open) return null

  const dialogContent = (
    <div className="profile-picture-dialog-backdrop" onClick={handleClose}>
      <div
        className="profile-picture-dialog"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-picture-dialog-title"
      >
        <div className="profile-picture-dialog-header">
          <h2 id="profile-picture-dialog-title">Update profile picture</h2>
          <button
            type="button"
            className="profile-picture-dialog-close"
            onClick={handleClose}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <div className="profile-picture-dialog-body">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="profile-picture-dialog-input"
            aria-label="Choose image"
          />

          {!src ? (
            <button
              type="button"
              className="profile-picture-dialog-choose"
              onClick={() => fileInputRef.current?.click()}
            >
              Choose image
            </button>
          ) : (
            <>
              <div className="profile-picture-dialog-crop-wrap">
                <ReactCrop
                  crop={crop}
                  onChange={(_, percentCrop) => setCrop(percentCrop)}
                  aspect={1}
                  circularCrop={false}
                >
                  <img
                    ref={imgRef}
                    src={src}
                    alt="Crop"
                    onLoad={onImageLoad}
                    style={{ maxHeight: '70vh', maxWidth: '100%', display: 'block' }}
                  />
                </ReactCrop>
              </div>
              {error && <p className="profile-picture-dialog-error">{error}</p>}
            </>
          )}
        </div>

        <div className="profile-picture-dialog-footer">
          <button type="button" className="profile-picture-dialog-cancel" onClick={handleClose}>
            Cancel
          </button>
          {src && (
            <button
              type="button"
              className="profile-picture-dialog-submit"
              onClick={handleSubmit}
              disabled={loading || !crop}
            >
              {loading ? 'Uploading…' : 'Save'}
            </button>
          )}

          {src && (
            <button
              type="button"
              className="profile-picture-dialog-change"
              onClick={() => fileInputRef.current?.click()}
            >
              Choose another
            </button>
          )}
        </div>
      </div>
    </div>
  )

  return createPortal(dialogContent, document.body)
}
