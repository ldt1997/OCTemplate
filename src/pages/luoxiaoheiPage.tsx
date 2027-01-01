import "@/styles/luoxiaohei-fonts.css";
import { LuoxiaoheiCanvas } from "@/components/luoxiaohei/luoxiaoheiCanvas";
import { LuoxiaoheiPreview } from "@/components/luoxiaohei/luoxiaoheiPreview";
import { LuoxiaoheiToolbar } from "@/components/luoxiaohei/luoxiaoheiToolbar";
import { useLuoxiaoheiEditor } from "@/components/luoxiaohei/useLuoxiaoheiEditor";
import { EditorShell } from "@/components/layout/editorShell";
import { seoPages } from "@/data/siteMetadata";

export function LuoxiaoheiPage() {
  const {
    form,
    imageSize,
    fontsReady,
    isExporting,
    errorMessage,
    handleExport,
    handleImageTransformCommit,
    toolbarProps,
  } = useLuoxiaoheiEditor();

  return (
    <EditorShell
      seo={seoPages.luoxiaohei}
      title="罗小黑人物双色海报生成器"
      canExport={fontsReady}
      isExporting={isExporting}
      onExport={handleExport}
      error={errorMessage}
      renderToolbar={(variant) => <LuoxiaoheiToolbar variant={variant} {...toolbarProps} />}
      className="bg-muted"
    >
      <LuoxiaoheiCanvas>
        {(previewScale) => (
          <LuoxiaoheiPreview
            form={form}
            imageSize={imageSize}
            previewScale={previewScale}
            onImageTransformCommit={handleImageTransformCommit}
          />
        )}
      </LuoxiaoheiCanvas>
    </EditorShell>
  );
}
