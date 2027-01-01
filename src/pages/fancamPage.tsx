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
      </EditorShell>
      <FancamBackgroundCropDialog {...backgroundCropDialogProps} />
    </>
  );
}
