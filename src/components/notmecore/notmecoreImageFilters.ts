type NotmecoreImageFilterOptions = {
  saturation: number;
  contrast: number;
};

type CachedCanvas = { src: string; key: string; canvas: HTMLCanvasElement };

// Only the latest canvas of each kind is kept, because one can take tens of MB.
// The base makes filter sliders cheaper; the filtered result makes every other edit cheaper.
let baseCache: CachedCanvas | null = null;
let filteredCache: CachedCanvas | null = null;

function createFilterCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) {
    throw new Error("当前环境不支持滤镜画布。");
  }

  return { canvas, context };
}

function getBaseImageCanvas(
  image: HTMLImageElement,
  width: number,
  height: number,
) {
  const key = `${image.src}::${width}x${height}`;
  if (baseCache?.key === key) {
    return baseCache.canvas;
  }

  const { canvas, context } = createFilterCanvas(width, height);
  context.drawImage(image, 0, 0, width, height);
  baseCache = { src: image.src, key, canvas };

  return canvas;
}

function clampChannel(value: number) {
  return value < 0 ? 0 : value > 255 ? 255 : value;
}

/** Runs once per pixel over the whole image, so it avoids allocating inside the loop. */
function applyFilters(
  data: Uint8ClampedArray,
  { saturation, contrast }: NotmecoreImageFilterOptions,
) {
  for (let index = 0; index < data.length; index += 4) {
    let red = data[index];
    let green = data[index + 1];
    let blue = data[index + 2];

    if (saturation !== 1) {
      const luminance = red * 0.2126 + green * 0.7152 + blue * 0.0722;
      red = clampChannel(luminance + (red - luminance) * saturation);
      green = clampChannel(luminance + (green - luminance) * saturation);
      blue = clampChannel(luminance + (blue - luminance) * saturation);
    }

    if (contrast !== 1) {
      red = clampChannel((red - 128) * contrast + 128);
      green = clampChannel((green - 128) * contrast + 128);
      blue = clampChannel((blue - 128) * contrast + 128);
    }

    data[index] = red;
    data[index + 1] = green;
    data[index + 2] = blue;
  }
}

/** The returned canvas is shared with the cache, so callers must only read from it. */
export function createFilteredImageCanvas(
  image: HTMLImageElement,
  width: number,
  height: number,
  options: NotmecoreImageFilterOptions,
) {
  const { saturation, contrast } = options;
  const key = `${image.src}::${width}x${height}::${saturation}::${contrast}`;
  if (filteredCache?.key === key) {
    return filteredCache.canvas;
  }

  const baseCanvas = getBaseImageCanvas(image, width, height);
  if (saturation === 1 && contrast === 1) {
    return baseCanvas;
  }

  const { canvas, context } = createFilterCanvas(width, height);
  context.drawImage(baseCanvas, 0, 0);
  const imageData = context.getImageData(0, 0, width, height);
  applyFilters(imageData.data, options);
  context.putImageData(imageData, 0, 0);
  filteredCache = { src: image.src, key, canvas };

  return canvas;
}

export function clearNotmecoreFilterCache(src: string | null) {
  if (baseCache?.src === src) {
    baseCache = null;
  }
  if (filteredCache?.src === src) {
    filteredCache = null;
  }
}
