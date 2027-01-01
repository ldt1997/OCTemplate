const imageCache = new Map<string, Promise<HTMLImageElement>>();

/** Share one request per key, and forget failures so the next call can retry. */
function loadCached(key: string, load: () => Promise<HTMLImageElement>) {
  const cached = imageCache.get(key);
  if (cached) return cached;
  const request = load().catch((error: unknown) => {
    imageCache.delete(key);
    throw error;
  });
  imageCache.set(key, request);
  return request;
}

async function decodeImage(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  if (!image.naturalWidth || !image.naturalHeight) throw new Error("图片尺寸无效。");
  return image;
}

export function loadImage(url: string) {
  return loadCached(url, () => decodeImage(url));
}

/** For SVGs without a fixed size (such as width="100%"), which browsers would decode at a default size. */
export function loadSvgImage(url: string, width: number, height: number) {
  return loadCached(`svg:${width}x${height}:${url}`, async () => {
    const response = await fetch(url);
    if (!response.ok) throw new Error("SVG 图片加载失败。");
    const svg = new DOMParser().parseFromString(await response.text(), "image/svg+xml").documentElement;
    if (svg.tagName !== "svg") throw new Error("SVG 图片格式无效。");
    svg.setAttribute("width", String(width));
    svg.setAttribute("height", String(height));
    const objectUrl = URL.createObjectURL(
      new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" }),
    );
    try {
      return await decodeImage(objectUrl);
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  });
}

/** Revoke an uploaded image's URL and drop its decoded copy from the cache. */
export function releaseObjectUrl(url: string) {
  imageCache.delete(url);
  URL.revokeObjectURL(url);
}
