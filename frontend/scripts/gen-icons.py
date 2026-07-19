from PIL import Image, ImageDraw

def rounded_square(size, radius, color):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    draw.rounded_rectangle([0, 0, size - 1, size - 1], radius=radius, fill=color)
    return img, draw

def paw(draw, cx, cy, scale, color):
    # main pad
    pad_w, pad_h = 0.30 * scale, 0.24 * scale
    draw.ellipse([cx - pad_w, cy - pad_h + 0.06 * scale, cx + pad_w, cy + pad_h + 0.06 * scale], fill=color)
    # toes
    toe_r = 0.11 * scale
    offsets = [(-0.30, -0.28), (-0.11, -0.38), (0.11, -0.38), (0.30, -0.28)]
    for dx, dy in offsets:
        x, y = cx + dx * scale, cy + dy * scale
        draw.ellipse([x - toe_r, y - toe_r, x + toe_r, y + toe_r], fill=color)

def make_icon(path, size, maskable=False):
    brand = (34, 165, 93, 255)
    white = (255, 255, 255, 255)
    if maskable:
        # Full-bleed background, safe-zone paw (maskable icons get cropped to a circle by OS)
        img, draw = rounded_square(size, 0, brand)
        paw(draw, size / 2, size / 2, size * 0.55, white)
    else:
        radius = int(size * 0.22)
        img, draw = rounded_square(size, radius, brand)
        paw(draw, size / 2, size / 2, size * 0.66, white)
    img.save(path)

make_icon("public/icons/icon-192.png", 192)
make_icon("public/icons/icon-512.png", 512)
make_icon("public/icons/icon-maskable-192.png", 192, maskable=True)
make_icon("public/icons/icon-maskable-512.png", 512, maskable=True)
make_icon("public/favicon.png", 32)
print("done")
