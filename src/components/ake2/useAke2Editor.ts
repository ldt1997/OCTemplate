import { useEffect, useRef, useState } from "react";
import { ake2TemplateSpec, initialAke2FormState, type Ake2FormState, type Ake2Background } from "./ake2Config";
import { ake2Professions } from "./ake2Professions";
import { getAke2ImageSources, getAke2SelectionKey, type Ake2Point } from "./ake2Layout";
import { exportAke2Image } from "./ake2Poster";
import {
  disposeAke2ObjectUrl, ensureAke2FontsLoaded, loadAke2Image,
  loadAke2Resources, type Ake2Resources,
} from "./ake2Resources";

type TextField = "name" | "enName" | "watermark" | "description";

export function useAke2Editor() {
  const [form, setForm] = useState<Ake2FormState>(initialAke2FormState);
  const [resources, setResources] = useState<Ake2Resources | null>(null);
  const [resourceError, setResourceError] = useState<string | null>(null);
  const [fontError, setFontError] = useState<string | null>(null);
  const [fontsReady, setFontsReady] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const [isImageLoading, setIsImageLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const exportLock = useRef(false);
  const mounted = useRef(false);
  const uploadVersion = useRef(0);
  const ownedUrls = useRef(new Set<string>());
  const currentImageUrl = useRef<string | null>(null);
  const currentLogoUrl = useRef<string | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [isLogoLoading, setIsLogoLoading] = useState(false);
  const logoUploadVersion = useRef(0);
  const backgroundUploadVersion = useRef(0);
  const currentBackgroundUrl = useRef<string | null>(null);
  const [backgroundDraft, setBackgroundDraft] = useState<Ake2Background | null>(null);
  const [backgroundError, setBackgroundError] = useState<string | null>(null);
  const [isBackgroundLoading, setIsBackgroundLoading] = useState(false);

  const releaseUrl = (url: string) => {
    if (ownedUrls.current.delete(url)) disposeAke2ObjectUrl(url);
  };

  useEffect(() => {
    let active = true;
    mounted.current = true;
    void ensureAke2FontsLoaded().then(() => {
      if (active) setFontsReady(true);
    }).catch(() => {
      if (active) setFontError("模板字体加载失败，请刷新页面重试。");
    });
    const urls = ownedUrls.current;
    return () => {
      active = false;
      mounted.current = false;
      uploadVersion.current += 1;
      logoUploadVersion.current += 1;
      backgroundUploadVersion.current += 1;
      urls.forEach(disposeAke2ObjectUrl);
      urls.clear();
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
  const canExport = resourcesReady && fontsReady && !resourceError && !isImageLoading && !isLogoLoading && !isBackgroundLoading && !backgroundDraft && !isExporting;

  const handleExport = async () => {
    if (!canExport || !resources || exportLock.current) return;
    exportLock.current = true;
    setIsExporting(true);
    setExportError(null);
    try {
      // 捕获点击时的表单与已解码资源；导出期间继续编辑不会改变本次导出。
      const blob = await exportAke2Image(form, resources);
      if (!mounted.current) return;
      const url = URL.createObjectURL(blob);
      ownedUrls.current.add(url);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${ake2TemplateSpec.filePrefix}_${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => releaseUrl(url), 1000);
    } catch (error) {
      if (mounted.current) setExportError(error instanceof Error ? error.message : "导出失败，请重试。");
    } finally {
      exportLock.current = false;
      if (mounted.current) setIsExporting(false);
    }
  };

  const onUpload = async (file: File | null) => {
    if (!file) return;
    const version = ++uploadVersion.current;
    setIsImageLoading(false);
    setImageError(null);
    if (!ake2TemplateSpec.image.acceptedTypes.includes(file.type)) {
      setImageError("请上传 PNG、JPEG 或 WebP 图片。");
      return;
    }
    if (file.size > ake2TemplateSpec.image.maxBytes) {
      setImageError(`图片大小不能超过 ${ake2TemplateSpec.image.maxBytes / 1024 / 1024} MB。`);
      return;
    }

    const url = URL.createObjectURL(file);
    ownedUrls.current.add(url);
    setIsImageLoading(true);
    try {
      const image = await loadAke2Image(url);
      if (version !== uploadVersion.current) {
        releaseUrl(url);
        return;
      }
      const previousUrl = currentImageUrl.current;
      currentImageUrl.current = url;
      setForm((current) => ({
        ...current,
        image: { url, name: file.name, width: image.naturalWidth, height: image.naturalHeight },
        scale: 100,
        imagePosition: { ...ake2TemplateSpec.image.initialPosition },
      }));
      if (previousUrl) releaseUrl(previousUrl);
    } catch {
      releaseUrl(url);
      if (version === uploadVersion.current) setImageError("无法读取这张图片，请选择有效的 PNG、JPEG 或 WebP 文件。");
    } finally {
      if (version === uploadVersion.current) setIsImageLoading(false);
    }
  };

  const onLogoUpload = async (file: File | null) => {
    if (!file) return;
    const version = ++logoUploadVersion.current;
    setLogoError(null);
    setIsLogoLoading(false);
    const spec = ake2TemplateSpec.collabLogoUpload;
    if (!spec.acceptedTypes.includes(file.type)) {
      setLogoError("请上传 PNG、JPEG 或 WebP 图片。");
      return;
    }
    if (file.size > spec.maxBytes) {
      setLogoError(`LOGO 大小不能超过 ${spec.maxBytes / 1024 / 1024} MB。`);
      return;
    }
    const url = URL.createObjectURL(file);
    ownedUrls.current.add(url);
    setIsLogoLoading(true);
    try {
      const image = await loadAke2Image(url);
      if (version !== logoUploadVersion.current) {
        releaseUrl(url);
        return;
      }
      const previousUrl = currentLogoUrl.current;
      currentLogoUrl.current = url;
      setForm((current) => ({
        ...current,
        collabLogo: { url, name: file.name, width: image.naturalWidth, height: image.naturalHeight },
      }));
      if (previousUrl) releaseUrl(previousUrl);
    } catch {
      releaseUrl(url);
      if (version === logoUploadVersion.current) setLogoError("无法读取 LOGO，请选择有效的 PNG、JPEG 或 WebP 文件。");
    } finally {
      if (version === logoUploadVersion.current) setIsLogoLoading(false);
    }
  };

  const onLogoRemove = () => {
    logoUploadVersion.current += 1;
    if (currentLogoUrl.current) releaseUrl(currentLogoUrl.current);
    currentLogoUrl.current = null;
    setForm((current) => ({ ...current, collabLogo: null }));
    setIsLogoLoading(false);
    setLogoError(null);
  };

  const onBackgroundUpload = async (file: File | null) => {
    if (!file) return;
    const version = ++backgroundUploadVersion.current;
    setBackgroundError(null);
    setIsBackgroundLoading(false);
    const spec = ake2TemplateSpec.backgroundUpload;
    if (!spec.acceptedTypes.includes(file.type)) {
      setBackgroundError("请上传 PNG、JPEG 或 WebP 图片。");
      return;
    }
    if (file.size > spec.maxBytes) {
      setBackgroundError(`背景图片大小不能超过 ${spec.maxBytes / 1024 / 1024} MB。`);
      return;
    }
    const url = URL.createObjectURL(file);
    ownedUrls.current.add(url);
    setIsBackgroundLoading(true);
    try {
      const image = await loadAke2Image(url);
      if (version !== backgroundUploadVersion.current) { releaseUrl(url); return; }
      const aspect = ake2TemplateSpec.canvasWidth / ake2TemplateSpec.canvasHeight;
      const width = Math.min(image.naturalWidth, image.naturalHeight * aspect);
      const height = width / aspect;
      setBackgroundDraft({ url, name: file.name, width: image.naturalWidth, height: image.naturalHeight,
        crop: { x: (image.naturalWidth - width) / 2, y: (image.naturalHeight - height) / 2, width, height } });
    } catch {
      releaseUrl(url);
      if (version === backgroundUploadVersion.current) setBackgroundError("无法读取背景图片，请选择有效的图片文件。");
    } finally {
      if (version === backgroundUploadVersion.current) setIsBackgroundLoading(false);
    }
  };

  const onBackgroundCancel = () => {
    if (backgroundDraft && backgroundDraft.url !== currentBackgroundUrl.current) releaseUrl(backgroundDraft.url);
    setBackgroundDraft(null);
  };

  const onBackgroundConfirm = (crop: Ake2Background["crop"]) => {
    if (!backgroundDraft) return;
    const previousUrl = currentBackgroundUrl.current;
    currentBackgroundUrl.current = backgroundDraft.url;
    setForm((current) => ({ ...current, backgroundImage: { ...backgroundDraft, crop } }));
    setBackgroundDraft(null);
    if (previousUrl && previousUrl !== backgroundDraft.url) releaseUrl(previousUrl);
  };

  const onBackgroundRemove = () => {
    backgroundUploadVersion.current += 1;
    if (currentBackgroundUrl.current) releaseUrl(currentBackgroundUrl.current);
    currentBackgroundUrl.current = null;
    setForm((current) => ({ ...current, backgroundImage: null }));
    setIsBackgroundLoading(false);
    setBackgroundError(null);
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
    form, resources, resourcesReady, resourceError, setResourceError, fontError, fontsReady,
    canExport, isExporting, exportError, handleExport, onImagePositionChange,
    backgroundCropDialogProps: { image: backgroundDraft, onCancel: onBackgroundCancel, onConfirm: onBackgroundConfirm },
    toolbarProps: {
      backgroundError, isBackgroundLoading, onBackgroundUpload, onBackgroundRemove,
      onBackgroundRecrop: () => setBackgroundDraft(form.backgroundImage),
      logoError, isLogoLoading, onLogoUpload, onLogoRemove,
      form, imageError, isImageLoading, onUpload,
      onProfessionChange, onBranchChange, onNumberChange,
      onTextChange: (field: TextField, value: string) => {
        setForm((current) => ({ ...current, [field]: value }));
      },
      onThemeColorChange: (value: string) => {
        if (/^#[\da-f]{6}$/i.test(value)) setForm((current) => ({ ...current, themeColor: value }));
      },
    },
  };
}
