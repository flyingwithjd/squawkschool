"""Create one controller's full set of recordings offline. See radio/audio/README.md."""
import argparse
import json
from pathlib import Path
import subprocess

import numpy as np


def synthesizer(voice, directory, threads):
    if voice.startswith(("af_", "am_")):
        import onnxruntime as ort
        from kokoro_onnx import Kokoro
        settings = ort.SessionOptions()
        settings.intra_op_num_threads = threads
        session = ort.InferenceSession(str(directory / "model.onnx"), sess_options=settings,
                                       providers=["CPUExecutionProvider"])
        model = Kokoro.from_session(session, str(directory / "voices.bin"))

        def render(text):
            return model.create(text, voice=voice, speed=1.0, lang="en-us")
    else:
        import torch
        from pocket_tts import TTSModel
        torch.set_num_threads(threads)
        model = TTSModel.load_model()
        state = model.get_state_for_audio_prompt(voice)

        def render(text):
            torch.manual_seed(7)
            return model.generate_audio(state, text).numpy().flatten(), model.sample_rate
    return render


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("jobs", type=Path)
    parser.add_argument("voice")
    parser.add_argument("--kokoro", type=Path, default=Path("."))
    parser.add_argument("--threads", type=int, default=2)
    args = parser.parse_args()
    jobs = json.loads(args.jobs.read_text())
    render = synthesizer(args.voice, args.kokoro, args.threads)
    for index, (name, text) in enumerate(jobs):
        # The base ID includes the exact script and its pronunciation overrides.
        dest = Path("radio/audio") / f"c1-{args.voice}-{name}.mp3"
        if dest.exists():
            continue
        # Kore clips the final four without a full stop on this short fragment.
        prompt = "Runway one four." if args.voice == "af_kore" and text == "runway one four" else text
        speech, rate = render(prompt)
        voiced = np.flatnonzero(np.abs(speech) > .006)
        if not voiced.size or not np.isfinite(speech).all():
            raise ValueError(text)
        speech = speech[max(0, voiced[0]-550):voiced[-1]+1400]
        speech *= .86 / np.max(np.abs(speech))
        temp = dest.with_suffix(".tmp.mp3")
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(rate),
                        "-i", "pipe:0", "-af", "highpass=f=100,lowpass=f=8000,atempo=1.06",
                        "-b:a", "64k", str(temp)], input=speech.astype("float32").tobytes(), check=True)
        temp.replace(dest)
        print(index, name, round(len(speech)/rate, 2), text, flush=True)


if __name__ == "__main__":
    main()
