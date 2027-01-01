import backgroundUrl from "@/assets/ake2/bg.webp";
import bannerUrl from "@/assets/ake2/banner.svg";
import bannerEffectUrl from "@/assets/ake2/banner-effect.webp";
import logoUrl from "@/assets/ake2/ak-logo.webp";
import collabBackgroundUrl from "@/assets/ake2/collab-event-new-operators-wrapper.webp";
import smallNameBackgroundUrl from "@/assets/ake2/small-en-name-bg.webp";
import starUrl from "@/assets/ake2/star.svg";
import attentionUrl from "@/assets/ake2/attention-icon.webp";
import arrowUrl from "@/assets/ake2/arrow.svg";
import rightDecorationUrl from "@/assets/ake2/right-deco.webp";
import { createFontLoader } from "@/lib/fontResource";
import { loadImage, loadSvgImage } from "@/lib/imageResource";
import { ake2TemplateSpec } from "./ake2Config";
import { getAke2SelectionKey, type Ake2ImageSources } from "./ake2Layout";

export const ensureAke2FontsLoaded = createFontLoader(Object.values(ake2TemplateSpec.fonts));

const staticUrls = {
  bannerEffect: bannerEffectUrl,
  background: backgroundUrl, banner: bannerUrl, logo: logoUrl,
  collabBackground: collabBackgroundUrl, smallNameBackground: smallNameBackgroundUrl,
  star: starUrl, attention: attentionUrl, arrow: arrowUrl, rightDecoration: rightDecorationUrl,
};
type StaticResources = Record<keyof typeof staticUrls, HTMLImageElement>;
let staticPromise: Promise<StaticResources> | null = null;

function loadStaticResources() {
  if (!staticPromise) {
    staticPromise = Promise.all(Object.entries(staticUrls).map(async ([key, url]) =>
      [key, await loadImage(url)] as const,
    )).then((entries) => Object.fromEntries(entries) as StaticResources).catch((error: unknown) => {
      staticPromise = null;
      throw error;
    });
  }
  return staticPromise;
}

export type Ake2Resources = StaticResources & {
  selectionKey: string;
  profession: HTMLImageElement;
  branch: HTMLImageElement;
  character: HTMLImageElement | null;
  collabLogo: HTMLImageElement | null;
  customBackground: HTMLImageElement | null;
};

export async function loadAke2Resources(sources: Ake2ImageSources): Promise<Ake2Resources> {
  const [images, profession, branch, character, collabLogo, customBackground] = await Promise.all([
    loadStaticResources(),
    // Profession logos declare width and height as 100%, so give them an explicit size.
    loadSvgImage(sources.profession, 650, 650),
    loadImage(sources.branch),
    sources.character ? loadImage(sources.character) : null,
    sources.collabLogo ? loadImage(sources.collabLogo) : null,
    sources.customBackground ? loadImage(sources.customBackground) : null,
  ]);
  return {
    ...images, selectionKey: getAke2SelectionKey(sources),
    profession, branch, character, collabLogo, customBackground,
  };
}
