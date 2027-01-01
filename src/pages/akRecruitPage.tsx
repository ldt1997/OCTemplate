import "@/styles/akRecruit-fonts.css";
import { SlidersHorizontal } from "lucide-react";
import { AkRecruitCanvas } from "@/components/akRecruit/akRecruitCanvas";
import { AkRecruitPreview } from "@/components/akRecruit/akRecruitPreview";
import { AkRecruitToolbar } from "@/components/akRecruit/akRecruitToolbar";
import { useAkRecruitEditor } from "@/components/akRecruit/useAkRecruitEditor";
import { AppLayout } from "@/components/layout/appLayout";
import { SeoMeta } from "@/components/seo/SeoMeta";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTrigger } from "@/components/ui/drawer";
import { Spinner } from "@/components/ui/spinner";
import { createWebApplicationJsonLd, seoPages } from "@/data/siteMetadata";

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
    <AppLayout
      headerActions={
        <Button onClick={handleExport} disabled={isExporting || !fontsReady}>
          {isExporting && <Spinner data-icon="inline-start" />}
          导出
        </Button>
      }
      contentClassName="h-[calc(100dvh-4rem)] overflow-hidden bg-muted"
    >
      <SeoMeta
        metadata={seoPages.akRecruit}
        structuredData={createWebApplicationJsonLd(seoPages.akRecruit)}
        structuredDataId="akrecruit"
      />
      <div className="relative flex h-full">
        <h1 className="sr-only">明日方舟干员招募界面生成器</h1>
        <aside className="hidden h-full w-80 shrink-0 border-r bg-background lg:block">
          <AkRecruitToolbar variant="desktop" {...toolbarProps} />
        </aside>

        <section className="relative min-w-0 flex-1">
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

          {errorMessage && (
            <p
              role="alert"
              className="absolute inset-x-0 top-0 z-20 bg-background/95 px-4 py-3 text-sm text-destructive"
            >
              {errorMessage}
            </p>
          )}

          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 lg:hidden">
            <Drawer>
              <DrawerTrigger asChild>
                <div className="pointer-events-none flex justify-center px-3 pb-[calc(env(safe-area-inset-bottom,0px)+32px)]">
                  <Button
                    type="button"
                    variant="secondary"
                    className="pointer-events-auto rounded-full border bg-background/95 shadow-lg backdrop-blur"
                  >
                    <SlidersHorizontal />
                    调整参数
                  </Button>
                </div>
              </DrawerTrigger>

              <DrawerContent overlayClassName="bg-transparent">
                <div className="max-h-[50dvh] overflow-y-auto">
                  <AkRecruitToolbar variant="mobile" {...toolbarProps} />
                </div>
              </DrawerContent>
            </Drawer>
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
