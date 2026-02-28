/**
 * Minimal browser-global polyfills required for Recharts to import cleanly in Node.
 * Must be executed (imported) before any recharts import.
 */

// biome-ignore lint/suspicious/noExplicitAny: polyfill requires any
const g = global as any;

if (typeof g.window === "undefined") {
  g.window = {
    // axios reads window.location.href to detect browser environment origin.
    // Provide a safe default so it doesn't throw in Node.js.
    location: { href: "http://localhost" },
  };
}

if (typeof g.document === "undefined") {
  g.document = {
    createElement: () => ({
      style: {},
      setAttribute: () => {},
      getAttribute: () => null,
    }),
    createElementNS: () => ({
      style: {},
      setAttribute: () => {},
      getAttribute: () => null,
    }),
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    body: { appendChild: () => {}, removeChild: () => {} },
    head: { appendChild: () => {}, removeChild: () => {} },
  };
}

if (typeof g.navigator === "undefined") {
  g.navigator = { userAgent: "node" };
}

if (typeof g.ResizeObserver === "undefined") {
  g.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

if (typeof g.MutationObserver === "undefined") {
  g.MutationObserver = class {
    observe() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  };
}

if (typeof g.requestAnimationFrame === "undefined") {
  g.requestAnimationFrame = (cb: () => void) => setTimeout(cb, 0);
}

if (typeof g.cancelAnimationFrame === "undefined") {
  g.cancelAnimationFrame = (id: ReturnType<typeof setTimeout>) =>
    clearTimeout(id);
}

if (typeof g.SVGElement === "undefined") {
  g.SVGElement = class {};
}
