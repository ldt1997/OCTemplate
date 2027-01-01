import { useEffect, useState } from "react";
import { FieldDescription } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const HEX_COLOR_PATTERN = /^#[\da-f]{6}$/i;

type ColorInputProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
};

/** Color swatch plus text field. Incomplete values stay in the field and never reach onChange. */
export function ColorInput({ id, label, value, onChange }: ColorInputProps) {
  const [draft, setDraft] = useState(value);
  const isValid = HEX_COLOR_PATTERN.test(draft);

  useEffect(() => setDraft(value), [value]);

  return (
    <>
      <div className="flex items-center gap-3">
        <Input
          id={id}
          type="color"
          value={value}
          className="h-10 w-16 shrink-0 rounded-none p-1"
          onChange={(event) => onChange(event.target.value)}
        />
        <Input
          aria-label={`${label}十六进制值`}
          aria-invalid={!isValid}
          value={draft}
          maxLength={7}
          onChange={(event) => {
            const nextDraft = event.target.value;
            setDraft(nextDraft);
            if (HEX_COLOR_PATTERN.test(nextDraft)) {
              onChange(nextDraft);
            }
          }}
          onBlur={() => setDraft(value)}
        />
      </div>
      {!isValid && (
        <FieldDescription>请输入完整的六位颜色值，例如 #FF0000。</FieldDescription>
      )}
    </>
  );
}
