import { getViteConfig } from "astro/config";

// Astro's own Vite setup, so a test can import a `.astro` component and render
// it with the container API.
export default getViteConfig({
  test: {
    environment: "jsdom",
    globals: true,
    include: ["tests/**/*.test.ts"],
  },
});
