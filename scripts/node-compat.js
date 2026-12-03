// @ts-check
// Compatibility shim for running Next.js 12 on newer Node.js versions.
// Node 25+ removed `buffer.SlowBuffer`, which Next 12's bundled jsonwebtoken
// still reads at startup. This restores it. It does nothing on older Node.
const buffer = require('buffer');

if (!buffer.SlowBuffer) {
  /** @param {number} size */
  function SlowBuffer(size) {
    return Buffer.allocUnsafeSlow(size);
  }
  SlowBuffer.prototype = Buffer.prototype;
  // Older Node typed SlowBuffer as a constructor; a factory function is what callers rely on.
  buffer.SlowBuffer = /** @type {any} */ (SlowBuffer);
}
