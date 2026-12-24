# Ear Bastard

Jazz ear training that teaches before it tests. The ear-only sibling of Jazz Bastard, made for a phone.

## How it teaches

21 lessons in order, from "which note is home?" to tritone subs and diminished passing chords. Each has two or three steps:

1. **Meet it**: what the new sound is and what to listen for. Hear it, take it apart, and hear it next to the sound it's easiest to confuse it with.
2. **Practise it**: one sound at a time. A miss explains itself and plays your answer against the right one, then comes back a couple of questions later. Hints are always there, but hinted answers don't fill the bar.
3. **Use it** (chord lessons): four bars with piano, double bass and drums. The first chord is given until you've had a perfect round. Three perfect rounds finish the lesson.

Learned sounds come back for **review** after 1, 2, 4, 8, 16 and 30 days. Know something already? Open the lesson and take the test.

| Unit | Lessons |
|---|---|
| Find home | scale steps against the key |
| Chord colours | maj7, m7, 7, ø7, °7 |
| First changes | I, V, ii, vi, iii |
| Colour the key | IV, VI7, II7, and the ii–V to IV |
| Deep changes | minor ii–V–i, backdoor, tritone sub, diminished |

All 12 keys. Works offline after the first visit. Progress is stored in the browser on that device.

## Files

No build step. Serve the folder (`python3 -m http.server`) and open it.

- `music.js`: chords, spelling, voicings, progressions, rhythm section
- `course.js`: lessons, explanations, question choice, review timing
- `app.js`: sound, screens, progress
- `tests/music.test.js`: checks every progression in every key (`node tests/music.test.js`)

When publishing a change, bump the version in `sw.js` and the `?v=` numbers in `index.html`.

Sound credits are in `audio/CREDITS.txt`.
