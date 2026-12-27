import { describe, expect, it } from "vitest";
import { CALCULATOR_OFF, calculatorResult, pressKey, writeNumber, type CalculatorKey } from "./calculator";
import { expectClearHint } from "./hint-rules";
import {
  BOOKS_PER_VISITOR,
  DIRECTION_WORDS,
  EMPTY_REPORT,
  bookCaseOf,
  bookHint,
  bookOutcome,
  booksAfter,
  calendarOf,
  canSendPosts,
  certificateResult,
  chairCaseOf,
  chairHint,
  chairOutcome,
  chairsResult,
  differenceOf,
  extraChairs,
  fastest,
  guestsOf,
  lowOf,
  monthHint,
  monthName,
  monthOutcome,
  mostExtra,
  percentOf,
  postsHint,
  postsOf,
  reportResult,
  reportWords,
  withoutSign,
  type Calendar,
  type Direction,
  type Post,
  type PostReport,
} from "./kelas-2-4";

const ROUNDS = Array.from({ length: 40 }, (_, round) => round);
const press = (keys: string) =>
  [...keys].reduce((state, key) => pressKey(state, key as CalculatorKey), CALCULATOR_OFF);
const byNow = (change: { before: number; now: number }) => (differenceOf(change) / change.now) * 100;

describe("the calculator beside Naik and Turun", () => {
  it("gives the difference, whichever number came first", () => {
    for (const keys of ["80−100", "80−100=", "100−80", "80−100÷100×100", "80−100÷100×100="]) {
      expect(calculatorResult(withoutSign(press(keys))), keys).toBe("20");
    }
  });

  it("leaves an empty calculator empty", () => {
    expect(calculatorResult(withoutSign(CALCULATOR_OFF))).toBeNull();
    expect(calculatorResult(withoutSign(press("80")))).toBe("80");
  });
});

describe("books", () => {
  it("starts with the case of the card", () => {
    const card = bookCaseOf(0);
    expect(bookOutcome(card, 25)).toBeNull();
    expect(booksAfter(card, 20)).toBe(480);
    expect(bookOutcome(card, 20)?.label).toBe("10 orang pulang tanpa buku.");
    expect(booksAfter(card, 50)).toBe(600);
    expect(bookOutcome(card, 50)?.label).toBe("100 buku menumpuk.");
  });

  it("passes only for the share of last year, which is head work", () => {
    for (const round of ROUNDS) {
      const current = bookCaseOf(round);
      const percent = percentOf(current);
      expect(percent % 10 === 0 || percent % 25 === 0, `${percent}`).toBe(true);
      expect(bookOutcome(current, percent)).toBeNull();
      // Divided by this year, the difference itself, this year as a share of last year, last year as a share of this year
      for (const careless of [byNow(current), Math.round(byNow(current)), differenceOf(current), 100 + percent, (current.before / current.now) * 100]) {
        expect(bookOutcome(current, careless), `${current.before} to ${current.now}: ${careless}`).not.toBeNull();
      }
      // Dividing by this year is far enough off to be seen
      expect(current.now * BOOKS_PER_VISITOR - booksAfter(current, byNow(current))).toBeGreaterThanOrEqual(20);
    }
  });

  it("tells the truth for every percentage", () => {
    for (const round of ROUNDS.slice(0, 6)) {
      const current = bookCaseOf(round);
      const needed = current.now * BOOKS_PER_VISITOR;
      for (let tenths = 0; tenths <= 3000; tenths += 3) {
        const outcome = bookOutcome(current, tenths / 10);
        const over = booksAfter(current, tenths / 10) - needed;
        if (over === 0) expect(outcome).toBeNull();
        else if (over > 0) expect(outcome?.label).toBe(`${over.toLocaleString("id-ID")} buku menumpuk.`);
        else if (over === -1) expect(outcome?.label).toBe("Satu orang hanya dapat satu buku.");
        else {
          const empty = Number(outcome?.label.split(" ")[0]);
          const one = outcome?.why.includes("Satu orang lagi hanya dapat satu.") ? 1 : 0;
          expect(empty * 2 + one).toBe(-over);
        }
      }
    }
  });
});

