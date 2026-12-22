import { kelasIllustrationSrc } from "@/domain/learning/kelas-meta";

export type EditorialArtName =
  | "beranda-complete"
  | "peringkat-podium"
  | "pustaka-dataku";

export function ClassIllustration({
  position,
  size = 104,
  className,
  muted = false,
  alt = "",
}: {
  readonly position: number;
  readonly size?: number;
  readonly className?: string;
  readonly muted?: boolean;
  readonly alt?: string;
}) {
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={kelasIllustrationSrc(position)}
      alt={alt}
      width={size}
      height={size}
      aria-hidden={alt ? undefined : true}
      className={className}
      style={{
        width: size,
        height: size,
        objectFit: "contain",
        flexShrink: 0,
        display: "block",
        filter: muted ? "grayscale(0.85)" : undefined,
        opacity: muted ? 0.52 : undefined,
      }}
    />
  );
}

export function EditorialIllustration({
  name,
  size = 160,
  className,
  alt = "",
}: {
  readonly name: EditorialArtName;
  readonly size?: number;
  readonly className?: string;
  readonly alt?: string;
}) {
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={`/illustrations/editorial/${name}.webp`}
      alt={alt}
      width={size}
      height={size}
      aria-hidden={alt ? undefined : true}
      className={className}
      style={{
        width: size,
        height: size,
        objectFit: "contain",
        flexShrink: 0,
        display: "block",
      }}
    />
  );
}
