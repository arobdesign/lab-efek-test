# Rudywizz Motion inside Talk to cartoon

Source: https://github.com/Rudywizz/rudywizz-motion (MIT, see LICENSE and THIRD_PARTY_NOTICES.md), version 2.3.0.
Copied: engine (compositor, camera, runtime, maps data, fonts) and 36 styles (kinetic typography, 3D, social, maps and history).
Not copied: the character/story styles and the command line tool.

Changes for Sawalef:
- engine/rm.js: Arabic text is animated word by word, right to left.
- host.js, talk.js: new files that run the styles inside the browser.
- engine/fonts: Arabic faces added (Cairo and Amiri, SIL OFL 1.1).
- styles highlight-quote, history-title, pixel-quest, captions, lyric-video: word order right to left for Arabic.
- styles receipt: the TOTAL row is Arabic for Arabic text.
- styles chat-story: interface words in Arabic when p.arabic is set.
