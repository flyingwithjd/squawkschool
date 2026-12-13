# Radio voice pack

Each flight draws distinct voices for Tower, Ground, Approach and Departure from the 14 presets in [controller-voices.js](../js/controller-voices.js). The roster excludes the selected student preset. Replays, restarts and resumed flights keep their assignments. See [voice credits](credits.txt) for source and attribution details.

All controllers share the phrase inventory in tools/radio-marius.mjs. Marius uses the original recording IDs. Every other clip uses the prefix `c1-<preset>-` and the same phrase ID. Change the prefix in the renderer and the client if the recording recipe changes. The browser fetches only the parts of the current call. Unavailable lines fall back to device speech.

ATIS and AWOS share a separate automated voice. The `wx-*` fragments in [weather-voice.js](../data/weather-voice.js) cover station names, weather terms and digits. Each time you tune in, the trainer assembles the report using the flight's weather and runway plan. Keep the text and spoken report in sync when adding a new station and run `node tests/radio-weather.mjs` with the development server on port 8765.

To regenerate, use FFmpeg and Python with pocket-tts==4.0.1 or kokoro-onnx in the corresponding environment. Set KOKORO_DIR to the folder holding model.onnx and voices.bin.

```sh
python3 tools/render-radio-weather.py "$KOKORO_DIR"
node tools/radio-marius.mjs > /tmp/marius-jobs.json
python3 tools/render-radio-marius.py /tmp/marius-jobs.json
for voice in bill_boerst george jane mary michael; do
  python3 tools/render-radio-controllers.py /tmp/marius-jobs.json "$voice"
done
for voice in af_kore af_river am_echo am_eric am_fenrir am_liam am_puck am_onyx; do
  python3 tools/render-radio-controllers.py /tmp/marius-jobs.json "$voice" --kokoro "$KOKORO_DIR"
done
node tests/radio-marius.mjs
node tests/radio-controllers.mjs
```

Pilot voices, other traffic and backup recordings were generated locally with [Kokoro-82M v1.0](https://huggingface.co/hexgrad/Kokoro-82M) using kokoro-onnx. Students can choose Heart (af_heart), Eric (am_eric), Bella (af_bella) or Onyx (am_onyx) for their examples and accepted Type and Build transmissions. No audio from students or instructional videos is included. The trainer streams only the pieces it needs. The model weights are not shipped.

Each listening round draws a controller for the ATC calls. The 43 listening questions and the standby cue also have fixed recordings for narration, traffic and fallback. The other files are reusable phrases, keyed by speaker and spoken words. Edit the inventory in tools/radio-phrases.mjs. With Node, Python, kokoro-onnx, numpy, FFmpeg and a local model directory containing model.onnx and voices.bin, run from the repository root

```sh
node tools/radio-phrases.mjs > /tmp/voice-jobs.json
python3 tools/render-radio-phrases.py /tmp/voice-jobs.json "$KOKORO_DIR"
node tests/radio-situations.mjs
```

Review rendered changes by ear. If changing a pronunciation, change the file key too so the previous audio is not served from cache.
