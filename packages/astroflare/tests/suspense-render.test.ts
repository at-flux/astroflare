// @vitest-environment node
/**
 * The server half of a gated Suspense, rendered by Astro itself: what reaches
 * the HTML before any script runs.
 */
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";
import Fixture from "./fixtures/GatedSuspense.astro";

const render = async (props: Record<string, unknown>) =>
  (await AstroContainer.create()).renderToString(Fixture, { props });

/** The markup between the host's tags, outside its `<noscript>`. */
const live = (html: string) =>
  html.replace(/<noscript[\s\S]*?<\/noscript>/g, "");

describe("Suspense on the server", () => {
  it("parks the media behind a visible gate, alt and noscript kept", async () => {
    const html = await render({ when: "visible" });
    expect(html).toContain("data-af-parked");
    expect(live(html)).not.toMatch(/<img[^>]*\ssrc=/);
    expect(live(html)).toContain('alt="Outer photo"');
    expect(html).toMatch(/<noscript[^>]*>[\s\S]*<img[^>]*\ssrc="\/outer\.jpg"/);
  });

  it("leaves an eager Suspense as it was", async () => {
    const html = await render({ when: "eager" });
    expect(html).not.toContain("data-af-parked");
    expect(html).toContain('src="/outer.jpg"');
  });

  it("keeps one noscript per host when gates nest", async () => {
    const html = await render({ when: "visible", nested: true });
    // Nothing inside a noscript may open another, or the first close would
    // end the outer one and leak the rest into the page.
    for (const block of html.match(/<noscript[\s\S]*?<\/noscript>/g) ?? [])
      expect(block.slice(1)).not.toContain("<noscript");
    expect(live(html)).not.toMatch(/<img[^>]*\ssrc=/);
    expect(live(html).match(/<af-suspense/g)).toHaveLength(2);
  });

  it("does not hold back a script in the slot", async () => {
    const html = await render({ when: "visible", script: true });
    expect(live(html)).toContain("<script>window.fixtureRan = true</script>");
  });
});
