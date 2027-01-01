import "@/styles/br-fonts.css";
import { BrCanvas } from "@/components/br/brCanvas";
import { BrImageCropDialog } from "@/components/br/brImageCropDialog";
import { BrToolbar } from "@/components/br/brToolbar";
import { BrViewport } from "@/components/br/brViewport";
import { useBrEditor } from "@/components/br/useBrEditor";
import { EditorShell } from "@/components/layout/editorShell";
import { seoPages } from "@/data/siteMetadata";

export function BrPage() {
  const {
    form,
    fontsReady,
    isExporting,
    errorMessage,
    canExport,
    handleExport,
    cropDialogProps,
    toolbarProps,
  } = useBrEditor();

  return (
    <>
      <EditorShell
        seo={seoPages.br}
        title="《大逃杀》人物公式书生成器"
        canExport={canExport}
        isExporting={isExporting}
        onExport={handleExport}
        error={errorMessage}
        renderToolbar={(variant) => <BrToolbar variant={variant} {...toolbarProps} />}
      >
        <BrViewport>
          {(displaySize) => (
            <BrCanvas
              form={form}
              fontsReady={fontsReady}
              displaySize={displaySize}
            />
          )}
        </BrViewport>
      </EditorShell>
      <BrImageCropDialog {...cropDialogProps} />
    </>
  );
}
