import type { ComponentType } from "react";
import ake2Preview from "@/assets/ake2/preview.webp";
import akrecruitPreview from "@/assets/akrecruit/preview.webp";
import luoxiaoheiPreview from "@/assets/luoxiaohei/preview.webp";
import notmecorePreview from "@/assets/notmecore/preview.webp";
import brPreview from "@/assets/br/preview.webp";
import fancamPreview from "@/assets/fancam/preview.webp";
import { seoPages } from "@/data/siteMetadata";

type TemplateKey = Exclude<keyof typeof seoPages, "home">;

type TemplateEntry = {
  name: string;
  tag: string;
  description: string;
  previewImage: string;
  /** Keep the import() literal so that Vite splits each page into its own chunk. */
  load: () => Promise<{ default: ComponentType }>;
};

// Every key must match an entry in seoPages, which also holds the path. The order here is the order on the home page.
const templates: Record<TemplateKey, TemplateEntry> = {
  ake2: {
    name: "明日方舟干员精二海报",
    tag: "明日方舟",
    description: "生成仿明日方舟干员精二海报",
    previewImage: ake2Preview,
    load: async () => ({ default: (await import("@/pages/ake2Page")).Ake2Page }),
  },
  akRecruit: {
    name: "明日方舟干员招募界面",
    tag: "明日方舟",
    description: "生成仿明日方舟干员招募界面",
    previewImage: akrecruitPreview,
    load: async () => ({ default: (await import("@/pages/akRecruitPage")).AkRecruitPage }),
  },
  fancam: {
    name: "舞台直拍封面",
    tag: "舞台直拍",
    description: "K-POP 打歌舞台直拍封面",
    previewImage: fancamPreview,
    load: async () => ({ default: (await import("@/pages/fancamPage")).FancamPage }),
  },
  luoxiaohei: {
    name: "罗小黑人物双色海报",
    tag: "罗小黑",
    description: "上传图片并提取主题双色，一键生成风格统一的人物海报",
    previewImage: luoxiaoheiPreview,
    load: async () => ({ default: (await import("@/pages/luoxiaoheiPage")).LuoxiaoheiPage }),
  },
  notmecore: {
    name: "GLITCH & ASCII ART",
    tag: "NOT ME",
    description: "生成故障艺术风格的图像",
    previewImage: notmecorePreview,
    load: async () => ({ default: (await import("@/pages/notmecorePage")).NotmecorePage }),
  },
  br: {
    name: "《大逃杀》人物公式书",
    tag: "大逃杀",
    description: "生成《大逃杀》人物公式书风格角色档案图",
    previewImage: brPreview,
    load: async () => ({ default: (await import("@/pages/brPage")).BrPage }),
  },
};

export type TemplateItem = TemplateEntry & { id: TemplateKey; path: string };

export const templateList: TemplateItem[] = (Object.keys(templates) as TemplateKey[]).map((id) => ({
  id,
  path: seoPages[id].path,
  ...templates[id],
}));
