import { useEffect, useRef, useState } from "react";
import type { CropArea } from "@/components/shared/imageCropDialog";
import { useImageUpload } from "@/hooks/useImageUpload";
import { downloadBlob } from "@/lib/exportImage";
import { ake2TemplateSpec, initialAke2FormState, type Ake2FormState } from "./ake2Config";
import { ake2Professions } from "./ake2Professions";
import { getAke2ImageSources, getAke2SelectionKey, type Ake2Point } from "./ake2Layout";
import { exportAke2Image } from "./ake2Poster";
import { ensureAke2FontsLoaded, loadAke2Resources, type Ake2Resources } from "./ake2Resources";

type TextField = "name" | "enName" | "watermark" | "description";

export function useAke2Editor() {
  const [form, setForm] = useState<Ake2FormState>(initialAke2FormState);
  const [resources, setResources] = useState<Ake2Resources | null>(null);
  const [resourceError, setResourceError] = useState<string | null>(null);
  const [drawError, setDrawError] = useState<string | null>(null);
  const [fontError, setFontError] = useState<string | null>(null);
  const [fontsReady, setFontsReady] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const exportLock = useRef(false);
  const mounted = useRef(false);

  const characterUpload = useImageUpload({
    rule: ake2TemplateSpec.image,
    label: "立绘",
    onLoad: (image) => setForm((current) => ({
      ...current, image, scale: 100, imagePosition: { ...ake2TemplateSpec.image.initialPosition },
    })),
  });
  const logoUpload = useImageUpload({
    rule: ake2TemplateSpec.collabLogoUpload,
    label: "LOGO",
    onLoad: (collabLogo) => setForm((current) => ({ ...current, collabLogo })),
  });
  // Without onLoad, each background waits as a draft until its crop is confirmed.
  const backgroundUpload = useImageUpload({ rule: ake2TemplateSpec.backgroundUpload, label: "背景图片" });
  const backgroundDraft = backgroundUpload.draft;
  const isUploading = characterUpload.isLoading || logoUpload.isLoading || backgroundUpload.isLoading;

  useEffect(() => {
    let active = true;
    mounted.current = true;
    void ensureAke2FontsLoaded().then(() => {
      if (active) setFontsReady(true);
    }).catch(() => {
      if (active) setFontError("模板字体加载失败，请刷新页面重试。");
    });
    return () => {
      active = false;
      mounted.current = false;
    };
  }, []);

  const imageSources = getAke2ImageSources(form);
  const selectionKey = getAke2SelectionKey(imageSources);

  useEffect(() => {
    let active = true;
    setResourceError(null);
    void loadAke2Resources(imageSources).then((loaded) => {
      if (active) setResources(loaded);
    }).catch(() => {
      if (active) setResourceError("海报图片加载失败，请重新选择图片、职业或刷新页面重试。");
    });
    return () => { active = false; };
    // selectionKey covers every field that changes an image; other edits only redraw.
  }, [selectionKey]);

  const resourcesReady = resources?.selectionKey === selectionKey;
  const canExport = resourcesReady && fontsReady && !resourceError && !drawError && !isUploading && !backgroundDraft && !isExporting;

  const handleExport = async () => {
    if (!canExport || !resources || exportLock.current) return;
    exportLock.current = true;
    setIsExporting(true);
    setExportError(null);
    try {
      // 捕获点击时的表单与已解码资源；导出期间继续编辑不会改变本次导出。
      const blob = await exportAke2Image(form, resources);
      if (!mounted.current) return;
      downloadBlob(blob, `${ake2TemplateSpec.filePrefix}_${Date.now()}.png`);
    } catch (error) {
      if (mounted.current) setExportError(error instanceof Error ? error.message : "导出失败，请重试。");
    } finally {
      exportLock.current = false;
      if (mounted.current) setIsExporting(false);
    }
  };

  const onLogoRemove = () => {
    logoUpload.remove();
    setForm((current) => ({ ...current, collabLogo: null }));
  };

  const onBackgroundConfirm = (crop: CropArea) => {
    const image = backgroundUpload.confirmDraft();
    if (image) setForm((current) => ({ ...current, backgroundImage: { ...image, crop } }));
  };

  const onBackgroundRemove = () => {
    backgroundUpload.remove();
    setForm((current) => ({ ...current, backgroundImage: null }));
  };

  const onProfessionChange = (value: string) => {
    const profession = ake2Professions.find((item) => item.value === value);
    if (!profession) return;
    setForm((current) => ({
      ...current, profession: profession.value, branch: profession.branches[0].value,
    }));
  };

  const onBranchChange = (value: string) => {
    setForm((current) => {
      const profession = ake2Professions.find((item) => item.value === current.profession);
      const branch = profession?.branches.find((item) => item.value === value);
      return branch ? { ...current, branch: branch.value } : current;
    });
  };

  const onNumberChange = (field: "scale" | "rarity" | "logoScale", value: number) => {
    if (!Number.isFinite(value)) return;
    const range = field === "logoScale" ? ake2TemplateSpec.logoScale
      : field === "scale" ? ake2TemplateSpec.image.scale : ake2TemplateSpec.rarity;
    const clamped = Math.max(range.min, Math.min(range.max, value));
    const rounded = Number((range.min + Math.round((clamped - range.min) / range.step) * range.step).toFixed(2));
    setForm((current) => ({ ...current, [field]: rounded }));
  };

  const onImagePositionChange = (position: Ake2Point) => {
    if (!Number.isFinite(position.x) || !Number.isFinite(position.y)) return;
    setForm((current) => ({ ...current, imagePosition: position }));
  };

  return {
    form, resources, resourcesReady, fontsReady, setDrawError,
    errorMessage: resourceError || fontError || drawError || exportError,
    canExport, isExporting, handleExport, onImagePositionChange,
    backgroundCropDialogProps: {
      image: backgroundDraft,
      // Recropping the image in use starts from its previous selection.
      initialCrop: backgroundDraft?.url === form.backgroundImage?.url ? form.backgroundImage?.crop : undefined,
      onCancel: backgroundUpload.cancelDraft,
      onConfirm: onBackgroundConfirm,
    },
    toolbarProps: {
      form, characterUpload, logoUpload, onLogoRemove,
      backgroundUpload, onBackgroundRemove, onBackgroundRecrop: backgroundUpload.reopenDraft,
      onProfessionChange, onBranchChange, onNumberChange,
      onTextChange: (field: TextField, value: string) => {
        setForm((current) => ({ ...current, [field]: value }));
      },
      onThemeColorChange: (value: string) => {
        setForm((current) => ({ ...current, themeColor: value }));
      },
    },
  };
}
