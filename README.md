# The Ashen Ledger

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Victorcollin123/best-roguelike-deckbuilder-game-20261212/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Victorcollin123/best-roguelike-deckbuilder-game-20261212/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder for the [make.fun best roguelike deckbuilder game bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600): **60 cards, 27 foes (3 bosses), 30 relics, 10 potions, 16 events, 3 acts × 15 floors, 4 modes**. Every combat frame shows the deck, the hand, the energy counter, each enemy's intent, an incoming-damage forecast against your block, and the map of rooms that ends the run. The title screen carries a five-card showcase, the three-boss gallery and the foe bestiary; the map room key counts every room type and your deck composition; the victory ledger ends with achievement badges.

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and visit http://localhost:8080). No network request is made: every file the game loads lives under `game/`.

- **Map:** click a glowing room — battle, elite, event, rest, shop, treasure, and the boss on floor 15.
- **Combat:** click a card (or press 1–9), click a foe to target it. You have 3 energy and draw 5 cards a turn. **Space** ends the turn.
- **Potions:** Q / W / E. **Deck:** D. **Map:** M. **Help:** P. **Mute:** Shift+M.
- **Modes:** Campaign (3 acts), Daily Seed, Endless, Boss Rush.

## What is in the game

- **60 cards** — attacks, skills and powers across starter/common/uncommon/rare, every one upgradeable (+damage, +block, +draw…), with multi-hit, AoE, poison, burn, vulnerable, weak, strength, dexterity, plated, thorns, intangible, retain and exhaust.
- **27 foes with visible intents** — every enemy telegraphs its next move (attack, multi-hit, block, buff, debuff, heal) in a bubble you plan around; 3 act bosses: the Cinder Warden, the Vault Mother, the Ledger Keeper.
- **A branching map of rooms that ends a run** — 15 floors per act, paths that fork and rejoin, elites for relics, rests to heal or smith, shops (cards/relics/potions/removal), treasure, and 16 gamble events with printed stakes. The mini-map stays on screen mid-fight.
- **30 relics** that all do what they say, **10 potions**, card drafting (1 of 3, or skip), gold economy, seeded runs (daily seed shared by everyone), score, and a scored ending — victory ledger or death margin.
- Synthesized WebAudio sound — no audio files.

## Layout

- `game/index.html` — the page, a canvas and one module script.
- `game/src/` — `config` (cards/foes/relics/potions/events/acts/modes), `rng` (seeded runs), `world` (map generation, combat, rewards, shop, rest, events), `render` (dense frames: HUD, intent bubbles, hand, energy orbs, piles, mini-map, ticker), `audio`, `input`, `shots` (staged screenshot scenes), `main` (loop + dispatch).
- `screenshots/` — four real renders: title, elite combat, the room map, the victory ledger.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## License

MIT — see [LICENSE](LICENSE).
