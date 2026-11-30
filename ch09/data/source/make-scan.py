"""Make the image-only 'scanned' invoices from the typst source.

Run from data/:  python3 source/make-scan.py TMPDIR
Writes invoice-INV-77810-scan.pdf (a good office scan) and
invoice-INV-77810-fax.pdf (low resolution, skewed, hard-thresholded).
"""
import random
import subprocess
import sys
from PIL import Image, ImageFilter, ImageOps

tmp = sys.argv[1]


def render(ppi: int) -> Image.Image:
    subprocess.run(
        ["typst", "compile", "--format", "png", "--ppi", str(ppi),
         "--input", "number=INV-77810", "source/invoice.typ",
         f"{tmp}/page.png"], check=True)
    return Image.open(f"{tmp}/page.png").convert("L")


def noise(img: Image.Image, amount: int) -> None:
    px = img.load()
    for _ in range(img.width * img.height // 40):
        x, y = random.randrange(img.width), random.randrange(img.height)
        px[x, y] = max(0, min(255, px[x, y] + random.randint(-amount, 30)))


def embed(img: Image.Image, quality: int, out: str) -> None:
    img.save(f"{tmp}/scan.jpg", quality=quality)
    with open(f"{tmp}/scan.typ", "w") as f:
        f.write('#set page(width: auto, height: auto, margin: 0pt)\n'
                '#image("scan.jpg", width: 21cm)\n')
    subprocess.run(["typst", "compile", f"{tmp}/scan.typ", out], check=True)


random.seed(7)
img = render(130).rotate(0.9, expand=True, fillcolor=255,
                         resample=Image.BICUBIC)
img = img.filter(ImageFilter.GaussianBlur(0.7))
noise(img, 50)
img = ImageOps.autocontrast(img, cutoff=1).point(lambda v: int(v * 0.93 + 8))
embed(img, 55, "invoice-INV-77810-scan.pdf")

random.seed(11)
img = render(96).rotate(2.2, expand=True, fillcolor=255,
                        resample=Image.BICUBIC)
img = img.filter(ImageFilter.GaussianBlur(0.8))
noise(img, 70)
img = img.point(lambda v: 255 if v > 200 else 0).convert("L")
embed(img, 40, "invoice-INV-77810-fax.pdf")
