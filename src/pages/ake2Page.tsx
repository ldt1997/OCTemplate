import "@/styles/ake2-fonts.css";
import { Ake2Canvas } from "@/components/ake2/ake2Canvas";
import { ake2TemplateSpec } from "@/components/ake2/ake2Config";
import { Ake2Toolbar } from "@/components/ake2/ake2Toolbar";
import { Ake2Viewport } from "@/components/ake2/ake2Viewport";
import { useAke2Editor } from "@/components/ake2/useAke2Editor";
import { EditorShell } from "@/components/layout/editorShell";
import { ImageCropDialog } from "@/components/shared/imageCropDialog";
import { seoPages } from "@/data/siteMetadata";

export function Ake2Page() {
  const {
    form, resources, resourcesReady, fontsReady, errorMessage, setDrawError,
    canExport, isExporting, handleExport, onImagePositionChange, toolbarProps, backgroundCropDialogProps,
  } = useAke2Editor();

  return (
    <>
      <EditorShell
        seo={seoPages.ake2}
        title="明日方舟精二海报生成器"
        canExport={canExport}
        isExporting={isExporting}
        onExport={handleExport}
        error={errorMessage}
        renderToolbar={(variant) => <Ake2Toolbar variant={variant} {...toolbarProps} />}
      >
        <Ake2Viewport>
          {(displayWidth) => resources && fontsReady ? (
            <Ake2Canvas
              displayWidth={displayWidth} form={form} resources={resources} resourcesReady={resourcesReady}
              onDrawResult={setDrawError} onImagePositionChange={onImagePositionChange}
            />
          ) : !errorMessage && (
            <div role="status" className="flex aspect-[4/3] items-center justify-center text-sm text-muted-foreground">
              {fontsReady ? "正在加载海报图片…" : "正在加载模板字体…"}
            </div>
          )}
        </Ake2Viewport>
      </EditorShell>
      <ImageCropDialog
        title="裁剪背景图片"
        aspect={ake2TemplateSpec.canvasWidth / ake2TemplateSpec.canvasHeight}
        aspectLabel="4:3"
        {...backgroundCropDialogProps}
      />
    </>
  );
}
