# Krampus II: Hellbound

It's the 2026 Funsize holiday game! Help Krampus make his way through the forest by collecting branches, chains, and cowbells, and watch out for goodie two-shoes Santa and his pesky elves.

## How to play

- **Arrow keys** move Krampus left and right.
- **Space bar** (or the up arrow) jumps.
- Collect falling **branches, cowbells, and spiky balls** for points. Glowing ones are worth 5x.
- **Sky elves** fall from above and **ground elves** run in from the sides. If one catches Krampus, it's game over.
- Santa only flies across the background. He can't catch you.

### Power-ups

| Item | Effect |
| --- | --- |
| Bat | Double points |
| Cross | Walk faster |
| Bible | Walk slower |
| Holy Cross | Reverses the arrow keys |
| Pentagram | Untouchable: Santa's elves can't catch Krampus while the red glow and timer last |

### Secrets

- Hit exactly **311** points for an Amber Alert.
- Once your high score reaches 50, you can start from the **Fibonacci number** closest to your high score without going over.

## Running locally

It's a static site with no build step. Because `resources/holiday.js` is an ES module, serve the folder over HTTP instead of opening `index.html` from disk:

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

Open `krampus-ii-hellbound.code-workspace` in VS Code to work on it.

## Project layout

- `index.html`: markup for the game board and the intro, how-to-play, and game-over cards
- `resources/holiday.css`: styles
- `resources/holiday.js`: game loop, spawning, power-ups, and scoring
- `resources/game/images`: sprites exported from the Figma file "FNSZ App ⎸ Holiday Takeover" (✅ Final Assets)
- `resources/game/sounds`: sound effects

Scores are saved in `localStorage` under `fnsz-k2-hs` (high score) and `fnsz-k2-gro` (times caught).

## Credits

Built on the Funsize holiday game engine from *Grandma's Reindeer Run*. MIT licensed; see `LICENSE`.
