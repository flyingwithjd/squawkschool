CREATE TABLE IF NOT EXISTS course_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  course TEXT NOT NULL CHECK (course IN ('easy','medium','hard','impossible')),
  approach INTEGER NOT NULL CHECK (approach BETWEEN 1 AND 1000),
  landing INTEGER NOT NULL CHECK (landing BETWEEN 1 AND 1000),
  pilot TEXT NOT NULL CHECK (length(pilot) BETWEEN 1 AND 24),
  pilot_key BLOB NOT NULL CHECK (length(pilot_key)=32),
  fingerprint BLOB NOT NULL CHECK (length(fingerprint)=32),
  replay BLOB NOT NULL CHECK (length(replay) BETWEEN 16 AND 131072),
  UNIQUE(course, pilot_key),
  UNIQUE(course, fingerprint)
) STRICT;

-- Previous rudder standings are retained for old replay links and rollback.
CREATE TABLE IF NOT EXISTS pedal_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  course TEXT NOT NULL CHECK (course IN ('easy','medium','hard','impossible')),
  approach INTEGER NOT NULL CHECK (approach BETWEEN 1 AND 1000),
  landing INTEGER NOT NULL CHECK (landing BETWEEN 1 AND 1000),
  pilot TEXT NOT NULL CHECK (length(pilot) BETWEEN 1 AND 24),
  pilot_key BLOB NOT NULL CHECK (length(pilot_key)=32),
  fingerprint BLOB NOT NULL CHECK (length(fingerprint)=32),
  replay BLOB NOT NULL CHECK (length(replay) BETWEEN 16 AND 131072),
  UNIQUE(course, pilot_key),
  UNIQUE(course, fingerprint)
) STRICT;

-- Active standings. A new recordGeneration in flight.js starts every
-- course empty. IDs remain unique across generations for replay links.
CREATE TABLE IF NOT EXISTS landing_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  generation INTEGER NOT NULL CHECK (generation>0),
  course TEXT NOT NULL CHECK (course IN ('easy','medium','hard','impossible')),
  approach INTEGER NOT NULL CHECK (approach BETWEEN 1 AND 1000),
  landing INTEGER NOT NULL CHECK (landing BETWEEN 1 AND 1000),
  pilot TEXT NOT NULL CHECK (length(pilot) BETWEEN 1 AND 24),
  pilot_key BLOB NOT NULL CHECK (length(pilot_key)=32),
  fingerprint BLOB NOT NULL CHECK (length(fingerprint)=32),
  replay BLOB NOT NULL CHECK (length(replay) BETWEEN 16 AND 131072),
  UNIQUE(generation, course, pilot_key),
  UNIQUE(generation, course, fingerprint)
) STRICT;
