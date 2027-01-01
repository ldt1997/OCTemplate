import "@/styles/fancam-fonts.css";
import { FancamBackgroundCropDialog } from "@/components/fancam/fancamBackgroundCropDialog";
import { FancamCanvas } from "@/components/fancam/fancamCanvas";
import { FancamToolbar } from "@/components/fancam/fancamToolbar";
import { FancamViewport } from "@/components/fancam/fancamViewport";
import { useFancamEditor } from "@/components/fancam/useFancamEditor";
import { EditorShell } from "@/components/layout/editorShell";
import { seoPages } from "@/data/siteMetadata";

export function FancamPage() {
  const {
    fontsReady,
    isExporting,
    errorMessage,
    canExport,
    handleExport,
    canvasProps,
    toolbarProps,
    backgroundCropDialogProps,
  } = useFancamEditor();

  return (
    <>
      <EditorShell
        seo={seoPages.fancam}
        title="舞台直拍封面生成器"
        canExport={canExport}
        isExporting={isExporting}
        onExport={handleExport}
        error={errorMessage}
        renderToolbar={(variant) => <FancamToolbar variant={variant} {...toolbarProps} />}
      >
        <FancamViewport>
          {(displaySize) => (
            <FancamCanvas {...canvasProps} displaySize={displaySize} />
          )}
        </FancamViewport>
        {!fontsReady && !errorMessage && (
          <p role="status" className="absolute inset-x-0 top-0 z-20 bg-background/95 px-4 py-3 text-sm text-muted-foreground">
            正在加载模板字体…
          </p>
        )}
      </EditorShell>
      <FancamBackgroundCropDialog {...backgroundCropDialogProps} />
    </>
  );
}
