"use client"

import { useState } from "react"
import Cropper, { type Area } from "react-easy-crop"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

const OUTPUT_SIZE = 512

/** Draw the selected square of the image onto a 512×512 canvas and return a JPEG. */
async function cropToBlob(src: string, area: Area): Promise<Blob> {
  const image = new Image()
  image.src = src
  await image.decode()

  const canvas = document.createElement("canvas")
  canvas.width = OUTPUT_SIZE
  canvas.height = OUTPUT_SIZE
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas not supported")
  ctx.imageSmoothingQuality = "high"
  ctx.drawImage(image, area.x, area.y, area.width, area.height, 0, 0, OUTPUT_SIZE, OUTPUT_SIZE)

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Crop failed"))), "image/jpeg", 0.9),
  )
}

type AvatarCropDialogProps = {
  /** Object URL of the picked file; dialog is open while set. */
  src: string | null
  onCancel: () => void
  onCropped: (blob: Blob) => void
}

export function AvatarCropDialog({ src, onCancel, onCropped }: AvatarCropDialogProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [area, setArea] = useState<Area | null>(null)
  const [saving, setSaving] = useState(false)

  function reset() {
    setCrop({ x: 0, y: 0 })
    setZoom(1)
    setArea(null)
    setSaving(false)
  }

  async function handleSave() {
    if (!src || !area) return
    setSaving(true)
    try {
      const blob = await cropToBlob(src, area)
      reset()
      onCropped(blob)
    } catch {
      setSaving(false)
    }
  }

  return (
    <Dialog
      open={Boolean(src)}
      onOpenChange={(open) => {
        if (!open && !saving) {
          reset()
          onCancel()
        }
      }}
    >
      <DialogContent className="sm:max-w-[440px] gap-5 rounded-[6px] p-5 sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-[16px] font-medium text-brand-ink">Crop your photo</DialogTitle>
          <DialogDescription className="text-[12px] text-brand-muted">
            Drag to reposition. Use the slider to zoom.
          </DialogDescription>
        </DialogHeader>

        <div className="relative aspect-square w-full overflow-hidden rounded-[4px] bg-brand-ink">
          {src && (
            <Cropper
              image={src}
              crop={crop}
              zoom={zoom}
              minZoom={1}
              maxZoom={4}
              aspect={1}
              cropShape="round"
              showGrid={false}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={(_, pixels) => setArea(pixels)}
            />
          )}
        </div>

        <label className="grid gap-2">
          <span className="text-[12px] font-medium text-[#494C50]">Zoom</span>
          <input
            type="range"
            min={1}
            max={4}
            step={0.01}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="w-full accent-brand-blue"
          />
        </label>

        <DialogFooter className="gap-2 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              reset()
              onCancel()
            }}
            disabled={saving}
            className="h-10 rounded-[3px] border border-input bg-white px-4 text-[13px] font-medium text-brand-ink transition-colors hover:border-brand-blue/50 disabled:opacity-70"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || !area}
            className="h-10 rounded-[3px] border border-brand-blue bg-brand-blue px-4 text-[13px] font-semibold text-white transition-colors hover:bg-brand-blue-dark disabled:cursor-wait disabled:opacity-80"
          >
            {saving ? "Saving…" : "Use photo"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
