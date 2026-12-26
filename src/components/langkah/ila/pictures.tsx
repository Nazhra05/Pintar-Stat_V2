/** The people of the Langkah, one family (`DESIGN.md` section 8). */
export type PersonName =
  | "courier"
  | "rescuer"
  | "vet"
  | "head"
  | "clerk"
  | "farmer"
  | "resident"
  | "driver"
  | "announcer"
  | "storekeeper"
  | "cook"
  | "cleaner"
  | "analyst"
  | "treasurer"
  | "office-head"
  | "grandmother"
  | "grandfather"
  | "gatekeeper"
  | "pupil"
  | "supporter-blue" | "supporter-red"
  | "dentist"
  | "swim-coach" | "barber"
  | "carpenter" | "technician" | "firefighter"
  | "girl-white-scarf" | "girl-bun" | "girl-blue-scarf" | "girl-brown-bun" | "boy-dark-hair" | "boy-side-parting" | "boy-peci" | "boy-brown-hair";

export type Mood = "usual" | "thinking" | "glad" | "worried";

export const personSrc = (name: PersonName, mood: Mood) => `/illustrations/people/${name}-${mood}.webp`;
export const sceneSrc = (name: string) => `/illustrations/scenes/${name}.webp`;

/** A building, a vehicle or a thing; without `alt` it is only decoration. The size is that of the file. */
export function Scene({ name, width, height, alt = "", className }: {
  readonly name: string;
  readonly width: number;
  readonly height: number;
  readonly alt?: string;
  readonly className?: string;
}) {
  /* eslint-disable-next-line @next/next/no-img-element */
  return <img className={className} src={sceneSrc(name)} alt={alt} width={width} height={height} draggable={false} />;
}

/** A person from the chest up; the mood follows what the learner did. */
export function Person({ name, mood = "usual", className }: {
  readonly name: PersonName;
  readonly mood?: Mood;
  readonly className?: string;
}) {
  /* eslint-disable-next-line @next/next/no-img-element */
  return <img className={className} src={personSrc(name, mood)} alt="" width={240} height={288} draggable={false} />;
}
