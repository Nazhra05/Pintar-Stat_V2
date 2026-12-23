import type { StepKey } from "@/domain/learning/kelas-meta";

export function stepIllustrationSrc(stepKey: StepKey): string {
  return `/illustrations/langkah/${stepKey.replace(".", "-")}.svg`;
}

/**
 * The illustration of a Langkah: one thin standing piece in the color of its Kelas.
 * `moving` plays the small idle motion that the SVG file carries for its #gerak target. The
 * <source> keeps it still under reduced motion: a file shown as an image cannot rely on seeing
 * that setting itself.
 */
export function StepIcon({
  stepKey,
  size = 80,
  className,
  moving = false,
}: {
  readonly stepKey: StepKey | null;
  readonly size?: number;
  readonly className?: string;
  readonly moving?: boolean;
}) {
  if (!stepKey) return null;
  const src = stepIllustrationSrc(stepKey);
  return (
    <picture style={{ display: "contents" }}>
      {moving ? <source media="(prefers-reduced-motion: reduce)" srcSet={src} /> : null}
      <img
        src={moving ? `${src}#gerak` : src}
        alt=""
        aria-hidden="true"
        width={size}
        height={size}
        className={className}
        style={{ flexShrink: 0, display: "block" }}
      />
    </picture>
  );
}
