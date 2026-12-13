import assert from 'node:assert/strict';

// axe cannot determine the background under text over gradients/WebGL. Remove
// just the glyph paint for one screenshot, preserving layout and translucent
// labels, then compare the real composited background with the declared ink.
export async function checkPaintedContrast(page, state, groups) {
  const selectors = groups.map(({selector, pseudo = ''}) => selector + pseudo);
  const shot = await page.screenshot({
    type: 'png', scale: 'css',
    style: `${selectors.join(', ')} { -webkit-text-fill-color: transparent !important; text-shadow: none !important; }`,
  });
  const results = await page.evaluate(async ({png, groups}) => {
    const bytes = Uint8Array.from(atob(png), char => char.charCodeAt(0));
    const bitmap = await createImageBitmap(new Blob([bytes], {type:'image/png'}));
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width; canvas.height = bitmap.height;
    const ctx = canvas.getContext('2d', {willReadFrequently:true});
    ctx.drawImage(bitmap, 0, 0); bitmap.close();
    const {data} = ctx.getImageData(0, 0, canvas.width, canvas.height);
    function luminance(rgb) {
      const [r, g, b] = rgb.map(n => n/255).map(v => v<=.04045 ? v/12.92 : ((v+.055)/1.055)**2.4);
      return .2126*r + .7152*g + .0722*b;
    }
    return groups.map(({name, selector, pseudo}) => {
      let minimum = Infinity, checked = 0;
      const failures = [];
      for (const el of document.querySelectorAll(selector)) {
        const style = getComputedStyle(el, pseudo || null);
        const rgba = style.color.match(/[\d.]+/g).map(Number);
        const alpha = rgba[3] ?? 1;
        const rects = [];
        if (pseudo) {
          // Numerals are painted in the solid center of a circular pseudo-element.
          const box = el.getBoundingClientRect();
          const cx = box.left + parseFloat(style.left) + parseFloat(style.width)/2;
          const cy = box.top + parseFloat(style.top) + parseFloat(style.height)/2;
          rects.push(new DOMRect(cx-4,cy-5,8,10));
        } else {
          for (const text of el.childNodes) {
            if (text.nodeType !== Node.TEXT_NODE || !text.textContent.trim()) continue;
            const range = document.createRange();
            range.selectNodeContents(text); rects.push(...range.getClientRects());
          }
        }
        let lowest = Infinity;
        for (const rect of rects) {
          for (let y=Math.max(0,Math.ceil(rect.top)); y<Math.min(canvas.height,Math.floor(rect.bottom)); y+=2) {
            for (let x=Math.max(0,Math.ceil(rect.left)); x<Math.min(canvas.width,Math.floor(rect.right)); x+=2) {
              const i = (y*canvas.width+x)*4, bg = [data[i],data[i+1],data[i+2]];
              const l1 = luminance(bg), l2 = luminance(bg.map((v,k)=>rgba[k]*alpha+v*(1-alpha)));
              lowest = Math.min(lowest,(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05));
            }
          }
        }
        if (!Number.isFinite(lowest)) continue;
        checked++; minimum = Math.min(minimum,lowest);
        const size = parseFloat(style.fontSize), bold = Number(style.fontWeight)>=700;
        const required = size>=24 || (bold && size>=18.667) ? 3 : 4.5;
        if (lowest<required) failures.push(`${el.textContent.trim()}: ${lowest.toFixed(2)}:1 (needs ${required}:1)`);
      }
      return {name, checked, minimum, failures};
    });
  }, {png:shot.toString('base64'), groups});
  for (const [i, {name, minimum, checked, failures}] of results.entries()) {
    assert.ok(checked>0,`${state}: no visible ${name} to measure`);
    if (groups[i].expected!==undefined) assert.equal(checked,groups[i].expected,`${state}: missing ${name}`);
    assert.deepEqual(failures,[],`${state} · ${name}: ${failures.join('; ')}`);
    console.log(`Rendered contrast · ${state} · ${name}: min ${minimum.toFixed(2)}:1 across ${checked} elements`);
  }
}
