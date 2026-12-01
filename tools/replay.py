"""Rebuild the time-lapse from the swarm's git history and write render jobs.
usage: python3 tools/replay.py START_EPOCH OUTDIR  (then serve OUTDIR on :8767 and run batch.py OUTDIR/jobs.txt)"""
import subprocess, sys, shutil, os
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
START, OUT = int(sys.argv[1]), Path(sys.argv[2])
SLUGS = [l.split("'")[1] for l in (REPO / "landmarks/plots.js").read_text().splitlines() if "slug:" in l]
git = lambda *a: subprocess.run(["git", "-C", str(REPO), *a], capture_output=True, text=True).stdout

events = []
for s in SLUGS:
    for line in git("log", "--format=%ct %H", "--no-merges", f"origin/swarm/{s}", "--", f"landmarks/{s}.js").split("\n"):
        if line:
            t, h = line.split()
            if int(t) > START: events.append((int(t), s, h))
events.sort()
OUT.mkdir(parents=True, exist_ok=True)
base = OUT / "base"
if base.exists(): shutil.rmtree(base)
shutil.copytree(REPO, base, ignore=shutil.ignore_patterns(".git", "vendor"))
stub = (base / "landmarks" / f"{SLUGS[0]}.js").read_text() if False else "export default null;\n"
state = {s: stub for s in SLUGS}
times = [START] + sorted({t for t, _, _ in events})
jobs = []
(OUT / "frames").mkdir(exist_ok=True)
for i, T in enumerate(times):
    for t, s, h in events:
        if t == T: state[s] = git("show", f"{h}:landmarks/{s}.js")
    d = OUT / f"f{i:03d}"
    if d.exists(): shutil.rmtree(d)
    shutil.copytree(base, d)
    os.symlink(REPO / "vendor", d / "vendor")
    for s in SLUGS: (d / "landmarks" / f"{s}.js").write_text(state[s])
    el = T - START
    clock = f"{el // 60}:{el % 60:02d}%20elapsed"
    extra = "&count=12%20of%2012%20plots%20built" if i == len(times) - 1 else ""
    jobs.append(f"http://localhost:8767/f{i:03d}/?still=1&labels=none&clock={clock}{extra}\t{OUT}/frames/tl{i:03d}.png")
(OUT / "jobs.txt").write_text("\n".join(jobs) + "\n")
print(len(events), "commits ->", len(times), "frames; last at", (times[-1] - START) // 60, "min")
