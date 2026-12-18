"""Check rendered MP3s against a radio-recordings.mjs job list, without changing them.

    python3 tools/verify-radio-recordings.py jobs.json batch --voice marius

Exit 1 for failed files. Review items are listening suggestions. This checks the
audio signal and approximate pacing only, never the words or pronunciation.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
import json
import math
from pathlib import Path
import re
import shutil
import subprocess


# Measure the floating-point decode before a conversion to 16-bit can mask
# over-range peaks. Keep only two numbers per 20 ms window in the pipe.
FRAME = 0.020
FILTER = ("aresample=24000:osf=fltp,asetnsamples=n=480:p=0,"
          "astats=metadata=1:reset=1:measure_perchannel=none:measure_overall=Peak_level+RMS_level,"
          "ametadata=print:file=-")


def inspect(job, folder):
    path = folder / (job["id"] + ".mp3")
    result = {key: job[key] for key in ("id", "voice", "text")}
    errors, notes = [], []
    result.update(errors=errors, review=notes)
    if not path.is_file():
        errors.append("missing file")
        return result
    try:
        read = subprocess.run(
            ["ffmpeg", "-nostdin", "-v", "error", "-xerror", "-err_detect", "explode",
             "-threads", "1", "-filter_threads", "1", "-f", "mp3", "-i", str(path),
             "-af", FILTER, "-f", "null", "-"],
            capture_output=True, text=True, timeout=15)
    except subprocess.TimeoutExpired:
        errors.append("decoder timed out")
        return result
    if read.returncode or read.stderr.strip():
        errors.append("decode failed: " + read.stderr.strip()[:300])
        return result
    peaks = [float(x) for x in re.findall(r"\.Peak_level=(\S+)", read.stdout)]
    levels = [float(x) for x in re.findall(r"\.RMS_level=(\S+)", read.stdout)]
    # -inf is the normal level of a completely silent frame.
    if not peaks or len(peaks) != len(levels) or any(math.isnan(x) or x == math.inf for x in peaks + levels):
        errors.append("empty or invalid audio measurements")
        return result
    peak = max(peaks)
    over = sum(p >= 0 for p in peaks)
    if peak >= 1 or over >= 2:
        errors.append("exceeds full scale")
    elif over:
        # A single slight MP3 overshoot need not mean the source clipped.
        notes.append("isolated full-scale peak")
    active = [i for i, rms in enumerate(levels) if rms > -47]
    if len(active) < 3 or peak < -40:
        errors.append("silent or too little audible audio")
        return result
    if peak < -18:
        notes.append("quiet")
    first, last = active[0], active[-1]
    lead = first * FRAME
    tail = (len(levels) - last - 1) * FRAME
    pause = max((b - a - 1 for a, b in zip(active, active[1:])), default=0) * FRAME
    duration = (last - first + 1) * FRAME
    count = len(job["text"].split())
    if job.get("role") in ("atis", "awos"):
        # A fused "one one" can pass both peak and duration checks. Even
        # after MP3 encoding each adjacent pair needs a measurable break.
        from radio_weather import DIGITS
        words = re.findall(r"[a-z]+", job["text"].lower())
        pairs = sum(a in DIGITS and b in DIGITS for a, b in zip(words, words[1:]))
        gaps = sum((b - a - 1) * FRAME >= .10 for a, b in zip(active, active[1:]))
        if gaps < pairs:
            errors.append(f"only {gaps} audible breaks for {pairs} digit pairs")
    # Callsigns and spelled letters can be much faster than "International".
    # Allow more variation in short fragments, which include isolated digits.
    if duration < 0.075 * count or duration > 1.3 * count + 1.8:
        errors.append("implausible duration")
    elif duration < 0.145 * count - 0.16 or duration > 0.49 * count + 0.65:
        notes.append("unusual duration")
    # Two sentences can legitimately have a longer break than one short call.
    pause_limit = 0.80 if re.search(r"[.!?]\s+\w", job["text"]) else 0.60
    if max(lead, tail, pause) >= 2:
        errors.append("excessive silence")
    elif pause >= pause_limit:
        notes.append("long internal pause")
    if 0.40 <= max(lead, tail) < 2:
        notes.append("long leading or trailing silence")
    result.update(seconds=round(len(levels) * FRAME, 2), words=count,
                  peak_dbfs=round(peak, 3), over_frames=over,
                  lead=round(lead, 2), tail=round(tail, 2), pause=round(pause, 2))
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("jobs", type=Path)
    parser.add_argument("directory", type=Path)
    parser.add_argument("--voice", help="only check jobs with this voice")
    parser.add_argument("--workers", type=int, default=4)
    parser.add_argument("--json", action="store_true", help="emit measurements for every selected file")
    args = parser.parse_args()
    if not shutil.which("ffmpeg"):
        parser.error("ffmpeg must be available on PATH")
    if not args.directory.is_dir() or args.workers < 1:
        parser.error("supply an existing audio directory and a positive worker count")
    jobs = json.loads(args.jobs.read_text())
    if args.voice:
        jobs = [job for job in jobs if job["voice"] == args.voice]
    if not jobs:
        parser.error("no matching jobs")
    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        results = list(pool.map(lambda job: inspect(job, args.directory), jobs))
    failed = [r for r in results if r["errors"]]
    review = [r for r in results if r["review"] and not r["errors"]]
    if args.json:
        print(json.dumps(dict(checked=len(results), failed=len(failed), review=len(review),
                              results=results), allow_nan=False))
    else:
        print(f"{len(results)} checked, {len(failed)} failed, {len(review)} for review")
        for label, rows in (("FAIL", failed), ("REVIEW", review)):
            for row in rows:
                details = ", ".join(row["errors"] + row["review"])
                if "seconds" in row:
                    details += (f" ({row['seconds']} s, {row['words']} words, peak {row['peak_dbfs']} dBFS,"
                                f" pauses {row['lead']}/{row['pause']}/{row['tail']} s)")
                print(label, row["voice"], row["id"], details, row["text"])
    return int(bool(failed))


if __name__ == "__main__":
    raise SystemExit(main())
