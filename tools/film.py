# Render swarm.html frame-by-frame (deterministic) for video: film.py URL OUTDIR FRAMES [W H]
import asyncio, sys, os, time
from playwright.async_api import async_playwright
url, out, n = sys.argv[1], sys.argv[2], int(sys.argv[3])
w, h = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (1920, 1080)
os.makedirs(out, exist_ok=True)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        pg = await b.new_page(viewport={"width": w, "height": h})
        pg.on("console", lambda m: m.type in ("error", "warning") and print("console:", m.text))
        pg.on("pageerror", lambda e: print("pageerror:", e))
        await pg.goto(url)
        await pg.wait_for_function("window.__ready === true", timeout=300000)
        await pg.evaluate("document.fonts.ready")
        t0 = time.time()
        for f in range(n):
            await pg.evaluate("window.__step(1)")
            await pg.screenshot(path=f"{out}/{f:05d}.png")
            if f % 30 == 0: print(f, round(time.time() - t0, 1), flush=True)
        await b.close()
asyncio.run(main())
