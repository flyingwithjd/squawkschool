# Radio voice pack

## Squawk Radio

The separate [Squawk Radio](../../radio-live/) simulator assigns one Tower voice and one Ground voice per flight at each towered airport. Tower uses Nick or Jamie (the James preset), Ground uses Onyx or Kore, and Departure keeps its own voice. Each visitor has a stable pilot voice. The seed keeps the crew consistent through retunes. The rotation favors Nick (71% of shifts) and Onyx (67%). These weights are training preferences.

[The live inventory](../../tools/radio-wind-calls.mjs) covers runway and wind variants, short and full traffic calls, controller addresses and taxi routes. A controller’s spoken address and instruction use the same voice. Tower’s frequency releases and short acknowledgments to traffic and to the default Skyhawk use one uninterrupted recording of the exact full or abbreviated address and message. Timing and replay use the same take. The address book for other student-selected registrations is shared with the guided trainer. The client loads the recordings it hears on demand. Timing data keep other frequencies running silently and allow a receiver to join an exchange already in progress.

To update this inventory, export the jobs, review the scripts, and render the changed IDs into an isolated working directory using the existing speaker kit. For a job marked `cue`, record the indicated guide and cut inside the following silence. Check the final take for leading fragments, missing words, correct numbers and runway sides. The stored seed identifies the preferred reading. A repeated ID can supply multiple keys.

```sh
node tools/radio-wind-calls.mjs > "$WORK/jobs.json"
node tests/radio-live-voice-map.mjs --scripts
```

After rendering, package in a scratch directory. Set `WORK` to an absolute path. Run from the repository root, with the same FFmpeg and Python dependencies as the other banks.

```sh
root="$PWD"
mkdir -p "$WORK/pack/radio/data" "$WORK/pack/radio/audio/takes"
(cd "$WORK/pack" && python3 "$root/tools/package-radio-recordings.py" "$WORK/jobs.json" "$WORK/takes")
python3 tools/pack-live-opus.py "$WORK/pack" "$WORK/compact"
node tools/radio-wind-calls.mjs --install "$WORK/compact"
node tests/radio-live-voice-map.mjs
node tests/radio-live-airtime.mjs
node tests/radio-live-contacts.mjs
node tests/radio-live-weather.mjs
node tests/radio-live-taxi-in.mjs
```

The live receiver uses 16 kHz mono Opus in an Ogg container for its own calls. Files beginning with `op` carry a 16-character content hash. Keep the staged MP3 masters for re-encoding. The shared address book and guided recordings still use MP3. To update the original live bank separately, use `node tools/radio-live-calls.mjs` for its job list and `node tools/radio-live-calls.mjs --install "$WORK/compact"` after the same packaging steps. Give each bank its own staging directory. The installers validate the script keys, hashes and sample counts. After installing both banks, run `node tools/stamp-version.mjs --radio` and repeat the checks above.

