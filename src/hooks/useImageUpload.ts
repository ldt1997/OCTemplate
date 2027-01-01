import { useEffect, useRef, useState } from "react";
import { formatImageTypes, validateImageFile, type ImageFileRule } from "@/lib/imageFile";
import { loadImage, releaseObjectUrl } from "@/lib/imageResource";

export type UploadedImage = {
  url: string;
  name: string;
  width: number;
  height: number;
};

type ImageUploadOptions = {
  rule: ImageFileRule;
  /** Names the image in error messages, such as "立绘". */
  label: string;
  /** Use each image as soon as it loads. Omit it to hold the image in `draft` until confirmDraft(). */
  onLoad?: (image: UploadedImage) => void;
};

export type ImageUpload = ReturnType<typeof useImageUpload>;

/**
 * Validates and decodes one uploaded image, and owns its object URLs.
 * The image in use is only replaced once a new one has loaded (and been confirmed, when using drafts).
 */
export function useImageUpload({ rule, label, onLoad }: ImageUploadOptions) {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [draft, setDraft] = useState<UploadedImage | null>(null);
  const current = useRef<UploadedImage | null>(null);
  const ownedUrls = useRef(new Set<string>());
  // Bumped by every newer action, so an older load can tell that it is stale.
  const version = useRef(0);

  const release = (url: string) => {
    if (ownedUrls.current.delete(url)) releaseObjectUrl(url);
  };

  useEffect(() => {
    const urls = ownedUrls.current;
    return () => {
      version.current += 1;
      urls.forEach(releaseObjectUrl);
      urls.clear();
    };
  }, []);

  const replaceCurrent = (image: UploadedImage | null) => {
    const previous = current.current;
    current.current = image;
    if (previous && previous.url !== image?.url) release(previous.url);
  };

  const discardDraft = () => {
    // After reopenDraft() the draft is the image in use, which must survive a cancel.
    if (draft && draft.url !== current.current?.url) release(draft.url);
    setDraft(null);
  };

  const select = async (file: File | null) => {
    if (!file) return;
    const requestVersion = ++version.current;
    const isStale = () => requestVersion !== version.current;
    const validationError = validateImageFile(file, rule, label);
    setError(validationError);
    setIsLoading(!validationError);
    if (validationError) return;
    discardDraft();

    const url = URL.createObjectURL(file);
    ownedUrls.current.add(url);
    try {
      const { naturalWidth: width, naturalHeight: height } = await loadImage(url);
      if (isStale()) {
        release(url);
        return;
      }
      const image = { url, name: file.name, width, height };
      if (onLoad) {
        onLoad(image);
        replaceCurrent(image);
      } else {
        setDraft(image);
      }
    } catch {
      release(url);
      if (!isStale()) setError(`无法读取${label}，请选择有效的 ${formatImageTypes(rule)} 文件。`);
    } finally {
      if (!isStale()) setIsLoading(false);
    }
  };

  return {
    error,
    isLoading,
    draft,
    select,
    /** Put the draft in use and return it, so the caller can store it together with its crop. */
    confirmDraft: () => {
      if (draft) replaceCurrent(draft);
      setDraft(null);
      return draft;
    },
    cancelDraft: discardDraft,
    /** Edit the image in use again, for example to crop it differently. */
    reopenDraft: () => setDraft(current.current),
    /** The caller must also clear the image from its own state. */
    remove: () => {
      version.current += 1;
      discardDraft();
      replaceCurrent(null);
      setError(null);
      setIsLoading(false);
    },
  };
}