describe("chairs", () => {
  it("starts with the case of the card", () => {
    const card = chairCaseOf(0);
    expect([lowOf(card), guestsOf(card)]).toEqual([40, 60]);
    expect(chairOutcome(card, 80)?.label).toBe("20 kursi kosong.");
    expect(chairOutcome(card, 50)?.label).toBe("10 orang berdiri.");
    expect(chairOutcome(card, 60)).toBeNull();
  });

  it("never comes back to where it was, and the gap is large", () => {
    for (const round of ROUNDS) {
      const current = chairCaseOf(round);
      const guests = guestsOf(current);
      expect(chairOutcome(current, guests)).toBeNull();
      expect(chairOutcome(current, current.usual)?.label).toBe(`${current.usual - guests} kursi kosong.`);
      expect(current.usual - guests).toBeGreaterThanOrEqual(20);
      expect(chairOutcome(current, lowOf(current))).not.toBeNull();
      expect(chairOutcome(current, lowOf(current) + current.percent)).not.toBeNull();
      // Whole people, and one picture stands for five of them
      expect((current.usual * (100 - current.percent)) % 100).toBe(0);
      expect(guests % 5).toBe(0);
    }
  });
});

describe("the month to compare with", () => {
  const honest = (calendar: Calendar, month: number) => {
    const change = { before: calendar[month].visitors, now: calendar[12].visitors };
    const direction: Direction = change.now > change.before ? "up" : "down";
    return { month, direction, percent: percentOf(change) };
  };

  it("starts with the case of the card", () => {
    const card = calendarOf(0);
    expect(card.map(monthName)[0]).toBe("Agustus tahun lalu");
    expect(card.map(monthName)[12]).toBe("Agustus");
    expect([card[0].visitors, card[11].visitors, card[12].visitors]).toEqual([160, 15, 120]);
    expect(monthOutcome(card, { month: 0, direction: "down", percent: 25 })).toBeNull();
    const july = monthOutcome(card, { month: 11, direction: "up", percent: 700 });
    expect(july?.picture).toBe("garage");
    expect(july?.why).toContain("dibanding Juli naik 700%");
  });

  it("only passes for the same month of last year, and every other month has its own story", () => {
    for (const round of ROUNDS) {
      const calendar = calendarOf(round);
      const pictures = new Set<string>();
      expect(calendar[0].name).toBe(calendar[12].name);
      expect(calendar[11].fact).toBeDefined(); // the month before, closest to the eye, was not an ordinary one
      expect(monthOutcome(calendar, honest(calendar, 0))).toBeNull();
      for (let month = 1; month < 12; month++) {
        const { visitors, fact } = calendar[month];
        expect(Number.isInteger(visitors) && visitors !== calendar[12].visitors).toBe(true);
        const outcome = monthOutcome(calendar, honest(calendar, month));
        pictures.add(outcome?.picture ?? "none");
        expect(outcome?.why).toContain("Hitunganmu pas");
        // "hampir sama" has to be true
        if (!fact) expect(percentOf({ before: visitors, now: calendar[12].visitors })).toBeLessThan(6);
      }
      expect([...pictures].sort()).toEqual(["garage", "swapped", "waiting"]);
    }
  });

  it("sends a wrong sum back, for every month, with a sum that does not fit", () => {
    for (const round of ROUNDS.slice(0, 6)) {
      const calendar = calendarOf(round);
      const now = calendar[12].visitors;
      for (let month = 0; month < 12; month++) {
        const before = calendar[month].visitors;
        const right = honest(calendar, month);
        const other: Direction = right.direction === "up" ? "down" : "up";
        expect(monthOutcome(calendar, { ...right, direction: other })?.picture).toBe("returned");
        if (month === 0) {
          expect(monthOutcome(calendar, { ...right, percent: byNow({ before, now }) })?.picture).toBe("returned");
          expect(monthOutcome(calendar, { ...right, percent: before - now })?.picture).toBe("returned");
        }
        for (const direction of ["up", "down"] as const) {
          for (let percent = 0; percent <= 900; percent += 0.5) {
            const outcome = monthOutcome(calendar, { month, direction, percent });
            if (outcome?.picture !== "returned") continue;
            const jadi = /berarti jadi ([\d.]+)\./.exec(outcome.why);
            if (jadi) expect(Number(jadi[1].replace(".", ""))).not.toBe(now);
            else expect(direction === "down" && percent > 100).toBe(true);
          }
        }
      }
    }
  });

  it("accepts a percentage rounded either way", () => {
    const calendar = calendarOf(0);
    const month = calendar.findIndex(({ visitors }) => visitors === 118);
    for (const percent of [1, 1.7, 1.69, 2]) {
      expect(monthOutcome(calendar, { month, direction: "up", percent })?.picture).toBe("waiting");
    }
  });
});

