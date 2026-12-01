/**
 * Hold a gated {@link ../components/Suspense.astro}'s downloads until its gate
 * opens.
 *
 * Native `loading="lazy"` starts fetching well before content is on screen
 * (Chromium: 1250–2500px away), so images just below the fold compete with the
 * page's largest paint. A suspense gated on `visible` or `dialog-open` should
 * cost nothing until it opens.
 *
 * The server keeps every element and every other attribute (`alt`, `width`,
 * `height`, `sizes`, `loading`) and only renames the attributes that start a
 * download, so the markup still says what each image is: `src`, `srcset` and
 * `poster` on `<img>`, `<source>`, `<video>`, `<audio>`, `<iframe>` and
 * `<track>` become `data-af-src`, `data-af-srcset`, `data-af-poster`.
 *
 * Only those elements are held. Scripts are not: Astro writes a component's
 * bundled script once per page, at its first use, so holding it back would
 * also hold back every other use of that component. A script that should wait
 * listens for `af-suspense:open`. Nothing inside `<script>`, `<style>`,
 * `<textarea>`, `<template>`, `<noscript>` or an attribute value is touched,
 * and CSS backgrounds, SVG `<image>`, `<object>` and `<embed>` load as usual.
 *
 * Without JavaScript the component's `<noscript>` holds the original markup.
 */

/** Attributes that start a download, by tag. */
const PARKED: Record<string, readonly string[]> = {
  img: ["src", "srcset"],
  source: ["src", "srcset"],
  video: ["src", "poster"],
  audio: ["src"],
  iframe: ["src"],
  track: ["src"],
};

const PREFIX = "data-af-";

/** Attributes, quoted values allowed to hold `>` and `<`. */
const ATTRS = `((?:[^>"']|"[^"]*"|'[^']*')*)`;

/**
 * One token of HTML, in order: a comment; an element whose content is text or
 * inert (skipped whole); a start tag that may hold a download; any other tag
 * (skipped whole, so nothing in its attribute values is read as markup).
 */
const TOKEN = new RegExp(
  [
    "<!--[\\s\\S]*?-->",
    `<(script|style|textarea|title|template|noscript|xmp)(?=[\\s/>])${ATTRS}>[\\s\\S]*?</\\1\\s*>`,
    `<(img|source|video|audio|iframe|track)(?=[\\s/>])${ATTRS}>`,
    `</?[a-zA-Z][^\\s/>]*${ATTRS}>`,
  ].join("|"),
  "gi",
);

/** One attribute: leading space, name, optional value. */
const ATTRIBUTE = /(\s+)([^\s=/>"']+)(\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>"']+))?/g;

/**
 * Server side: rename the download attributes in rendered HTML. Returns the
 * HTML unchanged when there is nothing to park.
 */
export function parkMedia(html: string): string {
  return html.replace(
    TOKEN,
    (token, _raw, _rawAttrs, tag: string | undefined, attrs: string) => {
      if (!tag) return token;
      const parked = PARKED[tag.toLowerCase()] ?? [];
      const rewritten = attrs.replace(
        ATTRIBUTE,
        (whole, space: string, attr: string, value = "") =>
          parked.includes(attr.toLowerCase())
            ? `${space}${PREFIX}${attr.toLowerCase()}${value}`
            : whole,
      );
      return rewritten === attrs ? token : `<${tag}${rewritten}>`;
    },
  );
}

/**
 * The original markup as `<noscript>` content. A `<noscript>` cannot hold
 * another: with scripting on, the first `</noscript>` would end the outer one
 * and leak the rest into the page. Without scripting an inner `<noscript>`
 * shows its content anyway, so its tags are dropped and its content kept.
 */
export function noscriptCopy(html: string): string {
  return html.replace(/<\/?noscript\b[^>]*>/gi, "");
}

const PARKED_SELECTOR = "[data-af-src], [data-af-srcset], [data-af-poster]";

/** Marks an iframe restored here until it fires `load`. */
export const IFRAME_WAITING = "data-af-waiting";

/**
 * The suspense whose gate holds `node`. A host never parks its own placeholder
 * or error UI, so media there was parked by the host around it: that one owns
 * it, and shows it while the inner gate waits. A host's chrome is always its
 * direct child; other `[data-af-ui]` (a LiveRegion's fallback) is content.
 */
const ownerOf = (node: Element): Element | null => {
  let host = node.closest("af-suspense");
  let ui = node.closest("[data-af-ui]");
  while (host && ui && ui.parentElement === host) {
    const above = host.parentElement;
    ui = above?.closest("[data-af-ui]") ?? null;
    host = above?.closest("af-suspense") ?? null;
  }
  return host;
};

/**
 * Is `node` this host's to restore? Yes when its gate is this one, or a nested
 * one that has already opened; not when a nested gate still holds it.
 */
const belongsTo = (node: Element, root: Element): boolean => {
  const owner = ownerOf(node);
  if (owner === root) return true;
  if (!owner) return !node.closest("af-suspense");
  return root.contains(owner) && !owner.hasAttribute("data-af-parked");
};

/**
 * Client side: put back what {@link parkMedia} renamed inside `root`. Sources
 * go before their image, so a `<picture>` picks from the full set. Returns how
 * many elements changed.
 */
export function restoreMedia(root: Element): number {
  let count = 0;
  for (const node of Array.from(root.querySelectorAll(PARKED_SELECTOR))) {
    if (!belongsTo(node, root)) continue;
    if (node.tagName === "IFRAME") {
      node.setAttribute(IFRAME_WAITING, "");
      node.addEventListener(
        "load",
        () => node.removeAttribute(IFRAME_WAITING),
        { once: true },
      );
    }
    for (const attr of ["srcset", "poster", "src"]) {
      const value = node.getAttribute(PREFIX + attr);
      if (value === null) continue;
      node.removeAttribute(PREFIX + attr);
      node.setAttribute(attr, value);
    }
    count++;
  }
  // A media element picks its source once; ask again now it has one.
  for (const media of Array.from(root.querySelectorAll("video, audio"))) {
    if (belongsTo(media, root) && media.querySelector("source[src]")) {
      (media as HTMLMediaElement).load?.();
    }
  }
  return count;
}
