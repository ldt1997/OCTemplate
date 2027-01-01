import "@/styles/notmecore-fonts.css";
import { NotmecoreCanvas } from "@/components/notmecore/notmecoreCanvas";
import { NotmecoreToolbar } from "@/components/notmecore/notmecoreToolbar";
import { NotmecoreViewport } from "@/components/notmecore/notmecoreViewport";
import { useNotmecoreEditor } from "@/components/notmecore/useNotmecoreEditor";
import { EditorShell } from "@/components/layout/editorShell";
import { seoPages } from "@/data/siteMetadata";

export function NotmecorePage() {
  const {
    form,
    imageSize,
    previewRenderSize,
    fontsReady,
    isExporting,
    errorMessage,
    canExport,
    handleExport,
    toolbarProps,
  } = useNotmecoreEditor();

  return (
    <EditorShell
      seo={seoPages.notmecore}
      title="GLITCH & ASCII ART 图片生成器"
      canExport={canExport}
      isExporting={isExporting}
      onExport={handleExport}
      error={errorMessage}
      renderToolbar={(variant) => <NotmecoreToolbar variant={variant} {...toolbarProps} />}
    >
      <NotmecoreViewport imageSize={imageSize}>
        {(displaySize) => (
          <NotmecoreCanvas
            form={form}
            fontsReady={fontsReady}
            imageSize={imageSize}
            previewRenderSize={previewRenderSize}
            displaySize={displaySize}
          />
        )}
      </NotmecoreViewport>
    </EditorShell>
  );
}
