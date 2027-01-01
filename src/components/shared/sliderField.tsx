import { Field, FieldContent, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Slider } from "@/components/ui/slider";

type SliderFieldProps = {
  id: string;
  label: string;
  value: number;
  range: { min: number; max: number; step: number };
  /** Current value with its unit, or a hint. */
  description: string;
  onChange: (value: number) => void;
};

export function SliderField({ id, label, value, range, description, onChange }: SliderFieldProps) {
  return (
    <Field>
      <FieldLabel id={id}>{label}</FieldLabel>
      <FieldContent>
        <Slider
          aria-labelledby={id}
          value={[value]}
          min={range.min}
          max={range.max}
          step={range.step}
          onValueChange={([next]) => onChange(next)}
        />
        <FieldDescription>{description}</FieldDescription>
      </FieldContent>
    </Field>
  );
}
