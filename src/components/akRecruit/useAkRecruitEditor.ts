import { type ChangeEvent, useEffect, useState } from "react";
import {
  initialFormState,
  MAX_FILE_SIZE,
  MAX_FILE_SIZE_MB,
  MAX_ORGANIZATION_LOGO_FILE_SIZE,
  MAX_ORGANIZATION_LOGO_FILE_SIZE_MB,
  type ImageSize,
  type RecruitFormState,
} from "@/components/akRecruit/akRecruitConfig";
import {
  ensureRecruitFontsLoaded,
  exportRecruitImage,
  loadImage,
} from "@/components/akRecruit/akRecruitPoster";

type UpdateFormInput =
  | Partial<RecruitFormState>
  | ((current: RecruitFormState) => RecruitFormState);

export function useAkRecruitEditor() {
  const [form, setForm] = useState(initialFormState);
  const [imageSize, setImageSize] = useState<ImageSize | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [organizationLogoError, setOrganizationLogoError] = useState<string | null>(null);
  const [fontsReady, setFontsReady] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    void ensureRecruitFontsLoaded()
      .then(() => {
        if (active) {
          setFontsReady(true);
        }
      })
      .catch((error) => {
        console.error("字体加载失败", error);
        if (active) {
          setErrorMessage("模板字体加载失败，请刷新页面重试。");
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (form.imageUrl) {
        URL.revokeObjectURL(form.imageUrl);
      }
    };
  }, [form.imageUrl]);

  useEffect(() => {
    return () => {
      if (form.customOrganizationLogoUrl) {
        URL.revokeObjectURL(form.customOrganizationLogoUrl);
      }
    };
  }, [form.customOrganizationLogoUrl]);

  useEffect(() => {
    let cancelled = false;

    if (!form.imageUrl) {
      setImageSize(null);
      return;
    }

    void loadImage(form.imageUrl)
      .then((image) => {
        if (cancelled) {
          return;
        }

        setImageSize({
          width: image.width,
          height: image.height,
        });
      })
      .catch((error) => {
        if (!cancelled) {
          console.error("图片尺寸读取失败", error);
          setImageError("图片读取失败，请重新上传。");
          setImageSize(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [form.imageUrl]);

  const updateForm = (updater: UpdateFormInput) => {
    setForm((current) =>
      typeof updater === "function"
        ? updater(current)
        : { ...current, ...updater },
    );
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextFile = event.target.files?.[0] ?? null;

    if (!nextFile) {
      setImageError(null);
      updateForm((current) => {
        if (current.imageUrl) {
          URL.revokeObjectURL(current.imageUrl);
        }

        return {
          ...current,
          imageFile: null,
          imageUrl: null,
          imageScale: 1,
          imageOffsetX: 0,
          imageOffsetY: 0,
        };
      });
      return;
    }

    if (!["image/png", "image/jpeg"].includes(nextFile.type)) {
      setImageError("请上传 PNG 或 JPEG 图片。");
      event.target.value = "";
      return;
    }

    if (nextFile.size > MAX_FILE_SIZE) {
      setImageError(`图片大小不能超过 ${MAX_FILE_SIZE_MB}MB。`);
      event.target.value = "";
      return;
    }

    const nextUrl = URL.createObjectURL(nextFile);
    setImageError(null);
    updateForm((current) => {
      if (current.imageUrl) {
        URL.revokeObjectURL(current.imageUrl);
      }

      return {
        ...current,
        imageFile: nextFile,
        imageUrl: nextUrl,
        imageScale: 1,
        imageOffsetX: 0,
        imageOffsetY: 0,
      };
    });
  };

  const handleExport = async () => {
    try {
      setIsExporting(true);
      setErrorMessage(null);
      const imageBlob = await exportRecruitImage(form);
      const downloadUrl = URL.createObjectURL(imageBlob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `akrecruit_${Date.now()}.png`;
      link.click();
      setTimeout(() => {
        URL.revokeObjectURL(downloadUrl);
      }, 0);
    } catch (error) {
      console.error("导出失败", error);
      setErrorMessage("导出失败，请检查上传的图片后重试。");
    } finally {
      setIsExporting(false);
    }
  };

  const handleOrganizationLogoFileChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const input = event.target;
    const nextFile = event.target.files?.[0] ?? null;

    if (!nextFile) {
      setOrganizationLogoError(null);
      updateForm((current) => {
        if (current.customOrganizationLogoUrl) {
          URL.revokeObjectURL(current.customOrganizationLogoUrl);
        }

        return {
          ...current,
          customOrganizationLogoFile: null,
          customOrganizationLogoUrl: null,
        };
      });
      return;
    }

    if (!["image/png", "image/jpeg"].includes(nextFile.type)) {
      setOrganizationLogoError("请上传 PNG 或 JPEG 图片。");
      input.value = "";
      return;
    }

    if (nextFile.size > MAX_ORGANIZATION_LOGO_FILE_SIZE) {
      setOrganizationLogoError(
        `阵营 LOGO 大小不能超过 ${MAX_ORGANIZATION_LOGO_FILE_SIZE_MB}MB。`,
      );
      input.value = "";
      return;
    }

    const nextUrl = URL.createObjectURL(nextFile);
    setOrganizationLogoError(null);
    updateForm((current) => {
      if (current.customOrganizationLogoUrl) {
        URL.revokeObjectURL(current.customOrganizationLogoUrl);
      }

      return {
        ...current,
        customOrganizationLogoFile: nextFile,
        customOrganizationLogoUrl: nextUrl,
      };
    });
    input.value = "";
  };

  const handleImageTransformCommit = (
    next: Pick<
      RecruitFormState,
      "imageScale" | "imageOffsetX" | "imageOffsetY"
    >,
  ) => {
    updateForm(next);
  };

  return {
    form,
    imageSize,
    imageError,
    organizationLogoError,
    fontsReady,
    isExporting,
    errorMessage,
    updateForm,
    handleFileChange,
    handleOrganizationLogoFileChange,
    handleExport,
    handleImageTransformCommit,
    toolbarProps: {
      form,
      imageError,
      organizationLogoError,
      onFileChange: handleFileChange,
      onOrganizationLogoFileChange: handleOrganizationLogoFileChange,
      onTextChange: (field: "name" | "enName" | "intro", value: string) =>
        updateForm({ [field]: value } as Partial<RecruitFormState>),
      onToggleChange: (
        field:
          | "isNewOperator"
          | "showSeniorVoucher"
          | "showHeadhuntingContract",
        value: boolean,
      ) => updateForm({ [field]: value } as Partial<RecruitFormState>),
      onSliderChange: (field: "rarity", value: number) =>
        updateForm({ [field]: Math.round(value) } as Partial<RecruitFormState>),
      onImageScaleChange: (imageScale: number) => updateForm({ imageScale }),
      onOrganizationChange: (organization: RecruitFormState["organization"]) =>
        updateForm((current) => {
          if (current.customOrganizationLogoUrl) {
            URL.revokeObjectURL(current.customOrganizationLogoUrl);
          }

          return {
            ...current,
            organization,
            customOrganizationLogoFile: null,
            customOrganizationLogoUrl: null,
          };
        }),
      onProfessionChange: (profession: RecruitFormState["profession"]) =>
        updateForm({ profession }),
    },
  };
}