Browsers try native decoding first. Older browsers can use the local [opus-decoder](https://github.com/eshaz/wasm-audio-decoders) fallback. The vendored file comes from `opus-decoder@0.7.12` on npm (tarball SHA-256 `da533b53ee80a0c98c58f2ea9e37221c21025145f0b0037def38ae1a31c3d5dc`). The browser bundle has its final source map comment removed and the `.mjs` extension. Keep the file byte-for-byte when copying it. See [license notices](../../LICENSES/Opus-Decoder.txt). Exercise native and fallback playback with `tests/radio-live-opus-browser.mjs` and timing with `tests/radio-live-airtime-browser.mjs`.

## Compact recordings

Use `audioFile(id)` from `radio/js/voice-pack.js` for every runtime file lookup. Classic lesson recordings and reusable phrase fragments keep their original IDs across encodings. Their IDs refer to the source recordings. The corresponding compressed files have the same stem and an `.ogg` extension. The few MP3s used through direct audio URLs, interference cues and the three demonstration calls are listed in the resolver. The original `op` files still use their own content hashes.

The compact pack uses mono Opus voice encoding with 40 ms packets. Longer transmissions use 12 kbps at an 8 kHz sample rate. Short clips get at least 16 kbps at 16 kHz. Preserve the original boundaries so readbacks and runway actions stay synchronized. Work from the original master when revising audio. Keep the old master outside the published tree after validation.

## Guided trainer transmissions

The local trainer uses a stable synthetic cast. Tower uses Jamie (James preset) at Liberty Municipal, Jeffrey at Squawk Regional and Nick at Squawk International. Ground uses Kore from Kokoro at every field, including for custom registrations and phrase fallback. Approach and Departure use Kyutai TTS with donated voice presets 3973 and Greggy. See [voice credits](credits.txt). Check the separate permissions for legacy speakers before commercial distribution.

Traffic uses twelve voices across nine aircraft types. [traffic-voices.js](../js/traffic-voices.js) identifies each caller and lists the permitted voices by aircraft type. A saved flight seed chooses between Roscoe and Allen for the Vision Jet, Hannah and Jeremy Q for the Skyhawk, and Jessica and Lara for the Mooney. Other types have one dedicated voice each. A second Skyhawk gets the opposite choice, and background traffic excludes scripted types for the entire flight. Listening drills use their own seed and keep it on retries.

Register new speakers in that file before regenerating recordings. `tools/radio-recordings.mjs` checks for unassigned calls and shared voices, then renders a job for each eligible voice. Package all traffic roles together, including the smaller `-v2` indexes for alternate takes. The browser requests only the selected take.

Traffic uses exact recordings. If a pilot’s first recording is unavailable, the trainer can reserve an unused device voice for that pilot for the entire flight. If no distinct voice is available or a later recording for an established pilot is missing, the trainer reports unavailable audio.

The browser fetches one small index per active role, then requests the matching recording. An exact transmission wins. With a different student ID the trainer can join an address to a whole instruction in the same voice. Student examples can have the callsign in the middle or at the end. Weather uses four AWOS or five ATIS sections because the observation changes on each flight. Only complete matches play. Other roles can fall back to original recordings or device speech if a take is missing. The microphone and recognition model are independent of this library.

Generate the script inventory from the current missions, encounters, drills, previews and weather. Render on a workstation with FFmpeg, NumPy and the matching local model. Use Pocket TTS 4.0.1 with the non-cloning checkpoint in one environment and kokoro-onnx with model.onnx and voices.bin in another.

```sh
mkdir -p "$WORK/takes"
node tools/radio-recordings.mjs > "$WORK/jobs.json"
"$POCKET_PY" tools/render-radio-recordings.py "$WORK/jobs.json" "$WORK/takes" --voice marius
for voice in pilot af_bella af_kore af_jessica af_aoede am_eric am_onyx atis awos; do
  "$KOKORO_PY" tools/render-radio-recordings.py "$WORK/jobs.json" "$WORK/takes" --voice "$voice" --kokoro "$KOKORO_DIR"
done
```

Use the separate offline Kyutai MLX rendering kit for Approach, Departure and the ten donated traffic voices listed in the credits. Place its MP3s in the same scratch directory by job ID. The packager refuses to publish an incomplete index. It reduces long pauses, adjusts outlier speaking rates and peaks, hashes the final MP3 bytes and writes the per-role indexes plus the module in radio/data. Keep the job file, model revisions and raw renders outside the site. Rerenders reuse existing scratch files. Use a fresh directory if changing a model or recipe.

```sh
python3 tools/verify-radio-recordings.py "$WORK/jobs.json" "$WORK/takes"
python3 tools/package-radio-recordings.py "$WORK/jobs.json" "$WORK/takes"
node tests/radio-recordings.mjs
node tests/radio-recording-fallback.mjs
node tests/radio-natural.mjs
node tests/radio-playback.mjs
```

## Airport Tower voices

Generate airport-specific scripts with `node tools/radio-towers.mjs > "$WORK/towers.json"`. Use the same offline Kyutai TTS 1.6B 8-bit MLX kit with the matching Unmute presets. Render each full call, its instruction without the address and the callsign inventory specified by the script. Use isolated words with guard phrases for single digits and phonetics, removing the guards before encoding. Review numbers, callsigns and instructions after trimming. Keep the final MP3s named by job ID in `$WORK/tower-takes`.

For Tower, Approach and Departure, audition the complete call before making the instruction for custom tails. Cut the instruction from that take where the speaker finishes the aircraft ID. Check the first consonant and leave roughly a tenth of a second before the first word. Listen again with a different ID. A cut that carries over the last syllable of “Papa” or drops the start of “extend” can pass a signal test. Record another complete call if there is no clean separation.

After packaging the general library above, merge the three airport banks and run the tests again.

```sh
python3 tools/package-radio-recordings.py "$WORK/towers.json" "$WORK/tower-takes" --merge
node tools/build-radio-drill-audio.mjs
node tests/radio-recordings.mjs
node tests/radio-recording-fallback.mjs
node tests/radio-natural.mjs
```

### Interrupted calls

An interrupted call uses the same complete instruction as the clear repeat. The trainer joins the current callsign to the instruction and masks only the missing words before changing playback speed. The transcript and device speech both use the masked wording.

After replacing an affected Ground or Tower take, align its gap in [reception.js](../js/reception.js). The start and end are seconds before the final sample whose absolute amplitude reaches 0.04. This keeps MP3 padding and the length of the student's callsign from moving the gap. Listen to the first call and the clear repeat at both normal and slow speed. Run `node tests/radio-interference.mjs` with the local server and `node tools/build-radio-drill-audio.mjs --check` to verify the listening drill clips.

Each flight, airport preview and Tower drill uses the assigned station. A custom ID uses the same station for its address and instruction. If a file is unavailable, the trainer can fall back to a complete legacy transmission.

## Adding situations

For a small batch, filter the job list to keys missing from each current voice index. Include complete calls, custom-tail instructions, shorter pilot replies and any new partial repeats. Keep the previously approved MP3s in place. The `--extend` option rejects duplicate keys and adds new ones to the existing indexes. Reserve `--merge` for complete replacement banks.

```sh
python3 tools/verify-radio-recordings.py "$WORK/additions.json" "$WORK/takes"
python3 tools/package-radio-recordings.py "$WORK/additions.json" "$WORK/takes" --extend
node tests/radio-recordings.mjs
node tests/radio-recording-fallback.mjs
node tests/radio-clarification-audio.mjs --situations
```

The last test uses Chrome with the local preview running. Set `RADIO_URL` to its `/radio/` page. This checks whether the trainer can recognize and grade its pilot examples. Also listen to the controller and traffic calls and try a real microphone.

## Original phrase pack and weather

The fallback roster reserves Marius for Tower. Other controllers use distinct backup presets from [controller-voices.js](../js/controller-voices.js). Replays, restarts and resumed flights keep their compatible assignments.

All controllers share the phrase inventory in tools/radio-marius.mjs. Marius uses the original recording IDs. Every other clip uses the prefix `c1-<preset>-` and the same phrase ID. Change the prefix in the renderer and the client if the recording recipe changes. The browser fetches only the parts of the current call. Unavailable lines fall back to device speech.

AWOS uses Michael (`am_michael`) at a slower cadence. ATIS uses Liam (`am_liam`) with shorter pauses between observations. The [weather inventory](../data/weather-voice.js) maps exact spoken groups to local, versioned MP3 files. The five training stations reuse complete observations at natural phrase boundaries. Number fragments remain available for alternate exercise settings. The browser fetches only the groups it needs and assembles them before opening the receiver.

`tools/radio_weather.py` renders digits separately and inserts 145 ms of silence between consecutive digits. When the recipe changes, regenerate the `awos` and `atis` roles in the full pack, then run `tools/render-radio-weather.py` to rebuild the `wx4` backup inventory.

AWOS reports a 12,000 ft ceilometer limit per the [FAA AIM, Weather Observing Programs](https://www.faa.gov/air_traffic/publications/aim_html/chap7_section_1.html). ATIS includes the approach, runway use, hold short reminder and information letter per [FAA JO 7110.65, section 2-9](https://www.faa.gov/air_traffic/publications/atpubs/atc_html/chap2_section_9.html). The broadcasts are fictional practice examples. No real station audio or personal voice recordings were sampled.

The International LAHSO exercise announces land and hold short operations in its ATIS as described in [FAA JO 7110.118B](https://www.faa.gov/documentLibrary/media/Order/2020-07-30_JO_7110.118B_-_Land_and_Hold_Short_Operations_%28LAHSO%29_FINAL.pdf). The display uses the abbreviation and the recording speaks the full term.

After adding a station, update the weather inventory and run `node tests/radio-weather.mjs` with the development server on port 8765. Set `WEBKIT=1` for WebKit. The test checks that the displayed observation matches its spoken groups and that the broadcasts play without device speech.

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

Student voices and backup traffic phrases were generated locally with [Kokoro-82M v1.0](https://huggingface.co/hexgrad/Kokoro-82M) using kokoro-onnx. Students can choose Heart (af_heart), Eric (am_eric), Bella (af_bella) or Onyx (am_onyx) for their examples and accepted typed transmissions. No audio from students or instructional videos is included. The trainer streams only the pieces it needs. The model weights are not shipped.

Tower calls in listening drills use the matching airport. Standalone phrases can still use Marius. The 49 listening questions and the standby cue also have fixed recordings for narration, traffic and fallback. The other files are reusable phrases, keyed by speaker and spoken words. Edit the inventory in tools/radio-phrases.mjs. With Node, Python, kokoro-onnx, numpy, FFmpeg and a local model directory containing model.onnx and voices.bin, run from the repository root

```sh
node tools/radio-phrases.mjs > /tmp/voice-jobs.json
python3 tools/render-radio-phrases.py /tmp/voice-jobs.json "$KOKORO_DIR"
node tests/radio-situations.mjs
```

Review rendered changes by ear. If changing a pronunciation, change the file key too so the previous audio is not served from cache.

With the local trainer running on port 8765, use `node tests/radio-clarification-audio.mjs --flights` to play generated pilot examples through the shipped speech recognizer and check the resulting transcripts against the flight grader. This catches issues such as a runway number blending into a taxiway name. Real microphone performance still needs separate testing.
