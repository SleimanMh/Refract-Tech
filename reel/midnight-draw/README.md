# Midnight draw

A New Year giveaway draw page: the names sit around a midnight clock, a star sweeps round and lands on the
1st winner (free website), then on the 2nd winner (70% off). Plain HTML, no build step.

- `index.html` holds the page. The winner is picked with the browser's secure random numbers before the clock
  moves, and saved at once, so reloading cannot give a second chance.
- `entrants.js` (not committed) holds the names: `window.ENTRANTS = ["name", …]`. Without it the page uses samples.
- The sliders button opens the rehearsal (made-up names, nothing saved), the name list and "Clear the result".
- The winner's tune is "Auld Lang Syne" (traditional), synthesised in the page.
- `sound.py` makes the soundtrack for a screen recording of a draw, timed from a per-frame track of the lit sector.
- `party.py` makes the upbeat party music (about 129 BPM) and mixes it with the effects from `sound.py`.
