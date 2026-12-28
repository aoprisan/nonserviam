# Nonserviam: design documents

These describe the full game and how to build it. Where a file says "shipped", it is in the code now. Everything else is still to be built.

## Read in this order

1. This page.
2. [DESIGN.md](DESIGN.md): the whole game, its rules and numbers.
3. [levels/](levels/): one file per level.
4. [TECH.md](TECH.md): what has to change in the code first.
5. [PHASES.md](PHASES.md): what to build, in what order.

| Level | File | State |
| --- | --- | --- |
| 1 | [The Cathedral](levels/01-cathedral.md) | shipped, small changes |
| 2 | [The Undercroft](levels/02-undercroft.md) | shipped, one fix |
| 3 | [The Empty Chair](levels/03-empty-chair.md) | shipped, new end |
| 4 | [The Unanswered](levels/04-unanswered.md) | new |
| 5 | [The Furnace](levels/05-furnace.md) | new |
| 6 | [The Village](levels/06-village.md) | new |
| 7 | [Morning](levels/07-morning.md) | new |

## The game on one page

You play one of three damned: a fallen angel, a vampire countess, a heretic bishop. In one night you break a cathedral, open what lies under it, and climb into heaven. It is empty. Then you walk home.

- **Up:** church, tomb, heaven. **Down:** the archive of unopened prayers, the furnace that burns them, the village that wrote them, and the church again, in daylight.
- **Fight:** strike to gain malice, spend it on two rites, dash through danger. Every blow is drawn on the floor first.
- **Grow:** a sin with each level, a gift at each altar, two vows, and a mortal sin if you take the same one three times.
- **Each level has one rule:** altars, the dead that rise, holding ground, carrying fire, a floor that keeps time, noise, daylight.
- **Seven bosses:** a seraph, a saint, yourself, a clerk, a stoker, three neighbours, a bell.
- **Endings:** five for each character. Small choices come back at the end.
- **Runs:** on a phone or a laptop, offline, with one save per character that the game keeps and one that the player makes.

## For a building session

1. Read `CLAUDE.md` in the root, then the phase and its level file.
2. Take one task from PHASES.md. Do not start the next one in the same session.
3. Code blocks marked `// data` are meant to be copied. Coordinates in them have been checked for overlap and reach. If you change one, run `test/data.py` (from phase 1).
4. All numbers for unbuilt things are starting values. Change them freely in phase 7, in the tables and here.
5. If the code and these files disagree about something shipped, the code is right. Correct the file in the same change.
6. `PACKS` is only appended to. Every new save field needs a default.
7. A task is done when its criteria pass, `just check` and `just test` pass, and the level file says what was really built.
