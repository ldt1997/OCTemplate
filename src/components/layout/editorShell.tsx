import type { ReactNode } from "react";
import { SlidersHorizontal } from "lucide-react";
import { AppLayout } from "@/components/layout/appLayout";
import { SeoMeta } from "@/components/seo/SeoMeta";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer";
import { Spinner } from "@/components/ui/spinner";
import { createWebApplicationJsonLd, type SeoMetadata } from "@/data/siteMetadata";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/utils";

export type ToolbarVariant = "desktop" | "mobile";

type EditorShellProps = {
  seo: SeoMetadata;
  /** Page heading for screen readers. */
  title: string;
  canExport: boolean;
  isExporting: boolean;
  onExport: () => void;
  error?: string | null;
  /** Only one variant is mounted at a time, so field ids do not need to include it. */
  renderToolbar: (variant: ToolbarVariant) => ReactNode;
  className?: string;
  /** The preview. */
  children: ReactNode;
};

/** Shared editor page: export button, parameter sidebar or drawer, error banner and SEO. */
export function EditorShell({
  seo, title, canExport, isExporting, onExport, error, renderToolbar, className, children,
}: EditorShellProps) {
  // Tailwind's lg breakpoint.
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  return (
    <AppLayout
      headerActions={
        <Button disabled={!canExport || isExporting} onClick={onExport}>
          {isExporting && <Spinner data-icon="inline-start" />}
          {isExporting ? "正在导出" : "导出"}
        </Button>
      }
      contentClassName={cn("h-[calc(100dvh-4rem)] overflow-hidden", className)}
    >
      <SeoMeta metadata={seo} structuredData={createWebApplicationJsonLd(seo)} structuredDataId={seo.path.slice(1)} />
      <h1 className="sr-only">{title}</h1>
      <div className="relative flex h-full">
        {isDesktop && (
          <aside className="h-full w-[21rem] shrink-0 border-r bg-background" aria-label="模板参数">
            {renderToolbar("desktop")}
          </aside>
        )}
        <section className="relative min-w-0 flex-1" aria-label="预览">
          {children}
          {error && (
            <p role="alert" className="absolute inset-x-0 top-0 z-20 bg-background/95 px-4 py-3 text-sm text-destructive">
              {error}
            </p>
          )}
          {!isDesktop && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center px-3 pb-[calc(env(safe-area-inset-bottom,0px)+32px)]">
              <Drawer>
                <DrawerTrigger asChild>
                  <Button type="button" variant="secondary" className="pointer-events-auto rounded-full border bg-background/95 shadow-lg backdrop-blur">
                    <SlidersHorizontal />调整参数
                  </Button>
                </DrawerTrigger>
                <DrawerContent overlayClassName="bg-transparent">
                  <DrawerTitle className="sr-only">模板参数</DrawerTitle>
                  <DrawerDescription className="sr-only">设置图片、文字和样式。</DrawerDescription>
                  <div className="max-h-[50dvh] overflow-y-auto pb-[env(safe-area-inset-bottom,0px)]" data-vaul-no-drag>
                    {renderToolbar("mobile")}
                  </div>
                </DrawerContent>
              </Drawer>
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
}
