import { useEffect, useRef } from "react";
import type { BrFormState } from "@/components/br/brConfig";
import { brTemplateSpec } from "@/components/br/brConfig";
import type { BrDisplaySize } from "@/components/br/brLayout";
import { drawBrFrame } from "@/components/br/brRenderer";
import { loadBrFrameImages } from "@/components/br/brResources";

type BrCanvasProps = {
  form: BrFormState;
  fontsReady: boolean;
  displaySize: BrDisplaySize;
};

export function BrCanvas({ form, fontsReady, displaySize }: BrCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !fontsReady) {
      return;
    }

    const context = canvas.getContext("2d");
    if (!context) {
      return;
    }

    let cancelled = false;
    let drawRequest: number | null = null;

    void loadBrFrameImages(form)
      .then((images) => {
        // The form has changed, so drop this frame and let the newer effect draw.
        if (cancelled) {
          return;
        }

        drawRequest = requestAnimationFrame(() => {
          drawBrFrame(context, form, images);
        });
      })
      .catch((error) => {
        if (!cancelled) {
          console.error("BR 预览绘制失败", error);
        }
      });

    return () => {
      cancelled = true;

      if (drawRequest !== null) {
        cancelAnimationFrame(drawRequest);
      }
    };
  }, [form, fontsReady]);

  return (
    <canvas
      ref={canvasRef}
      width={brTemplateSpec.canvasWidth}
      height={brTemplateSpec.canvasHeight}
      className="block h-auto max-w-none bg-black select-none touch-none"
      style={{
        width: `${displaySize.width}px`,
        height: `${displaySize.height}px`,
      }}
    />
  );
}
