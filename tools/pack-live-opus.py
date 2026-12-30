"""Create a standalone Squawk Radio Opus pack from a staged MP3 inventory.

Both inputs and outputs are ordinary staging directories. Leave the source
masters untouched. Never point the output at the website itself.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
import json
from pathlib import Path
import re
import subprocess


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("source", type=Path, help="directory containing radio/audio and radio/data")
parser.add_argument("output", type=Path, help="separate directory for this pack")
parser.add_argument("--index", type=Path, help="explicit JSON mapping of script keys to packaged MP3 IDs")
parser.add_argument("--workers", type=int, default=2)
args = parser.parse_args()
if args.output.resolve() in (args.source.resolve(), Path.cwd().resolve()):
    parser.error("Use a separate output directory")
src = args.source / "radio/audio"
dest = args.output / "radio/audio"
if args.index:
    records = json.loads(args.index.read_text())
else:
    data = (args.source / "radio/data/recordings.js").read_text()
    banks = json.loads(data.split(" = ")[1].split(";")[0])
    records = {}
    for role, name in banks.items():
        if role not in ("squawk", "atis", "awos"):
            parser.error("Use the isolated Squawk Radio staging inventory")
        lines = json.loads((src / (name + ".json")).read_text())
        if records.keys() & lines.keys():
            parser.error("Duplicate script keys")
        records.update(lines)
if not records or not all(re.fullmatch(r"takes/rt[0-9a-f]{16}", key) for key in records.values()):
    parser.error("Expected a complete MP3 inventory")

# 40 ms mono Opus packets. Preserve the whole take, including the first
# consonant and trailing digits. No second pass of silence detection.
recipe = ["-map_metadata", "-1", "-ac", "1", "-ar", "16000", "-c:a", "libopus",
          "-application", "voip", "-b:a", "16k", "-vbr", "on", "-frame_duration", "40",
          "-compression_level", "10", "-bitexact", "-f", "ogg", "pipe:1"]
tag = sha256(repr(recipe).encode()).hexdigest()[:12]
cache_path = args.output / ("encodes-" + tag + ".json")
cache = json.loads(cache_path.read_text()) if cache_path.exists() else {}
(dest / "takes").mkdir(parents=True, exist_ok=True)


def digest(data):
    return sha256(data).hexdigest()[:16]


def compact(key):
    source = src / (key + ".mp3")
    if key != "takes/rt" + digest(source.read_bytes()):
        raise ValueError("Source hash mismatch at " + key)
    if key in cache:
        path = dest / (cache[key] + ".ogg")
        if path.exists() and cache[key] == "takes/op" + digest(path.read_bytes()):
            return key, cache[key]
    data = subprocess.check_output(["ffmpeg", "-nostdin", "-v", "error", "-i", str(source), *recipe])
    if not data.startswith(b"OggS") or data[28:36] != b"OpusHead":
        raise ValueError("Invalid Ogg Opus result for " + key)
    token = "takes/op" + digest(data)
    path = dest / (token + ".ogg")
    path.write_bytes(data)
    return key, token


unique = sorted(set(records.values()))
with ThreadPoolExecutor(max_workers=args.workers) as pool:
    for n, (key, token) in enumerate(pool.map(compact, unique), 1):
        cache[key] = token
        if n % 500 == 0:
            print("Verified", n, "of", len(unique), flush=True)
            cache_path.write_text(json.dumps(cache))
cache_path.write_text(json.dumps(cache))
table = {key: cache[value] for key, value in records.items()}
(dest / "takes/inventory.json").write_text(json.dumps(table))
index = args.output / "radio/data/recordings.js"
index.parent.mkdir(parents=True, exist_ok=True)
index.write_text('export const recordings = {"squawk":"takes/inventory"};\n')
print(len(table), "scripts,", len(set(table.values())), "unique calls,",
      sum((dest / (v + ".ogg")).stat().st_size for v in set(table.values())), "bytes")
