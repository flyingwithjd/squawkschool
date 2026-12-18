"""Render the local station inventory from the repository root with Kokoro."""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from kokoro_onnx import Kokoro
from radio_weather import WeatherReader, DIGIT_GAP

model = Path(sys.argv[1])
dest = Path(sys.argv[2]) if len(sys.argv) > 2 else Path("radio/audio")
dest.mkdir(exist_ok=True, parents=True)
synth = Kokoro(str(model / "model.onnx"), str(model / "voices.bin"))
inventory = json.loads(subprocess.check_output([
    "node", "--input-type=module", "-e",
    "import {weatherVoice} from './radio/data/weather-voice.js'; console.log(JSON.stringify(weatherVoice))"
]))

def encode(key, x, sr):
    subprocess.run([
        "ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(sr),
        "-i", "pipe:0", "-af", "highpass=f=115,lowpass=f=6900",
        "-b:a", "48k", str(dest / (key + ".mp3"))
    ], input=x.astype("f").tobytes(), check=True)
    print(key, round(len(x) / sr, 2), flush=True)


for role, bank in inventory.items():
    station = WeatherReader(synth, role)
    for words, key in bank.items():
        field = key.split("-", 2)[2]
        if field.isdigit() or field in ("wind", "at", "altimeter", "temperature", "dew", "single", "parallel", "and"):
            x, sr = station.part(words, False)
            gap = DIGIT_GAP if field.isdigit() else .065
            x = np.pad(x, (0, round(gap * sr)))
        else:
            if field.startswith("split"):
                words = words.replace(" departing runway", ", departing runway")
            x, sr = station.render(words.replace("one zero sky", "one zero. Sky"))
        encode(key, x, sr)
