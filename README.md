[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Anonymus22/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Anonymus22/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

# Sunglow Hollow — a four-season garden game

Tend a garden through 14 days and four seasons. Plant seeds, keep the soil
wet, and harvest each crop in the season it loves to earn **double coins**.
Reach **120 coins** by the end of Day 14 to win the Harvest Festival.

## How to play

- **Pick a tool:** keys `1-4` select a seed, `5` or `W` picks the watering can.
  Click a seed row or the can in the tool belt to do the same with the mouse.
- **Plant:** click an empty bed with a seed selected.
- **Water:** click a bed with the watering can. Crops grow only on days the
  soil stays wet — water every day, and watch the moisture bar under each bed.
- **Harvest:** click a `READY!` plant. Crops pay double in their favourite
  season: Dawnpea loves Spring, Glowgourd loves Summer, Starplum loves
  Autumn, Mistroot loves Winter.
- **End the day:** `Space`, `N`, or the orange END DAY button. Rain falls on
  Days 4 and 9 and wets the soil for free.
- **Buy seeds:** click a row's `BUY` chip (seeds cost coins).
- **Restart instantly:** `R`. **Mute:** `M`.

## The crops

| Crop | Days to grow | Seed | Sells | Favourite season |
| --- | --- | --- | --- | --- |
| Dawnpea | 2 | 3 | 7 (14) | Spring |
| Glowgourd | 4 | 6 | 16 (32) | Summer |
| Starplum | 5 | 10 | 30 (60) | Autumn |
| Mistroot | 3 | 5 | 12 (24) | Winter |

Star grades at the end of the season: 120 coins ★, 160 ★★, 210 ★★★.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Static files only — no build step, no network request at run time. All art is
drawn on canvas and all sound is synthesized live with WebAudio.

## Layout

- `game/index.html` — page shell, loads the scripts in order
- `game/src/config.js` — all tuning: crops, seasons, prices, targets
- `game/src/crops.js` — crop definitions and growth stages
- `game/src/world.js` — garden state: beds, moisture, days, inventory, coins
- `game/src/render.js` — all canvas drawing: beds, plants, watering can, HUD, inventory, season calendar
- `game/src/input.js` — mouse + keyboard, tool selection
- `game/src/audio.js` — WebAudio synth sounds per verb + mute
- `game/src/shots.js` — deterministic staged scenes behind `?shot=`
- `game/src/main.js` — game loop, day flow, win/lose, restart

Screenshots are real renders of the game in a browser (`?shot=cover`,
`?shot=planting`, `?shot=harvest`, `?shot=finale`).

## License

MIT — see [LICENSE](LICENSE).
