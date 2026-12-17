# Jingle Blitz

Santa defends a snowy village in five waves. Run along the snow, double jump through ledges, dash through toys and hold fire for automatic aim. A mouse shot gives precise control. Chain quick defeats for points and choose a gift after each wave before the Frost King.

## Architecture

Open __solutions/index.html directly. css/game.css fits a 960 by 540 arena to the window. Classic scripts share window.Blitz. audio.js owns the synthesizer, game.js owns simulation and controls, and art.js draws the scene and drives the frame loop.

## Verification

Check each script with Node and inspect local references and forbidden network APIs. Launch the file in Chrome. Inspect the title and arena at different sizes. Test movement, firing, pause, audio, gifts, defeat, victory and replay. Check the browser error log and storage restrictions.
