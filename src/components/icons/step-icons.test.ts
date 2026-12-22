import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { builtLangkah } from "@/domain/learning/langkah-catalog";
import { ALL_STEP_KEYS } from "@/domain/learning/kelas-meta";
import { STEP_ICON_MANIFEST, StepIcon } from "./step-icons";

describe("StepIcon registry and multi-color editorial 2.5D style contract", () => {
  it("covers all 23 built Langkah with matching titles", () => {
    expect(STEP_ICON_MANIFEST.length).toBe(23);
    const keys = STEP_ICON_MANIFEST.map((entry) => entry.key);
    expect(keys).toEqual(ALL_STEP_KEYS);

    for (const entry of STEP_ICON_MANIFEST) {
      expect(builtLangkah(entry.kelas, entry.langkah)).not.toBeNull();
      expect(entry.metaphor.length).toBeGreaterThan(15);
      expect(entry.primaryColor).toMatch(/^#[0-9A-F]{6}$/);
    }
  });

  it("renders unique multi-color 128x128 flat-vector SVGs with #0E1A2B ink, class signature hue, and zero gradients/filters", () => {
    const rendered = new Set<string>();
    const hexColorRegex = /#[0-9A-Fa-f]{6}/g;
    const neutrals = new Set(["#0E1A2B", "#FFFFFF", "#4A5B70", "#DCE5EE"]);

    for (const entry of STEP_ICON_MANIFEST) {
      const html = renderToStaticMarkup(createElement(StepIcon, { stepKey: entry.key }));
      expect(html).toContain('viewBox="0 0 128 128"');
      expect(html).toContain('width="80"');
      expect(html).toContain('height="80"');
      expect(html).toContain("#0E1A2B");
      expect(html.toUpperCase()).toContain(entry.primaryColor.toUpperCase());
      expect(html).not.toMatch(/<linearGradient|<radialGradient|<filter/i);

      const usedColors = new Set(
        (html.match(hexColorRegex) ?? []).map((c) => c.toUpperCase()),
      );
      const chromatic = [...usedColors].filter((c) => !neutrals.has(c));
      expect(chromatic.length).toBeGreaterThanOrEqual(3);

      expect(rendered.has(html)).toBe(false);
      rendered.add(html);
    }

    expect(rendered.size).toBe(23);
  });

  it("renders a safe fallback SVG for unknown step keys", () => {
    const html = renderToStaticMarkup(createElement(StepIcon, { stepKey: "99.9", size: 72 }));
    expect(html).toContain('viewBox="0 0 128 128"');
    expect(html).toContain("#0E1A2B");
    expect(html).toContain("#009FE3");
  });
});
