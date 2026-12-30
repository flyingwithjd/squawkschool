"""Render full calls once, preserving the model, pace and trim from the audition."""
import argparse
import json
import os
import subprocess
from pathlib import Path

import numpy as np

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('jobs', type=Path)
parser.add_argument('output', type=Path)
parser.add_argument('--voice', required=True)
parser.add_argument('--shard', type=int, default=0)
parser.add_argument('--shards', type=int, default=1)
parser.add_argument('--threads', type=int, default=2)
parser.add_argument('--kokoro', type=Path)
args = parser.parse_args()
jobs = [job for job in json.loads(args.jobs.read_text()) if job["voice"] == args.voice]
allowed = {"pilot","af_bella","af_kore","af_jessica","af_aoede","am_eric","am_onyx","atis","awos"} if args.kokoro else {"marius"}
if args.voice not in allowed or not jobs:
    parser.error("Select a voice in the job list for this renderer. Donor jobs use the separate MLX renderer.")
if args.threads < 1 or not 0 <= args.shard < args.shards:
    parser.error("Check the thread count and shard selection.")
args.output.mkdir(exist_ok=True, parents=True)
if args.kokoro:
    from kokoro_onnx import Kokoro
    import onnxruntime as ort
    settings = ort.SessionOptions()
    settings.intra_op_num_threads = args.threads
    session = ort.InferenceSession(str(args.kokoro / "model.onnx"), sess_options=settings,
                                   providers=["CPUExecutionProvider"])
    model = Kokoro.from_session(session, str(args.kokoro / "voices.bin"))
    if args.voice in ("atis", "awos"):
        from radio_weather import WeatherReader
        stations = {k: WeatherReader(model, args.voice, runway_joins=k) for k in (False, True)}
    presets = {"pilot":"af_heart"}
    def render(job):
        if job["role"] in ("atis", "awos"):
            return stations[bool(job.get("runwayJoins"))].render(job["text"])
        voice = presets.get(job["voice"],job["voice"])
        speed = 1.07
        return model.create(job.get("leadIn", "")+job.get("pronunciation", job["text"]),voice=voice,speed=speed,lang="en-us")
else:
    import torch
    from pocket_tts import TTSModel
    torch.set_num_threads(args.threads)
    model = TTSModel.load_model()
    state = model.get_state_for_audio_prompt(args.voice)
    def render(job):
        torch.manual_seed(job["seed"])
        return model.generate_audio(state,job["text"]).numpy().flatten(), model.sample_rate

for i, job in enumerate(jobs):
    if i % args.shards != args.shard:
        continue
    dest = args.output / (job["id"] + ".mp3")
    if dest.exists():
        continue
    y,sr = render(job)
    span = np.flatnonzero(np.abs(y) > .005)
    if not span.size or not np.isfinite(y).all():
        raise ValueError(job)
    if job["role"] not in ("atis","awos"):
        y = y[max(0,span[0]-650):span[-1]+1450]
    if job.get("trimStart"):
        y = y[round(job["trimStart"]*sr):].copy()
        fade = round(.006*sr)
        y[:fade] *= np.linspace(0,1,fade)
        y = np.pad(y,(round(.035*sr),0))
    y *= .86 / np.max(np.abs(y))
    tmp = dest.with_suffix(f'.{os.getpid()}.tmp.mp3')
    tempo = 1.0 if args.kokoro else 1.14
    subprocess.run(["ffmpeg","-loglevel","error","-y","-f","f32le","-ar",str(sr),"-i","pipe:0",
                    "-af",f"highpass=f=100,lowpass=f=8000,atempo={tempo}","-b:a","64k",str(tmp)],
                   input=y.astype('float32').tobytes(),check=True)
    tmp.replace(dest)
    print(i, job['id'], round(len(y)/sr,2), job['text'],flush=True)
