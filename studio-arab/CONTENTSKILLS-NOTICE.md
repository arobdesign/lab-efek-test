# ContentSkills notice

The "looks, words, screens and transitions" part of the video effects editor (fxskills.js, inlined in studio.html) is adapted from
ContentSkills by Blotato: https://github.com/blotato/contentskills (commit 2f5c592), MIT licence, see CONTENTSKILLS-LICENSE.

What changed: the Python / OpenCV picture effects were rewritten as WebGL2 shaders; the shader transitions were ported to
GLSL ES 3.00 and run from the frame where the transition starts to the live frame; the words and screens are redrawn on
canvas, with Arabic support. No footage, fonts, pictures or sounds from ContentSkills are included.

The transitions used here are the ones ContentSkills marks as original work. The three it adapted from gl-transitions are not included.
The integer hash uses the "lowbias32" constants published by Chris Wellons into the public domain.
The inferno heat palette comes from matplotlib (CC0).