describe("three reading posts", () => {
  const rightReport = (post: Post): PostReport => ({
    direction: post.now > post.before ? "up" : "down",
    amount: String(differenceOf(post)),
    percent: String(percentOf(post)),
  });

  it("starts with the case of the card", () => {
    const posts = postsOf(0);
    expect(posts.map(({ name, before, now }) => `${name} ${before} ${now}`)).toEqual([
      "Sangir 200 240",
      "Pauh Duo 10 15",
      "Sungai Pagu 50 40",
    ]);
    expect(chairsResult(posts, 1).label).toBe("35 kursi kosong di Pauh Duo, 40 orang berdiri di Sangir.");
    expect(chairsResult(posts, 2).label).toBe("40 kursi kosong di Sungai Pagu, 40 orang berdiri di Sangir.");
    expect(certificateResult(posts, 0).label).toBe("Piagam jatuh ke Sangir, yang tumbuh 20%.");
    expect(certificateResult(posts, 2).label).toBe("Piagam jatuh ke Sungai Pagu, yang turun 20%.");
    expect(posts.map((post) => reportResult(post, rightReport(post)).label)).toEqual([
      "Sangir: naik 40 orang, 20%.",
      "Pauh Duo: naik 5 orang, 50%.",
      "Sungai Pagu: turun 10 orang, 20%.",
    ]);
  });

  it("asks for two different posts, so the same answer for both never passes", () => {
    for (const round of ROUNDS) {
      const posts = postsOf(round);
      const [chairs, certificate] = [mostExtra(posts), fastest(posts)];
      expect(chairs).not.toBe(certificate);
      for (let at = 0; at < 3; at++) {
        expect(chairsResult(posts, at).right).toBe(at === chairs);
        expect(certificateResult(posts, at).right).toBe(at === certificate);
      }
      expect(extraChairs(posts)).toBe(posts[chairs].now - posts[chairs].before);
    }
  });

  it("recognises a percentage divided by the new number, and only that", () => {
    for (const round of ROUNDS) {
      for (const post of postsOf(round)) {
        const right = rightReport(post);
        expect(Number.isInteger(percentOf(post))).toBe(true);
        expect(reportResult(post, right).right).toBe(true);
        for (const typed of [byNow(post).toFixed(1), byNow(post).toFixed(2).replace(".", ","), String(Math.round(byNow(post)))]) {
          const result = reportResult(post, { ...right, percent: typed });
          expect(result.right).toBe(false);
          expect(result.why).toContain("angka tahun ini");
        }
        for (const wrong of [
          { ...right, direction: right.direction === "up" ? "down" : "up" } as PostReport,
          { ...right, amount: String(post.now) },
          { ...right, percent: right.amount },
          { ...right, percent: String((post.now / post.before) * 100) },
        ]) {
          const result = reportResult(post, wrong);
          if (wrong.percent === right.percent && wrong.amount === right.amount && wrong.direction === right.direction) continue;
          expect(result.right, `${post.before} to ${post.now}: ${reportWords(wrong)}`).toBe(false);
          expect(result.why).not.toContain("angka tahun ini");
          expect(result.yours).not.toBe(result.real);
        }
      }
    }
  });

  it("can only be sent when everything is filled in and shared out", () => {
    const posts = postsOf(0);
    const reports = posts.map(rightReport);
    expect(canSendPosts(reports, { chairs: 0, certificate: 0 })).toBe(true);
    expect(canSendPosts(reports, { chairs: 0, certificate: null })).toBe(false);
    expect(canSendPosts([reports[0], reports[1], EMPTY_REPORT], { chairs: 0, certificate: 1 })).toBe(false);
    expect(canSendPosts([reports[0], reports[1], { ...reports[2], percent: "," }], { chairs: 0, certificate: 1 })).toBe(false);
  });
});

