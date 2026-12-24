"""Convierte las fotos en gris de art_src/ en termografías con la rampa del tema. Uso: python3 build_art.py"""
import json, os
import numpy as np
from PIL import Image
T = json.load(open('public/themes.json'))
USE = dict(chip='brasa', lampara='oro', tranvia='azul', punos='brasa', fisica='brasa', programacion='oro', computadores='azul', mates='verde', sistemas='rosa')
rgb = lambda h: [int(h[i:i+2], 16) for i in (1, 3, 5)]
for n, th in USE.items():
    src = f'art_src/{n}.png'
    if not os.path.exists(src): print('FALTA', src); continue
    im = Image.open(src).convert('L'); im.thumbnail((1100, 1500))
    a = np.asarray(im, dtype=float); lo, hi = np.percentile(a, [4, 99.7]); a = np.clip((a - lo) / (hi - lo), 0, 1) ** .78
    cols = np.array([[28, 28, 28]] + [rgb(c) for c in T[th]['ramp']], float)
    xs = np.array([.03, .13, .25, .38, .51, .64, .77, .89, 1])
    out = np.stack([np.interp(a, xs, cols[:, c]) for c in range(3)], -1)
    Image.fromarray(out.astype('uint8')).save(f'public/art/{n}.webp', quality=84); print(n, im.size)
