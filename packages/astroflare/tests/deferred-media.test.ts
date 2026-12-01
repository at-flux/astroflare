// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import {
  IFRAME_WAITING,
  noscriptCopy,
  parkMedia,
  restoreMedia,
} from "../src/runtime/deferred-media";

const picture = `<picture><source type="image/avif" srcset="/a.avif 640w, /b.avif 1280w" sizes="100vw"><img src="/a.webp" srcset="/a.webp 640w" alt="A dog on the &gt; grass" width="640" height="480" loading="lazy" decoding="async"></picture>`;

describe("parkMedia", () => {
  it("renames only the download attributes, keeping alt, sizes and size", () => {
    const html = parkMedia(picture);
    expect(html).not.toMatch(/\s(src|srcset)=/);
    expect(html).toContain('data-af-srcset="/a.avif 640w, /b.avif 1280w"');
    expect(html).toContain('data-af-src="/a.webp"');
    for (const kept of [
      'alt="A dog on the &gt; grass"',
      'sizes="100vw"',
      'width="640"',
      'height="480"',
      'loading="lazy"',
    ])
      expect(html).toContain(kept);
  });

  it("parks video posters, audio, tracks and iframes, in any case", () => {
    const html = parkMedia(
      `<VIDEO poster="/p.jpg" src="/v.mp4"><track src=/t.vtt></VIDEO>` +
        `<audio src='/a.mp3'></audio><iframe src="https://x.test/"></iframe>`,
    );
    expect(html).toContain(
      '<VIDEO data-af-poster="/p.jpg" data-af-src="/v.mp4">',
    );
    expect(html).toContain("<track data-af-src=/t.vtt>");
    expect(html).toContain("<audio data-af-src='/a.mp3'>");
    expect(html).toContain('<iframe data-af-src="https://x.test/">');
  });

  it("leaves scripts, data blocks and other inert content alone", () => {
    const html =
      `<script type="module" src="/m.js"></script>` +
      `<script>el.innerHTML = '<img src="/js.jpg">'</script>` +
      `<script type="application/json">{"html":"<img src=\\"/j.jpg\\">"}</script>` +
      `<style>/* <img src="/css.jpg"> */</style>` +
      `<template><img src="/t.jpg"></template>` +
      `<textarea><img src="/ta.jpg"></textarea>` +
      `<noscript><img src="/ns.jpg"></noscript>` +
      `<!-- <img src="/c.jpg"> -->`;
    expect(parkMedia(html)).toBe(html);
  });

  it("does not read markup inside another tag's attribute values", () => {
    const html = `<div title='<img src="/q.jpg">' data-x="a > b"><p data-src-note="x">img src="/no.jpg"</p></div><a href="/a">a</a>`;
    expect(parkMedia(html)).toBe(html);
  });

  it("does not read custom elements named like raw-text tags as raw text", () => {
    expect(
      parkMedia(
        `<title-card><img src="/a.jpg"></title-card><svg><title>Logo</title></svg>`,
      ),
    ).toBe(
      `<title-card><img data-af-src="/a.jpg"></title-card><svg><title>Logo</title></svg>`,
    );
    expect(parkMedia(`<img-comparison src="/x.jpg"></img-comparison>`)).toBe(
      `<img-comparison src="/x.jpg"></img-comparison>`,
    );
  });

  it("parks media after an inert block", () => {
    const html = parkMedia(
      `<script>'<img src="/x">'</script><img src="/y.jpg">`,
    );
    expect(html).toBe(
      `<script>'<img src="/x">'</script><img data-af-src="/y.jpg">`,
    );
  });
});

describe("noscriptCopy", () => {
  it("drops nested noscript tags so the outer one cannot end early", () => {
    expect(
      noscriptCopy(
        `<img src="/a.jpg"><noscript data-af-ui><img src="/b.jpg"></noscript>`,
      ),
    ).toBe(`<img src="/a.jpg"><img src="/b.jpg">`);
  });
});

describe("restoreMedia", () => {
  it("puts every parked attribute back, sources before the image", () => {
    document.body.innerHTML = `<div>${parkMedia(picture)}</div>`;
    const root = document.body.firstElementChild!;
    expect(restoreMedia(root)).toBe(2);
    const source = root.querySelector("source")!;
    const image = root.querySelector("img")!;
    expect(source.getAttribute("srcset")).toBe("/a.avif 640w, /b.avif 1280w");
    expect(image.getAttribute("src")).toBe("/a.webp");
    expect(image.getAttribute("srcset")).toBe("/a.webp 640w");
    expect(image.alt).toBe("A dog on the > grass");
    expect(root.querySelector("[data-af-src], [data-af-srcset]")).toBeNull();
  });

  it("restores a nested gate's placeholder with the gate around it", () => {
    document.body.innerHTML =
      `<af-suspense id="outer"><af-suspense id="inner" data-af-parked>` +
      `<span data-af-ui><img id="blur" data-af-src="/blur.jpg" alt=""></span>` +
      `<img id="main" data-af-src="/main.jpg" alt=""></af-suspense></af-suspense>`;
    const inner = document.getElementById("inner")!;
    expect(restoreMedia(document.getElementById("outer")!)).toBe(1);
    expect(document.getElementById("blur")!.getAttribute("src")).toBe(
      "/blur.jpg",
    );
    expect(document.getElementById("main")!.hasAttribute("src")).toBe(false);
    inner.removeAttribute("data-af-parked");
    expect(restoreMedia(inner)).toBe(1);
    expect(document.getElementById("main")!.getAttribute("src")).toBe(
      "/main.jpg",
    );
  });

  it("restores media in other components' UI inside the gate", () => {
    document.body.innerHTML = `<af-suspense><div class="live"><div data-af-ui><img data-af-src="/fb.jpg" alt=""></div></div></af-suspense>`;
    expect(restoreMedia(document.querySelector("af-suspense")!)).toBe(1);
  });

  it("leaves a host's own chrome to the host around it", () => {
    document.body.innerHTML = `<af-suspense><span data-af-ui><img data-af-src="/ui.png" alt=""></span></af-suspense>`;
    expect(restoreMedia(document.querySelector("af-suspense")!)).toBe(0);
  });

  it("restores a gate that itself sits in another host's chrome", () => {
    document.body.innerHTML = `<div data-af-ui><af-suspense><img data-af-src="/x.png" alt=""></af-suspense></div>`;
    expect(restoreMedia(document.querySelector("af-suspense")!)).toBe(1);
  });

  it("leaves a nested gate's media for that gate, takes an open one's", () => {
    document.body.innerHTML =
      `<af-suspense id="outer"><img data-af-src="/o.png" alt="">` +
      `<af-suspense id="held" data-af-parked><img data-af-src="/h.png" alt=""></af-suspense>` +
      `<af-suspense id="open"><img data-af-src="/e.png" alt=""></af-suspense></af-suspense>`;
    expect(restoreMedia(document.getElementById("outer")!)).toBe(2);
    expect(document.querySelector("#held img")!.hasAttribute("src")).toBe(
      false,
    );
    expect(document.querySelector("#open img")!.getAttribute("src")).toBe(
      "/e.png",
    );
  });

  it("marks a restored iframe until it loads", () => {
    document.body.innerHTML = `<div><iframe data-af-src="about:blank"></iframe></div>`;
    restoreMedia(document.body.firstElementChild!);
    const frame = document.querySelector("iframe")!;
    expect(frame.hasAttribute(IFRAME_WAITING)).toBe(true);
    frame.dispatchEvent(new Event("load"));
    expect(frame.hasAttribute(IFRAME_WAITING)).toBe(false);
  });
});
