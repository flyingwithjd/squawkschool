"""Offline AWOS and ATIS assembly. Keep each spoken digit separately audible."""
from functools import lru_cache
import re

import numpy as np

DIGITS = ("zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "niner")
PARTS = re.compile(r"(\b(?:" + "|".join(DIGITS) + r")\b|[.,])", re.I)
DIGIT_GAP = .145


class WeatherReader:
    def __init__(self, synth, role, *, runway_joins=False):
        self.synth = synth
        self.runway_joins = runway_joins
        self.atis = role == "atis"
        self.voice = "am_liam" if self.atis else "am_michael"

    @lru_cache(maxsize=128)
    def part(self, words, final):
        digit = words in DIGITS
        prompt = words.capitalize() + ("." if final else ",")
        speed = 1.04 if self.atis else (1.14 if digit else 1.)
        if words == "altimeter":
            prompt = "Al timeter,"
        # Isolated Liam digits can pick up a leading consonant ("late" for
        # eight). Take the last digit of a known pressure group instead.
        if self.atis and digit:
            prompt = f"Altimeter three zero zero {words}."
        elif words == "at":
            # Neither station pronounces a standalone "at" reliably.
            prompt = "Wind zero zero zero at,"
        elif self.atis and words == "wind":
            prompt = "Wind three two zero at eight."
        x, sr = self.synth.create(prompt, voice=self.voice, speed=speed, lang="en-us")
        span = np.flatnonzero(abs(x) > .004)
        x = x[max(0, span[0]-480):span[-1]+720]
        if self.atis and digit:
            lengths = (.46, .39, .41, .41, .47, .51, .44, .49, .40, .44)
            x = x[-round(sr * lengths[DIGITS.index(words)]):]
        elif words == "at":
            x = x[-round(sr * (.315 if self.atis else .225)):]
        elif self.atis and words == "wind":
            x = x[:round(sr * .32)]
        elif self.atis and self.runway_joins:
            # In the parallel-runway ATIS, isolated Liam fragments can
            # include a trailing "s" at the splice ("runways", "ends").
            # Stop after the last consonant in each fixed recording.
            end = {("landing runway", False): 1.009, ("right", True): .412,
                   ("right and", False): .678}.get((words, final))
            if end:
                x = x[:round(sr * end)]
        # Preserve soft consonants and fade just the joins.
        span = np.flatnonzero(abs(x) > .006)
        x = x[max(0, span[0]-round(sr*.009)):span[-1]+round(sr*.012)].copy()
        if len(x) < sr * .08 or not np.isfinite(x).all():
            raise ValueError((self.voice, words))
        fade = np.linspace(0, 1, round(.006 * sr))
        x[:len(fade)] *= fade
        x[-len(fade):] *= fade[::-1]
        x *= min(.105 / np.sqrt(np.mean(x*x)), .87 / np.max(abs(x)))
        return x, sr

    def render(self, text):
        pieces = [w.strip() for w in PARTS.split(text.lower()) if w.strip()]
        result = []
        for i, word in enumerate(pieces):
            if word in (".", ","):
                continue
            following = pieces[i+1] if i+1 < len(pieces) else "."
            x, sr = self.part(word, following == "." and word not in DIGITS)
            if following == ".":
                gap = .25 if self.atis else .32
            elif following == ",":
                gap = .2
            elif word in DIGITS and following in DIGITS:
                gap = DIGIT_GAP
            else:
                gap = .065
            result.extend([x, np.zeros(round(gap*sr), dtype=np.float32)])
        return np.concatenate(result), sr
