"""Generate labeled placeholder images so the site runs before real photos are in.
Run from the repo root:  python3 tools/make_placeholders.py
Replace each file in assets/img/ with the PhotoShelter export of the same name.
"""
import math, os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(ROOT, "assets", "img")
FR = os.path.join(ROOT, "assets", "frames", "wheel")
NAVY, GOLD = (0, 38, 100), (234, 171, 0)

def font(size):
    for p in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
              "/System/Library/Fonts/Supplemental/Arial Bold.ttf"]:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

def placeholder(name, w, h, label, hue=0):
    im = Image.new("RGB", (w, h))
    d = ImageDraw.Draw(im)
    for y in range(h):                       # navy to near-black gradient
        t = y / h
        d.line([(0, y), (w, y)], fill=(int(10 + 20 * (1 - t) + hue), int(25 + 30 * (1 - t)), int(60 + 50 * (1 - t))))
    d.rectangle([w * .06, h * .08, w * .94, h * .92], outline=GOLD, width=max(2, w // 400))
    d.text((w / 2, h / 2 - h * .04), name, font=font(w // 22), fill=GOLD, anchor="mm")
    d.text((w / 2, h / 2 + h * .05), label, font=font(w // 48), fill=(230, 230, 230), anchor="mm")
    d.text((w / 2, h * .86), f"{w} x {h} placeholder", font=font(w // 70), fill=(150, 160, 180), anchor="mm")
    im.save(os.path.join(IMG, name), quality=70)

SLOTS = [
    ("hero.jpg", 2400, 1600, "Opener: Wagon Wheel raised, Oct. 24 vs Akron"),
    ("s1-carney-practice.jpg", 2400, 1600, "Carney at practice (BC 20260923_214)"),
    ("s2-carney-wofford.jpg", 2400, 1600, "Carney raises his cap, Sept. 12 vs Wofford"),
    ("s3-morning-greeting.jpg", 2400, 1600, "Morning greeting / hugs at practice"),
    ("s4-family-stands.jpg", 2400, 1600, "Families in the stands"),
    ("s5-back-to-work.jpg", 2400, 1600, "Practice grind"),
    ("coach-cribbs.jpg", 1600, 2000, "Cribbs with player, sideline (Football-1836)"),
    ("coach-vance.jpg", 1600, 2000, "Vance, Homecoming vs Ohio (DG_080)"),
    ("quote-team.jpg", 2400, 1600, "Carney celebrating with team (Football-1868)"),
    ("habit-h.jpg", 1200, 1500, "Honest"), ("habit-a.jpg", 1200, 1500, "Accountable"),
    ("habit-b.jpg", 1200, 1500, "Believe"), ("habit-i.jpg", 1200, 1500, "Improvement-driven"),
    ("habit-t.jpg", 1200, 1500, "Tenacious"), ("habit-s.jpg", 1200, 1500, "Selfless"),
    ("wall.jpg", 2400, 1600, "Alum signing the tradition wall"),
    ("close.jpg", 2400, 1600, "Closer: fight song / locker room"),
    ("v-fresh-start.jpg", 1920, 1080, "Video poster: A Fresh Start"),
    ("v-wheel.jpg", 1920, 1080, "Video poster: The Wheel"),
]

def frames():
    """Fake burst: a gold wheel rising, 48 frames, two sizes."""
    n = 48
    for sub, (w, h) in {"desktop": (1600, 900), "phone": (960, 1200)}.items():
        out = os.path.join(FR, sub); os.makedirs(out, exist_ok=True)
        for k in range(n):
            t = k / (n - 1)
            im = Image.new("RGB", (w, h), (8, 18, 40)); d = ImageDraw.Draw(im)
            d.rectangle([0, h * .78, w, h], fill=(20, 60, 30))
            r = min(w, h) * .16
            cx, cy = w / 2, h * .8 - t * h * .45
            d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=GOLD, width=int(r * .12))
            a0 = t * math.pi * 1.5
            for s in range(8):
                a = a0 + s * math.pi / 4
                d.line([cx, cy, cx + r * math.cos(a), cy + r * math.sin(a)], fill=GOLD, width=int(r * .05))
            d.text((w * .97, h * .05), f"BURST FRAME {k:03d}", font=font(w // 50), fill=(150, 160, 180), anchor="ra")
            im.save(os.path.join(out, f"{k:03d}.webp"), quality=60)

if __name__ == "__main__":
    os.makedirs(IMG, exist_ok=True)
    for i, (name, w, h, label) in enumerate(SLOTS):
        placeholder(name, w, h, label, hue=(i * 7) % 30)
    frames()
    print("placeholders written")
