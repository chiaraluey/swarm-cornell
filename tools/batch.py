"""Render many frames with one browser. usage: python3 tools/batch.py jobs.txt [W H PAGES]
jobs.txt: one "URL<TAB>OUT.png" per line. Skips outputs that already exist."""
import sys, asyncio, os
from playwright.async_api import async_playwright

async def worker(b, q, w, h):
    pg = await b.new_page(viewport={"width": w, "height": h})
    pg.on("pageerror", lambda e: print("pageerror:", e, flush=True))
    while not q.empty():
        url, out = q.get_nowait()
        await pg.goto(url)
        await pg.wait_for_function("window.__ready === true", timeout=120000)
        await pg.evaluate("document.fonts.ready")
        await pg.screenshot(path=out)
        print(out, flush=True)

async def main(jobs, w=1920, h=1080, n=4):
    q = asyncio.Queue()
    for line in open(jobs):
        url, out = line.rstrip("\n").split("\t")
        if not os.path.exists(out): q.put_nowait((url, out))
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        await asyncio.gather(*(worker(b, q, w, h) for _ in range(n)))
        await b.close()

a = sys.argv
asyncio.run(main(a[1], *(int(x) for x in a[2:5])))
