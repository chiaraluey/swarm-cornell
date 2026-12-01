"""Render the diorama to a PNG with headless Chromium.
usage: python3 tools/shot.py URL OUT.png [WIDTH HEIGHT]"""
import sys, asyncio
from playwright.async_api import async_playwright

async def main(url, out, w=1600, h=1000):
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        pg = await b.new_page(viewport={"width": w, "height": h}, device_scale_factor=1)
        errs = []
        pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(url)
        await pg.wait_for_function("window.__ready === true", timeout=120000)
        await pg.evaluate("document.fonts.ready")
        await pg.wait_for_timeout(300)
        await pg.screenshot(path=out)
        for e in errs: print("console error:", e)
        await b.close()

a = sys.argv
asyncio.run(main(a[1], a[2], *(int(x) for x in a[3:5])))
