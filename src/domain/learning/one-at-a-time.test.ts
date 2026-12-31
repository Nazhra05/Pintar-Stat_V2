import { describe, expect, it } from "vitest";
import { nextInQueue, queueOf, type Asked, type Queue } from "./one-at-a-time";

type Answer = "a" | "b" | "c";
const ANSWERS: readonly Answer[] = ["a", "b", "c"];
const POOL: readonly Asked<Answer>[] = ANSWERS.flatMap((answer) => [1, 2, 3].map((n) => ({ id: `${answer}${n}`, answer })));

describe.each([[["b", "c", "a"]], [["b", "a", "c", "a"]]] as const)("a queue that needs %j", (needs) => {
  const play = (choose: (current: Asked<Answer>, turn: number) => Answer, most = 60) => {
    const came: { readonly item: Asked<Answer>; readonly pick: Answer }[] = [];
    let queue: Queue<Answer, Asked<Answer>> | null = queueOf(POOL, needs);
    while (queue && came.length < most) {
      const pick = choose(queue.current, came.length);
      came.push({ item: queue.current, pick });
      queue = nextInQueue(POOL, queue, pick);
    }
    return came;
  };

  it("asks for each answer once when all of them are right", () => {
    expect(play(({ answer }) => answer).map(({ item }) => item.answer)).toEqual(needs);
  });

  it("never ends with the same answer every time", () => {
    for (const same of ANSWERS) expect(play(() => same)).toHaveLength(60);
  });

  it("brings another answer every time, and a miss again as another request, whatever is chosen", () => {
    for (let ways = 0; ways < 3 ** 7; ways++) {
      const came = play(({ answer }, turn) => (turn < 7 ? ANSWERS[Math.floor(ways / 3 ** turn) % 3] : answer));
      came.forEach(({ item, pick }, i) => {
        if (i > 0 && came[i - 1].item.answer === item.answer) throw new Error(`${ways}: ${item.answer} twice`);
        if (pick === item.answer) return;
        const again = came.slice(i + 1).find((later) => later.item.answer === item.answer);
        if (!again || again.item === item) throw new Error(`${ways}: ${item.id} does not come back as another one`);
      });
      const right = came.filter(({ item, pick }) => item.answer === pick).map(({ item }) => item.answer);
      for (const answer of ANSWERS) expect(right.filter((one) => one === answer).length).toBeGreaterThanOrEqual(needs.filter((one) => one === answer).length);
    }
  });
});
