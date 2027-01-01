import '@testing-library/jest-dom/vitest';

// jsdom hides manual popovers without implementing the browser's top layer.
// Preserve the SDK's portal fallback and its explicit open/hidden states.
if (!HTMLElement.prototype.showPopover) {
  const style = document.createElement('style');
  style.textContent = '[popover="manual"][data-open]:not([hidden]) { display: block; }';
  document.head.appendChild(style);
}

// React chooses the prefixed event name when AnimationEvent is absent.
globalThis.AnimationEvent ??= class AnimationEvent extends Event {
  constructor(type, options = {}) {
    super(type, options);
    this.animationName = options.animationName ?? '';
  }
};

// jsdom does not implement layout observers or the Web Animations API.
Element.prototype.getAnimations ??= () => [];
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
// Tests send intersection entries explicitly because jsdom has no layout engine.
globalThis.IntersectionObserver ??= class {
  constructor(callback) {
    this.targets = new Set();
    this.notify = event => callback([{ target: event.target, isIntersecting: event.detail }], this);
  }
  observe(element) {
    this.targets.add(element);
    element.addEventListener('test-intersection', this.notify);
  }
  unobserve(element) {
    this.targets.delete(element);
    element.removeEventListener('test-intersection', this.notify);
  }
  disconnect() { for (const target of this.targets) this.unobserve(target); }
};
performance.getEntriesByType ??= () => [];

Object.defineProperties(document.documentElement, {
  clientWidth: { configurable: true, get: () => window.innerWidth },
  clientHeight: { configurable: true, get: () => window.innerHeight },
});

// jsdom has no layout box metrics. Geometry tests supply the rendered rectangles.
for (const [property, dimension] of [['offsetWidth', 'width'], ['offsetHeight', 'height']]) {
  Object.defineProperty(HTMLElement.prototype, property, {
    configurable: true,
    get() { return Math.round(this.getBoundingClientRect()[dimension]); },
  });
}

Element.prototype.getClientRects = function () {
  const box = this.getBoundingClientRect();
  return box.width || box.height ? [box] : [];
};
