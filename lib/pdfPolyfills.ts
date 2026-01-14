// Polyfills for browser APIs required by pdfjs-dist in Node.js environment
// This must be imported/executed before pdfjs-dist is loaded

if (typeof globalThis.DOMMatrix === "undefined") {
  globalThis.DOMMatrix = class DOMMatrix {
    a = 1;
    b = 0;
    c = 0;
    d = 1;
    e = 0;
    f = 0;
    m11 = 1;
    m12 = 0;
    m13 = 0;
    m14 = 0;
    m21 = 0;
    m22 = 1;
    m23 = 0;
    m24 = 0;
    m31 = 0;
    m32 = 0;
    m33 = 1;
    m34 = 0;
    m41 = 0;
    m42 = 0;
    m43 = 0;
    m44 = 1;
    constructor(init?: string | number[]) {
      if (init) {
        if (typeof init === "string") {
          // Simple parsing for transform strings (basic implementation)
          const values = init.match(/[\d.-]+/g)?.map(Number) || [];
          if (values.length >= 6) {
            this.a = values[0];
            this.b = values[1];
            this.c = values[2];
            this.d = values[3];
            this.e = values[4];
            this.f = values[5];
            this.m11 = values[0];
            this.m12 = values[1];
            this.m21 = values[2];
            this.m22 = values[3];
            this.m41 = values[4];
            this.m42 = values[5];
          }
        } else if (Array.isArray(init)) {
          if (init.length >= 6) {
            this.a = init[0];
            this.b = init[1];
            this.c = init[2];
            this.d = init[3];
            this.e = init[4];
            this.f = init[5];
            this.m11 = init[0];
            this.m12 = init[1];
            this.m21 = init[2];
            this.m22 = init[3];
            this.m41 = init[4];
            this.m42 = init[5];
          }
        }
      }
    }
    scale(x: number, y?: number) {
      return this;
    }
    translate(x: number, y: number) {
      return this;
    }
    rotate(angle: number) {
      return this;
    }
    multiply(other: DOMMatrix) {
      return this;
    }
    invert() {
      return this;
    }
  } as any;
}
