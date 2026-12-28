'use strict';

// All layout coordinates are millimetres until the final canvas transform.
const FigureCore = (() => {
  const defaults = Object.freeze({
    width: 183, columns: 2, gap: 4, margin: 6, ratio: 1.5,
    fit: 'contain', style: 'ABC', size: 11, position: 'left', dpi: 600
  });

  function label(index, style) {
    if (style === 'none') return '';
    if (style === '123') return String(index + 1);
    let text = '';
    for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) {
      text = String.fromCharCode(65 + (n - 1) % 26) + text;
    }
    if (style === '(a)') return `(${text.toLowerCase()})`;
    return style === 'abc' ? text.toLowerCase() : text;
  }

  function move(items, from, to) {
    const copy = items.slice();
    if (from >= 0 && to >= 0 && from < copy.length && to < copy.length) {
      copy.splice(to, 0, copy.splice(from, 1)[0]);
    }
    return copy;
  }

  function layout(count, options) {
    const { width, columns, margin, gap, ratio, size, dpi, style } = options;
    const cols = Math.min(columns, Math.max(1, count));
    const rows = Math.max(1, Math.ceil(count / cols));
    const w = (width - 2 * margin - (cols - 1) * gap) / cols;
    const font = size * 25.4 / 72;
    const band = style === 'none' ? 0 : font * 1.35;
    const h = w / ratio + band;
    const height = 2 * margin + rows * h + (rows - 1) * gap;
    const cells = Array.from({length: count}, (_, i) => ({
      x: margin + i % cols * (w + gap),
      y: margin + Math.floor(i / cols) * (h + gap),
      w, h, band, font, label: label(i, style)
    }));
    const px = Math.round(width * dpi / 25.4);
    const py = Math.round(height * dpi / 25.4);
    return { width, height, px, py, cells,
      printable: Math.max(px, py) <= 16384 && px * py <= 40000000 };
  }

  function fitImage(cell, width, height, mode) {
    const room = cell.h - cell.band;
    const scale = (mode === 'cover' ? Math.max : Math.min)(cell.w / width, room / height);
    const w = width * scale, h = height * scale;
    return { x: cell.x + (cell.w - w) / 2, y: cell.y + cell.band + (room - h) / 2, w, h };
  }

  // Canvas encoders may tag PNGs as 96 dpi. Replace pHYs before IDAT, preserving image data.
  function pngDensity(bytes, dpi) {
    const chunk = new Uint8Array(21);
    const view = new DataView(chunk.buffer);
    view.setUint32(0, 9);
    chunk.set([112, 72, 89, 115], 4);
    view.setUint32(8, Math.round(dpi / 0.0254));
    view.setUint32(12, view.getUint32(8));
    chunk[16] = 1;
    let crc = -1;
    for (const byte of chunk.subarray(4, 17)) {
      crc ^= byte;
      for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
    view.setUint32(17, ~crc);
    const data = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let start = 33;
    while (start + 12 <= bytes.length) {
      const type = data.getUint32(start + 4);
      if (type === 0x70485973 || type === 0x49444154) {
        const end = type === 0x70485973 ? start + 12 + data.getUint32(start) : start;
        return new Blob([bytes.subarray(0, start), chunk, bytes.subarray(end)], {type: 'image/png'});
      }
      start += 12 + data.getUint32(start);
    }
    throw new Error('Missing PNG image data');
  }
  return { defaults, label, move, layout, fitImage, pngDensity };
})();
if (typeof module !== 'undefined') module.exports = FigureCore;
