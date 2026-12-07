"""Generate the MyNotchFR app icon: a black dynamic-island pill on transparent
background with a cyan->violet accent bar and an 'M' monogram."""
from PIL import Image, ImageDraw, ImageFont

S = 1024
img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
d = ImageDraw.Draw(img)

# Dynamic-island pill (centered)
pw, ph = 760, 340
px, py = (S - pw) // 2, (S - ph) // 2
r = ph // 2
d.rounded_rectangle([px, py, px + pw, py + ph], radius=r, fill=(10, 10, 14, 255))

# Subtle top highlight for depth
d.rounded_rectangle([px + 8, py + 8, px + pw - 8, py + ph // 2], radius=r - 8,
                    fill=(28, 28, 36, 255))

# Accent bar (cyan -> violet gradient) at bottom inside the pill
bar_h = 26
bar_y = py + ph - bar_h - 24
bar_x1, bar_x2 = px + 48, px + pw - 48
for x in range(bar_x1, bar_x2):
    t = (x - bar_x1) / (bar_x2 - bar_x1)
    cr = int(56 + t * (139 - 56))
    cg = int(224 - t * (224 - 91))
    cb = int(255 - t * (255 - 214))
    d.line([(x, bar_y), (x, bar_y + bar_h)], fill=(cr, cg, cb, 255))

# M monogram
try:
    font = ImageFont.load_default(size=200)
except TypeError:
    font = ImageFont.load_default()
text = "M"
bb = d.textbbox((0, 0), text, font=font)
tw, th = bb[2] - bb[0], bb[3] - bb[1]
tx = S // 2 - tw // 2 - bb[0]
ty = (py + ph) // 2 - th // 2 - bb[1] - 18
d.text((tx, ty), text, font=font, fill=(255, 255, 255, 255))

import os
os.makedirs("build", exist_ok=True)
img.save("build/icon.png")
img.save("build/icon.ico", sizes=[(512, 512), (256, 256), (128, 128),
                                  (48, 48), (32, 32), (16, 16)])
print("wrote build/icon.png and build/icon.ico")
