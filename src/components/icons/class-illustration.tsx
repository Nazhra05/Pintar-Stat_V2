import { gelarSrc, kelasIllustrationSrc, type JalurId } from "@/domain/learning/kelas-meta";

export type EditorialArtName =
  | "beranda-complete"
  | "pustaka-dataku";

/** The illustration of a Kelas, or of a Jalur. */
export function ClassIllustration({
  position,
  jalur,
  size = 104,
  className,
  muted = false,
  alt = "",
}: (
  | { readonly position: number; readonly jalur?: never }
  | { readonly jalur: JalurId; readonly position?: never }
) & {
  readonly size?: number;
  readonly className?: string;
  readonly muted?: boolean;
  readonly alt?: string;
}) {
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={jalur ? `/illustrations/jalur/${jalur}.svg` : kelasIllustrationSrc(position)}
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

/** The picture of a Gelar: an official BPS mascot at work in front of a medal, grey until it is earned. */
export function GelarPicture({ position, size, muted = false }: {
  readonly position: number;
  readonly size: number;
  readonly muted?: boolean;
}) {
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={gelarSrc(position)}
      alt=""
      width={size}
      height={size}
      style={{ flexShrink: 0, display: "block", filter: muted ? "grayscale(1)" : undefined, opacity: muted ? 0.4 : undefined }}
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
      src={`/illustrations/editorial/${name}.svg`}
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
