"""Refit the small Summit opening classifier in radio/asr/p1/station.mjs.

Use local synthetic speech only. Run with one or more pairs of manifest and
posterior files. The manifest is a JSON array of {path, summit: bool}.
Use each file's unique basename as a key in the npz. Values are natural
log P7 word posteriors [timing, first 25 frames, 1280 words] from listen()
before beam search, e.g. log(max(1e-36, p)).astype('f2'). Keep the same
16000 Hz preprocessing and timings as worker.mjs. Do not add the simulator's
airport, the lesson, or an expected answer as an input feature.

The original fit uses shifted, speed- and noise-augmented synthesized calls
and simulator pilot takes. Include bare Ground/Tower, greetings, hesitations,
similar place names, explicit "seven", and unrelated named stations. Keep
voices for testing separate. Only the 256 selected weights ship. Replace
the weights object with stdout and bump the worker import and setup version
after running the speech and student check-in tests.
"""
import argparse
import json
from pathlib import Path

import numpy as np
from scipy.optimize import minimize
from scipy.special import expit


def observations(manifest, posteriors):
    labels = {Path(r["path"]).name: r["summit"] for r in json.loads(Path(manifest).read_text())}
    with np.load(posteriors, allow_pickle=False) as files:
        for key in files.files:
            for frames in files[key]:
                if frames.ndim != 2 or frames.shape[1] != 1280:
                    raise ValueError("Expected P7 word probabilities")
                anchors = np.flatnonzero(frames[:20, [79, 208]].max(axis=1) > np.log(.2))
                if not anchors.size or anchors[0] < 2:
                    continue
                t = anchors[0]
                x = np.maximum(-60, frames[:t].astype("d"))
                yield np.concatenate((x.max(0), x.mean(0), x[-(t // 2):].mean(0))), labels[key]


def fit(x, y):
    mean, scale = x.mean(0), x.std(0).clip(min=1)
    z = (x - mean) / scale
    # Upweight false positives. A missing name is preferable to inventing one.
    cost = np.where(y, 1., 1.5)
    penalty = 20.

    def objective(w):
        logit = z @ w[:-1] + w[-1]
        grad = (expit(logit) - y) * cost
        loss = cost @ np.logaddexp(0, logit * (1 - 2 * y)) + .5 * penalty * (w[:-1] @ w[:-1])
        return loss, np.r_[z.T @ grad + penalty * w[:-1], grad.sum()]

    result = minimize(objective, np.zeros(z.shape[1] + 1), jac=True, method="L-BFGS-B",
                      options={"maxiter": 350})
    if not result.success:
        raise RuntimeError(result.message)
    w = result.x[:-1] / scale
    return w, result.x[-1] - w @ mean, result.x[:-1]


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data", nargs=2, action="append", required=True, metavar=("JSON", "NPZ"))
    args = parser.parse_args()
    rows = [row for paths in args.data for row in observations(*paths)]
    x = np.stack([features for features, _ in rows])
    y = np.array([int(label) for _, label in rows])
    if set(y) != {0, 1}:
        raise ValueError("Both Summit and non-Summit examples are required")
    _, _, all_weights = fit(x, y)
    indices = np.sort(np.argsort(-abs(all_weights))[:256])
    weights, bias, _ = fit(x[:, indices], y)
    print(json.dumps(dict(indices=indices.tolist(), weights=weights.round(8).tolist(),
                          bias=round(float(bias), 7)), separators=(",", ":")))
