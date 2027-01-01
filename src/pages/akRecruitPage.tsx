import "@/styles/akRecruit-fonts.css";
import { AkRecruitCanvas } from "@/components/akRecruit/akRecruitCanvas";
import { AkRecruitPreview } from "@/components/akRecruit/akRecruitPreview";
import { AkRecruitToolbar } from "@/components/akRecruit/akRecruitToolbar";
import { useAkRecruitEditor } from "@/components/akRecruit/useAkRecruitEditor";
import { EditorShell } from "@/components/layout/editorShell";
import { seoPages } from "@/data/siteMetadata";

export function AkRecruitPage() {
  const {
    form,
    imageSize,
    fontsReady,
    isExporting,
    errorMessage,
    handleExport,
    handleImageTransformCommit,
    toolbarProps,
  } = useAkRecruitEditor();

  return (
    <EditorShell
      seo={seoPages.akRecruit}
      title="明日方舟干员招募界面生成器"
      canExport={fontsReady}
      isExporting={isExporting}
      onExport={handleExport}
      error={errorMessage}
      renderToolbar={(variant) => <AkRecruitToolbar variant={variant} {...toolbarProps} />}
      className="bg-muted"
    >
      <AkRecruitCanvas>
        {(previewScale) => (
          <AkRecruitPreview
            form={form}
            imageSize={imageSize}
            previewScale={previewScale}
            onImageTransformCommit={handleImageTransformCommit}
          />
        )}
      </AkRecruitCanvas>
    </EditorShell>
  );
}
