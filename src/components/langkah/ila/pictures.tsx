/** The people of the Langkah, one family (`DESIGN.md` section 8). */
export type PersonName =
  | "courier"
  | "head"
  | "clerk"
  | "farmer"
  | "resident"
  | "driver"
  | "announcer"
  | "storekeeper";

export type Mood = "usual" | "thinking" | "glad" | "worried";

export const personSrc = (name: PersonName, mood: Mood) => `/illustrations/people/${name}-${mood}.webp`;
export const sceneSrc = (name: string) => `/illustrations/scenes/${name}.webp`;

/** A person from the chest up; the mood follows what the learner did. */
export function Person({ name, mood = "usual", className }: {
  readonly name: PersonName;
  readonly mood?: Mood;
  readonly className?: string;
}) {
  /* eslint-disable-next-line @next/next/no-img-element */
  return <img className={className} src={personSrc(name, mood)} alt="" width={240} height={288} draggable={false} />;
}
