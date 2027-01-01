import { useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { UploadedImage } from "@/hooks/useImageUpload";

/** In pixels of the original image. */
export type CropArea = Area;

type ImageCropDialogProps = {
  /** The dialog is open while an image is set. */
  image: UploadedImage | null;
  /** Restores an earlier selection. Defaults to the largest centered area. */
  initialCrop?: CropArea;
  title: string;
  aspect: number;
  aspectLabel: string;
  onCancel: () => void;
  onConfirm: (crop: CropArea) => void;
};

function getCenteredCrop(image: UploadedImage, aspect: number): CropArea {
  const width = Math.min(image.width, image.height * aspect);
  const height = width / aspect;
  return { x: (image.width - width) / 2, y: (image.height - height) / 2, width, height };
}

function CropEditor({
  image, initialCrop, title, aspect, aspectLabel, onCancel, onConfirm,
}: ImageCropDialogProps & { image: UploadedImage }) {
  const [startCrop] = useState(() => initialCrop ?? getCenteredCrop(image, aspect));
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<CropArea | null>(null);
  // Leave room to restore a selection smaller than the default 3x limit.
  const maxZoom = Math.max(3, image.width / startCrop.width, image.height / startCrop.height);

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onCancel(); }}>
      <DialogContent className="max-h-[90dvh] max-w-3xl overflow-y-auto p-0">
        <DialogHeader className="border-b px-4 py-3">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>拖动图片并调整缩放，裁剪比例为 {aspectLabel}</DialogDescription>
        </DialogHeader>
        <div className="relative h-[42dvh] min-h-48 bg-black">
          <Cropper
            image={image.url}
            crop={crop}
            zoom={zoom}
            aspect={aspect}
            minZoom={1}
            maxZoom={maxZoom}
            objectFit="contain"
            showGrid={false}
            initialCroppedAreaPixels={startCrop}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropAreaChange={(_, pixels) => setArea(pixels)}
          />
        </div>
        <DialogFooter className="flex-row justify-end gap-2 px-4 py-4">
          <Button type="button" variant="outline" onClick={onCancel}>取消</Button>
          <Button type="button" disabled={!area} onClick={() => { if (area) onConfirm(area); }}>
            应用裁剪
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ImageCropDialog({ image, ...props }: ImageCropDialogProps) {
  return image ? <CropEditor key={image.url} image={image} {...props} /> : null;
}
