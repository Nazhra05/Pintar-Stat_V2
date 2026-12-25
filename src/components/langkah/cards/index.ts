import type { StepKey } from "@/domain/learning/kelas-meta";
import { CARD as CARD_0_1 } from "./card-0-1";
import { CARD as CARD_0_2 } from "./card-0-2";
import { CARD as CARD_0_3 } from "./card-0-3";
import { CARD as CARD_0_4 } from "./card-0-4";
import { CARD as CARD_1_1 } from "./card-1-1";
import { CARD as CARD_1_2 } from "./card-1-2";
import { CARD as CARD_1_3 } from "./card-1-3";
import { CARD as CARD_1_4 } from "./card-1-4";
import { CARD as CARD_2_1 } from "./card-2-1";
import { CARD as CARD_2_2 } from "./card-2-2";
import { CARD as CARD_2_3 } from "./card-2-3";
import { CARD as CARD_2_4 } from "./card-2-4";
import { CARD as CARD_3_1 } from "./card-3-1";
import { CARD as CARD_3_2 } from "./card-3-2";
import { CARD as CARD_3_3 } from "./card-3-3";
import { CARD as CARD_4_1 } from "./card-4-1";
import { CARD as CARD_4_2 } from "./card-4-2";
import { CARD as CARD_5_1 } from "./card-5-1";
import { CARD as CARD_5_2 } from "./card-5-2";
import { CARD as CARD_5_3 } from "./card-5-3";
import { CARD as CARD_6_1 } from "./card-6-1";
import { CARD as CARD_6_2 } from "./card-6-2";
import { CARD as CARD_7_1 } from "./card-7-1";
import { CARD as CARD_7_2 } from "./card-7-2";
import { CARD as CARD_7_3 } from "./card-7-3";
import { CARD as CARD_7_4 } from "./card-7-4";
import { CARD as CARD_7_5 } from "./card-7-5";
import { CARD as CARD_8_1 } from "./card-8-1";
import { CARD as CARD_8_2 } from "./card-8-2";
import { CARD as CARD_8_3 } from "./card-8-3";
import type { LangkahCard } from "./langkah-card";

/** Every card, for the pages of Pustaka. A Langkah takes its own from its file, so that it does not load the others. */
export const LANGKAH_CARDS: Readonly<Record<StepKey, LangkahCard>> = {
  "0.1": CARD_0_1,
  "0.2": CARD_0_2,
  "0.3": CARD_0_3,
  "0.4": CARD_0_4,
  "1.1": CARD_1_1,
  "1.2": CARD_1_2,
  "1.3": CARD_1_3,
  "1.4": CARD_1_4,
  "2.1": CARD_2_1,
  "2.2": CARD_2_2,
  "2.3": CARD_2_3,
  "2.4": CARD_2_4,
  "3.1": CARD_3_1,
  "3.2": CARD_3_2,
  "3.3": CARD_3_3,
  "4.1": CARD_4_1,
  "4.2": CARD_4_2,
  "5.1": CARD_5_1,
  "5.2": CARD_5_2,
  "5.3": CARD_5_3,
  "6.1": CARD_6_1,
  "6.2": CARD_6_2,
  "7.1": CARD_7_1,
  "7.2": CARD_7_2,
  "7.3": CARD_7_3,
  "7.4": CARD_7_4,
  "7.5": CARD_7_5,
  "8.1": CARD_8_1,
  "8.2": CARD_8_2,
  "8.3": CARD_8_3,
};
