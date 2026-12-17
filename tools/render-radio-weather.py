"""Render the local station inventory from the repository root with Kokoro."""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from kokoro_onnx import Kokoro

model = Path(sys.argv[1])
dest = Path(sys.argv[2]) if len(sys.argv) > 2 else Path("radio/audio")
dest.mkdir(exist_ok=True, parents=True)
synth = Kokoro(str(model / "model.onnx"), str(model / "voices.bin"))
inventory = json.loads(subprocess.check_output([
    "node", "--input-type=module", "-e",
    "import {weatherVoice} from './radio/data/weather-voice.js'; console.log(JSON.stringify(weatherVoice))"
]))

# Keep the machine-like cadence of a station readout without imposing
# an artificial pitch. Each value, e.g. a pressure, has its own contour.
def render(role, words, key):
    atis = role == "atis"
    voice = "am_liam" if atis else "am_michael"
    field = key.split("-", 2)[2]
    line = (words.replace(" departing runway", ", departing runway") if field.startswith("split") else words)
    line = (line.replace("one zero sky", "one zero. Sky")
            .replace(" automated", ", automated"))
    # Keep the voice in mid-phrase for individual digits and labels.
    fragment = field.isdigit() or field in (
        "wind", "at", "altimeter", "temperature", "dew", "single", "parallel", "and")
    speed = 1.04 if atis else .87
    # Liam adds consonants to isolated digits (eight can sound like "late").
    # For alternate runway and wind settings use the last digit of a complete
    # pressure report, or the link words from a complete wind report.
    prompt = line.capitalize() + ("," if fragment else ".")
    if atis and field.isdigit():
        prompt = f"Altimeter three zero zero {line}."
    elif atis and field in ("at", "wind"):
        prompt = "Wind three two zero at eight."
    x, sr = synth.create(prompt,
                         voice=voice, speed=speed, lang="en-us")
    span = np.flatnonzero(abs(x) > .004)
    # The AWOS preset sometimes breathes before "altimeter". Locate the
    # initial stressed vowel so a repeated tick never precedes the pressure.
    onset = np.flatnonzero(abs(x) > .035)[0] if not atis and field.startswith("pressure") else span[0]
    x = x[max(0, onset-480):span[-1]+720]
    if atis and field.isdigit():
        # Trim points in seconds for the model and speed above, zero to niner.
        lengths = (.46, .39, .41, .41, .47, .51, .44, .49, .40, .44)
        x = x[-round(sr * lengths[int(field)]):]
    elif atis and field == "at":
        x = x[-round(sr * .555):-round(sr * .405)]
    elif atis and field == "wind":
        x = x[:round(sr * .32)]
    # Soften any joins while retaining final consonants and natural breath.
    fade = np.linspace(0, 1, int(.008 * sr))
    x[:len(fade)] *= fade
    x[-len(fade):] *= fade[::-1]
    x *= min(.105 / np.sqrt(np.mean(x*x)), .92 / np.max(abs(x)))
    gap = .023 if fragment else (.15 if atis else .44)
    x = np.pad(x, (0, int(gap*sr)))
    subprocess.run([
        "ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(sr),
        "-i", "pipe:0", "-af", "highpass=f=115,lowpass=f=6900",
        "-b:a", "48k", str(dest / (key + ".mp3"))
    ], input=x.astype("f").tobytes(), check=True)
    print(key, round(len(x) / sr, 2), flush=True)


for role, bank in inventory.items():
    for words, key in bank.items():
        render(role, words, key)
