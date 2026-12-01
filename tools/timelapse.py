"""Capture a time-lapse of the swarm building the board.
Every INTERVAL seconds: fetch swarm/* branches, assemble main + each branch's landmark file,
and render a frame if anything changed. Frames go to ~/timelapse/frames/."""
import os, subprocess, time, shutil, hashlib, sys, json
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
OUT = Path.home() / "timelapse"
SITE, FRAMES = OUT / "site", OUT / "frames"
INTERVAL = int(os.environ.get("INTERVAL", "60"))
START = float(os.environ.get("START", time.time()))
sys.path.insert(0, str(REPO / "tools"))
SLUGS = [l.split("'")[1] for l in (REPO / "landmarks/plots.js").read_text().splitlines() if "slug:" in l]

def git(*a):
    return subprocess.run(["git", "-C", str(REPO), *a], capture_output=True, text=True)

def assemble():
    if SITE.exists(): shutil.rmtree(SITE)
    shutil.copytree(REPO, SITE, ignore=shutil.ignore_patterns(".git"))
    for s in SLUGS:
        r = git("show", f"origin/swarm/{s}:landmarks/{s}.js")
        if r.returncode == 0: (SITE / "landmarks" / f"{s}.js").write_text(r.stdout)
    h = hashlib.sha1()
    for s in SLUGS: h.update((SITE / "landmarks" / f"{s}.js").read_bytes())
    return h.hexdigest()

def main():
    FRAMES.mkdir(parents=True, exist_ok=True)
    subprocess.Popen([sys.executable, "-m", "http.server", "8766", "-d", str(SITE)],
                     stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL) if not os.environ.get("NOSERVE") else None
    log = OUT / "frames.jsonl"
    last = None
    while True:
        git("fetch", "-q", "origin", "+refs/heads/swarm/*:refs/remotes/origin/swarm/*")
        digest = assemble()
        if digest != last:
            mins = int((time.time() - START) // 60)
            clock = f"{mins // 60}:{mins % 60:02d} elapsed"
            n = len(list(FRAMES.glob("*.png")))
            out = FRAMES / f"{n:04d}.png"
            subprocess.run([sys.executable, str(REPO / "tools/shot.py"),
                            f"http://localhost:8766/?still=1&v={digest[:8]}&clock={clock.replace(' ', '%20')}",
                            str(out), "1920", "1080"])
            with log.open("a") as f: f.write(json.dumps({"frame": n, "t": time.time(), "clock": clock}) + "\n")
            print(f"frame {n} at {clock}", flush=True)
            last = digest
        time.sleep(INTERVAL)

main()
