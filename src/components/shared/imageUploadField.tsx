import type { ReactNode } from "react";
import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { ImageUpload } from "@/hooks/useImageUpload";
import { describeImageRule, type ImageFileRule } from "@/lib/imageFile";

type ImageUploadFieldProps = {
  id: string;
  label: string;
  rule: ImageFileRule;
  upload: Pick<ImageUpload, "error" | "isLoading" | "select">;
  /** Name of the image in use. */
  fileName?: string;
  /** Extra requirement shown after the file rule. */
  hint?: string;
  /** Controls for the image in use, such as a remove button. */
  children?: ReactNode;
};

export function ImageUploadField({ id, label, rule, upload, fileName, hint, children }: ImageUploadFieldProps) {
  const helpId = `${id}-help`;
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <FieldContent>
        <Input
          id={id}
          type="file"
          accept={rule.acceptedTypes.join(",")}
          aria-describedby={helpId}
          aria-invalid={!!upload.error}
          onChange={(event) => {
            const file = event.target.files?.[0] ?? null;
            // Clear the input so the same file can be selected again.
            event.target.value = "";
            void upload.select(file);
          }}
        />
        {children}
        <FieldDescription id={helpId}>
          {describeImageRule(rule)}{hint && `，${hint}`}
        </FieldDescription>
        {fileName && <FieldDescription className="break-all">当前文件：{fileName}</FieldDescription>}
        {upload.isLoading && <p role="status" className="text-sm text-muted-foreground">正在读取图片…</p>}
        {upload.error && <p role="alert" className="text-sm text-destructive">{upload.error}</p>}
      </FieldContent>
    </Field>
  );
}
