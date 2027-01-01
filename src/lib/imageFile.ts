export type ImageFileRule = {
  acceptedTypes: readonly string[];
  maxBytes: number;
};

const typeLabels: Record<string, string> = {
  "image/png": "PNG",
  "image/jpeg": "JPEG",
  "image/webp": "WebP",
};

export function formatImageTypes(rule: ImageFileRule) {
  return rule.acceptedTypes.map((type) => typeLabels[type] ?? type).join("、");
}

function formatMaxSize(rule: ImageFileRule) {
  return `${rule.maxBytes / 1024 / 1024} MB`;
}

export function describeImageRule(rule: ImageFileRule) {
  return `支持 ${formatImageTypes(rule)}，最大 ${formatMaxSize(rule)}`;
}

/** Returns a message for the user, or null when the file is acceptable. */
export function validateImageFile(file: File, rule: ImageFileRule, label: string) {
  if (!rule.acceptedTypes.includes(file.type)) {
    return `${label}格式不支持，请上传 ${formatImageTypes(rule)} 图片。`;
  }
  if (file.size > rule.maxBytes) return `${label}大小不能超过 ${formatMaxSize(rule)}。`;
  return null;
}
