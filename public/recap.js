// Tarjeta final 1080x1620, dibujada en canvas para poder guardarla.
export async function drawRecap(cv, s, theme) {
  const W = cv.width = 1080, H = cv.height = 1620, c = cv.getContext('2d'), m = 90;
  await document.fonts.load('900 40px Archivo');
  c.fillStyle = '#1c1c1c'; c.fillRect(0, 0, W, H);
  const im = new Image(); im.src = s.image; await im.decode();
  const h = im.width * .86; c.drawImage(im, 0, im.height * .02, im.width, h, 0, 0, W, W * .86);
  let y = 990;
  const font = (w, z, st = 'expanded') => { c.font = `${w} ${z}px Archivo`; if ('fontStretch' in c) c.fontStretch = st; };
  const text = (t, x, yy, max) => { let z = parseInt(c.font.match(/(\d+)px/)[1]); while (c.measureText(t).width > max && z > 18) { z -= 2; c.font = c.font.replace(/\d+px/, z + 'px'); } c.fillText(t, x, yy); };
  c.fillStyle = theme.key;
  font(900, 66); text(s.title, m, y, W - 2 * m); y += 90;
  s.cells.forEach(([k, v], n) => {
    const x = m + (n % 2) * 460, yy = y + Math.floor(n / 2) * 165;
    font(500, 34); text(k, x, yy, 430); font(900, 58); text(v, x, yy + 64, 430);
  });
  if (s.foot) { font(500, 30); text(s.foot, m, H - 60, W - 2 * m); }
}
