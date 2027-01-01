import type { ReactNode } from "react";
import type { ToolbarVariant } from "@/components/layout/editorShell";
import { ake2TemplateSpec } from "./ake2Config";
import { ake2Professions } from "./ake2Professions";
import type { useAke2Editor } from "./useAke2Editor";
import { ColorInput } from "@/components/shared/colorInput";
import { ImageUploadField } from "@/components/shared/imageUploadField";
import { SliderField } from "@/components/shared/sliderField";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type Ake2ToolbarProps = ReturnType<typeof useAke2Editor>["toolbarProps"] & {
  variant: ToolbarVariant;
};

function Section({
  legend,
  description,
  children,
}: {
  legend: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <FieldSet>
      <FieldLegend>{legend}</FieldLegend>
      <FieldDescription>{description}</FieldDescription>
      <FieldGroup>{children}</FieldGroup>
    </FieldSet>
  );
}

export function Ake2Toolbar({
  variant,
  form,
  characterUpload,
  logoUpload, onLogoRemove,
  backgroundUpload, onBackgroundRemove, onBackgroundRecrop,
  onProfessionChange,
  onBranchChange,
  onNumberChange,
  onTextChange,
  onThemeColorChange,
}: Ake2ToolbarProps) {
  const id = (field: string) => `ake2-${field}`;
  const profession = ake2Professions.find(
    (item) => item.value === form.profession,
  )!;
  const branch = profession.branches.find((item) => item.value === form.branch);

  const sections = [
    {
      key: "image",
      label: "立绘",
      content: (
        <Section legend="立绘" description="设置角色立绘图片及显示效果">
          <ImageUploadField
            id={id("image")}
            label="上传图片"
            rule={ake2TemplateSpec.image}
            upload={characterUpload}
            fileName={form.image?.name}
          />
          <SliderField
            id={id("scale-label")}
            label="缩放"
            value={form.scale}
            range={ake2TemplateSpec.image.scale}
            description={form.image ? `${form.scale}%` : "上传图片后可调整缩放"}
            onChange={(value) => onNumberChange("scale", value)}
          />
          <Field>
            <FieldLabel htmlFor={id("theme-color")}>主题色</FieldLabel>
            <FieldContent>
              <ColorInput id={id("theme-color")} label="主题色" value={form.themeColor} onChange={onThemeColorChange} />
            </FieldContent>
          </Field>
          <ImageUploadField
            id={id("background-image")}
            label="背景图片"
            rule={ake2TemplateSpec.backgroundUpload}
            upload={backgroundUpload}
            fileName={form.backgroundImage?.name}
            hint="裁剪比例为 4:3"
          >
            {form.backgroundImage && (
              <div className="flex gap-2">
                <Button type="button" variant="outline" disabled={backgroundUpload.isLoading} onClick={onBackgroundRecrop}>重新裁剪</Button>
                <Button type="button" variant="outline" onClick={onBackgroundRemove}>移除图片</Button>
              </div>
            )}
          </ImageUploadField>
        </Section>
      ),
    },
    {
      key: "character",
      label: "角色",
      content: (
        <Section legend="角色" description="设置角色名称、星级、职业与分支">
          <Field>
            <FieldLabel htmlFor={id("name")}>中文名称</FieldLabel>
            <FieldContent>
              <Input
                id={id("name")}
                value={form.name}
                placeholder="名称"
                onChange={(event) => onTextChange("name", event.target.value)}
              />
            </FieldContent>
          </Field>
          <Field>
            <FieldLabel htmlFor={id("en-name")}>英文名称</FieldLabel>
            <FieldContent>
              <Input
                id={id("en-name")}
                value={form.enName}
                placeholder="En Name"
                onChange={(event) => onTextChange("enName", event.target.value)}
              />
            </FieldContent>
          </Field>
          <SliderField
            id={id("rarity-label")}
            label="星级"
            value={form.rarity}
            range={ake2TemplateSpec.rarity}
            description={`${form.rarity} 星`}
            onChange={(value) => onNumberChange("rarity", value)}
          />
          <Field>
            <FieldLabel htmlFor={id("profession")}>职业</FieldLabel>
            <FieldContent>
              <Select
                value={form.profession}
                onValueChange={onProfessionChange}
              >
                <SelectTrigger id={id("profession")}>
                  <SelectValue placeholder="选择职业" />
                </SelectTrigger>
                <SelectContent>
                  {ake2Professions.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FieldContent>
          </Field>
          <Field>
            <FieldLabel htmlFor={id("branch")}>分支</FieldLabel>
            <FieldContent>
              <Select value={form.branch} onValueChange={onBranchChange}>
                <SelectTrigger
                  id={id("branch")}
                  aria-describedby={id("branch-description")}
                >
                  <SelectValue placeholder="选择分支">
                    {branch?.label}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="w-[var(--radix-select-trigger-width)] max-w-[calc(100vw-2rem)]">
                  {profession.branches.map((item) => (
                    <SelectItem
                      key={item.value}
                      value={item.value}
                      textValue={item.label}
                      className="items-start"
                    >
                      <span className="block">{item.label}</span>
                      <span className="mt-1 block whitespace-normal text-xs leading-relaxed text-muted-foreground">
                        {item.description}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FieldContent>
          </Field>
        </Section>
      ),
    },
    {
      key: "auxiliary",
      label: "自定义",
      content: (
        <Section legend="自定义" description="设置联动 LOGO 及缩放、水印与说明文本">
          <ImageUploadField
            id={id("collab-logo")}
            label="联动 LOGO"
            rule={ake2TemplateSpec.collabLogoUpload}
            upload={logoUpload}
            fileName={form.collabLogo?.name}
          >
            {form.collabLogo && (
              <div className="flex items-center gap-3">
                <Button type="button" variant="outline" className="shrink-0" onClick={onLogoRemove}>移除图片</Button>
                <Slider
                  className="min-w-0 flex-1"
                  aria-label="LOGO缩放"
                  value={[form.logoScale]}
                  {...ake2TemplateSpec.logoScale}
                  onValueChange={([value]) => onNumberChange("logoScale", value)}
                />
                <span className="shrink-0 text-sm tabular-nums text-muted-foreground">{form.logoScale} 倍</span>
              </div>
            )}
          </ImageUploadField>
          <Field>
            <FieldLabel htmlFor={id("watermark")}>水印</FieldLabel>
            <FieldContent>
              <Input
                id={id("watermark")}
                value={form.watermark}
                placeholder="©OCTEMPLATE"
                onChange={(event) =>
                  onTextChange("watermark", event.target.value)
                }
              />
            </FieldContent>
          </Field>
          <Field>
            <FieldLabel htmlFor={id("description")}>说明</FieldLabel>
            <FieldContent>
              <Textarea
                id={id("description")}
                value={form.description}
                rows={5}
                placeholder="*图文内容仅作辅助说明使用，具体请以游戏实际情况为准。"
                onChange={(event) =>
                  onTextChange("description", event.target.value)
                }
              />
            </FieldContent>
          </Field>
        </Section>
      ),
    },
  ];

  return (
    <div
      className={cn(
        "h-full bg-background",
        variant === "desktop" ? "overflow-y-auto p-5" : "p-4",
      )}
    >
      <Tabs defaultValue="image" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          {sections.map((section) => (
            <TabsTrigger key={section.key} value={section.key}>
              {section.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {sections.map((section) => (
          <TabsContent key={section.key} value={section.key} className="mt-5">
            {section.content}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