it("a second try cannot reuse the first answer", () => {
  for (const round of ROUNDS) {
    const next = round + 1;
    expect(bookOutcome(bookCaseOf(next), percentOf(bookCaseOf(round)))).not.toBeNull();
    expect(chairOutcome(chairCaseOf(next), guestsOf(chairCaseOf(round)))).not.toBeNull();
    const calendar = calendarOf(round);
    const same = { before: calendar[0].visitors, now: calendar[12].visitors };
    expect(monthOutcome(calendarOf(next), { month: 0, direction: "down", percent: percentOf(same) })).not.toBeNull();
    const [now, then] = [postsOf(round), postsOf(next)];
    expect(mostExtra(then)).not.toBe(mostExtra(now));
    expect(fastest(then)).not.toBe(fastest(now));
    now.forEach((post, i) => {
      const old = `${DIRECTION_WORDS[post.now > post.before ? "up" : "down"]} ${differenceOf(post)} ${percentOf(post)}`;
      const fresh = `${DIRECTION_WORDS[then[i].now > then[i].before ? "up" : "down"]} ${differenceOf(then[i])} ${percentOf(then[i])}`;
      expect(fresh).not.toBe(old);
    });
  }
});

describe("the hints", () => {
  const TYPED = [...Array.from({ length: 160 }, (_, i) => i), 33.3, 37.5, 300, 700, 1000];
  const rounded = (percent: number) => `${writeNumber(Math.round(percent * 10) / 10)}%`;

  it("on books work the percentage out, and say where a wrong one came from", () => {
    for (const round of ROUNDS) {
      const current = bookCaseOf(round);
      const { before, now } = current;
      const difference = now - before;
      for (const typed of [...TYPED, byNow(current), (now / before) * 100].filter((one) => bookOutcome(current, one))) {
        const where = `${before} to ${now}, typed ${typed}`;
        const { explain, ask } = bookHint(current, typed);
        expectClearHint({ explain, ask }, where);
        expect(explain, where).toContain(`Kamu menulis ${writeNumber(typed)}%`);
        expect(explain, where).toContain(`Dari ${before} jadi ${now} orang, tambahannya ${difference}.`);
        expect(explain, where).toContain(`${difference} dari ${before} itu ${rounded(percentOf(current))}.`);
        expect(explain.includes(`itu ${difference} dibagi ${now}, angka tahun ini`), where).toBe(Math.abs(typed - byNow(current)) < (Number.isInteger(typed) ? 1 : 0.51));
        expect(explain.includes(`${difference} itu selisih orangnya`), where).toBe(typed === difference);
      }
    }
  });

  it("on chairs go down and up again from the right number", () => {
    for (const round of ROUNDS) {
      const current = chairCaseOf(round);
      const [low, guests] = [lowOf(current), guestsOf(current)];
      for (const chairs of [...TYPED.filter(Number.isInteger), current.usual, low].filter((one) => chairOutcome(current, one))) {
        const where = `${current.usual}, ${current.percent}%, ${chairs} chairs`;
        const { explain, ask } = chairHint(current, chairs);
        expectClearHint({ explain, ask }, where);
        expect(explain, where).toContain(` ${guests} orang`);
        expect(explain, where).toMatch(new RegExp(`[Nn]aik ${current.percent}% dari ${low} `));
        expect(explain, where).toMatch(new RegExp(`(menambah|Tambahannya) ${guests - low}[.,]`));
        expect(explain, where).toContain(chairs === low ? `${low} kursi pas untuk bulan lalu` : `bukan ${writeNumber(chairs)}`);
        expect(explain.includes("seperti biasanya"), where).toBe(chairs === current.usual);
      }
    }
  });

  it("on months work a wrong figure out, and never point at the right month", () => {
    const kinds = new Set<string>();
    for (const round of ROUNDS.slice(0, 6)) {
      const calendar = calendarOf(round);
      const now = calendar[12];
      for (let month = 0; month < 12; month++) {
        const chosen = calendar[month];
        const change = { before: chosen.visitors, now: now.visitors };
        const right: Direction = change.now > change.before ? "up" : "down";
        for (const direction of ["up", "down"] as const) {
          for (const percent of [...TYPED, percentOf(change), byNow(change), differenceOf(change)]) {
            const report = { month, direction, percent };
            const outcome = monthOutcome(calendar, report);
            if (!outcome) continue;
            kinds.add(outcome.picture);
            const where = `${monthName(chosen)} ${change.before} to ${change.now}, ${direction} ${percent}`;
            const { explain, ask } = monthHint(calendar, report, outcome.picture);
            expectClearHint({ explain, ask }, where);
            expect(explain, where).toContain(monthName(chosen));
            if (outcome.picture !== "returned") {
              expect(explain, where).toContain(`${chosen.visitors} orang`);
              expect(explain, where).toContain(now.name);
              expect(`${explain} ${ask}`, where).not.toContain(monthName(calendar[0]));
              expect(explain, where).not.toContain(String(calendar[0].visitors));
              const others = calendar.map(({ visitors }) => visitors).filter((visitors) => visitors !== chosen.visitors);
              if (outcome.picture === "swapped") expect(Math.max(...others), where).toBeLessThan(chosen.visitors);
              if (outcome.picture === "garage") expect(others.filter((visitors) => visitors > chosen.visitors).length, where).toBeGreaterThanOrEqual(10);
              continue;
            }
            expect(explain, where).toContain(`Dari ${change.before} ke ${change.now} orang, pengunjungnya ${DIRECTION_WORDS[right]}`);
            expect(explain.includes(`, bukan ${DIRECTION_WORDS[direction]}.`), where).toBe(direction !== right);
            if (!explain.includes("Persennya sudah cocok")) {
              expect(explain, where).toContain(`Selisih ${differenceOf(change)} dari ${change.before} `);
              expect(explain, where).toContain(`itu ${rounded(percentOf(change))}. Kamu menulis ${writeNumber(percent)}%`);
            } else {
              expect(direction, where).not.toBe(right);
              expect(Math.abs(percent - percentOf(change)), where).toBeLessThan(1);
            }
          }
        }
      }
    }
    expect([...kinds].sort()).toEqual(["garage", "returned", "swapped", "waiting"]);
  });

  it("on the posts take the first thing that missed, with the figures of that post", () => {
    for (const round of ROUNDS) {
      const posts = postsOf(round);
      const [most, best] = [mostExtra(posts), fastest(posts)];
      const good = posts.map((post): PostReport => ({
        direction: post.now > post.before ? "up" : "down",
        amount: String(differenceOf(post)),
        percent: String(percentOf(post)),
      }));
      const bad = good.map((report): PostReport => ({ ...report, percent: "3" }));
      for (let chairs = 0; chairs < 3; chairs++) {
        for (let certificate = 0; certificate < 3; certificate++) {
          if (chairs === most && certificate === best) continue;
          const where = `${JSON.stringify(posts)} chairs ${chairs} certificate ${certificate}`;
          const { explain, ask } = postsHint(posts, bad, { chairs, certificate });
          expectClearHint({ explain, ask }, where);
          const [at, goal] = chairs === most ? [posts[certificate], posts[best]] : [posts[chairs], posts[most]];
          expect(explain, where).toContain(`${chairs === most ? "Piagam" : "Kursi"}nya kamu bawa ke ${at.name}, `);
          expect(explain, where).toContain(` ${at.before} `);
          expect(explain, where).toContain(at.now < at.before ? `turun dari ${at.before} jadi ${at.now} orang` : rounded(percentOf(at)));
          expect(explain, where).toContain(
            chairs === most
              ? `Di ${goal.name} tambahannya ${differenceOf(goal)} dari ${goal.before} orang, jadi ${rounded(percentOf(goal))}.`
              : `Di ${goal.name} orang barunya ${differenceOf(goal)}.`
          );
        }
      }
      posts.forEach((post, i) => {
        const difference = differenceOf(post);
        for (const direction of ["up", "down"] as const) {
          for (const people of [difference, post.now, 1, 999]) {
            for (const percent of [percentOf(post), byNow(post), difference, 3, 52, 150]) {
              const report: PostReport = { direction, amount: String(people), percent: percent.toFixed(1) };
              if (reportResult(post, report).right) continue;
              const where = `${post.name} ${post.before} to ${post.now}, ${reportWords(report)}`;
              const { explain, ask } = postsHint(posts, good.map((one, j) => (j === i ? report : one)), { chairs: most, certificate: best });
              expectClearHint({ explain, ask }, where);
              expect(explain, where).toContain(`Di ${post.name} kamu menulis `);
              expect(explain, where).toContain(`${difference} orang, dan ${difference} dari ${post.before} itu ${rounded(percentOf(post))}.`);
              const peopleFit = direction === good[i].direction && people === difference;
              expect(explain.includes(`${writeNumber(people)} orang. Dari`) || explain.includes(`${writeNumber(people)} orang, padahal`), where).toBe(!peopleFit);
              const leads = /berarti jadi ([\d.]+), padahal yang datang (\d+)/.exec(explain);
              if (leads) expect(leads[1], where).not.toBe(leads[2]);
            }
          }
        }
      });
    }
  });
});
