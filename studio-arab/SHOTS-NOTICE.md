# Motion shots in Sawalef Studio

`shots.js` contains motion-graphics shots adapted from **video-shotcraft**
(https://github.com/Vincentwei1021/video-shotcraft), Copyright (c) Vincentwei1021,
licensed under the Apache License, Version 2.0 (see `SHOTS-LICENSE`).

Changes made for Sawalef Studio:
- The shots are rendered by Sawalef's own small frame runner instead of Remotion
  (no Remotion code is included).
- The video-shotcraft brand, logo and sample copy are removed. The texts shown in each
  shot are replaced with words from the user's own video (key words, the spoken line,
  the user's brand), in Arabic or English.
- Module code is wrapped so its texts can be rebuilt for every moment of a video.

The original shot designs and their per-card source attributions are documented in the
video-shotcraft repository (`references/shots/ATTRIBUTION.md`).
