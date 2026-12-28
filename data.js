// The numbers and words of the game: who fights, where, and what is said. No game logic here.
// Loaded before the acts, so that an act's own file can add its entries.
const CL = [
  { id: 'fallen', tab: 'The Fallen', name: 'Azkarel', d: 'He was thrown out of heaven for one question. He has come back with a burning sword and has stopped asking.', s: 'Heavy blade, high life. Hellfire around him, a wave of flame ahead.', rim: '#ff4a18', c: '#ff5a1c', hp: 150, spd: 5, dmg: 24, rate: .56, reach: 3.1, arc: 1.25, icons: ['sword', 'nova', 'wave'], n: ['Hellfire', 'Wing of ash'], cost: [35, 25], cd: [6, 4], end: 'He sits in the bishop’s chair and waits for his Father to answer. The candles do not light again.' },
  { id: 'strigoi', tab: 'The Strigoi', name: 'Lady Ruxandra', d: 'Her family paid for this cathedral, then was buried under it without a prayer. She is hungry, and she knows the way in.', s: 'Fast claws that heal her. Hunting bats, and a tide that drains a whole room.', rim: '#ff2038', c: '#ff2038', hp: 110, spd: 6, dmg: 14, rate: .33, reach: 2.5, arc: 1.1, leech: .08, icons: ['claw', 'bats', 'drop'], n: ['Bats', 'Blood tide'], cost: [25, 40], cd: [4, 8], end: 'By morning the village comes to Mass as always. She meets each of them at the door, by name.' },
  { id: 'apostate', tab: 'The Apostate', name: 'Bishop Osric', d: 'He said Mass at this altar for thirty years and heard nothing. Then he tried another prayer, and something answered.', s: 'Strikes from afar. Raises the dead to fight for him, and says the black mass.', rim: '#46ff86', c: '#6dff98', hp: 100, spd: 4.8, dmg: 19, rate: .5, reach: 13, ranged: true, icons: ['skull', 'hand', 'mass'], n: ['Raise the dead', 'Black mass'], cost: [35, 30], cd: [7, 6], end: 'He climbs the pulpit one more time. The pews are full, and nobody in them is breathing.' }];
const FOE = {
  zealot: { hp: 64, dmg: 14, spd: 3.3, reach: 1.7, wind: .62, xp: 12, r: .45, rim: '#ffb050' }, templar: { hp: 190, dmg: 26, spd: 2.7, reach: 2.2, wind: .85, xp: 26, r: .55, sc: 1.12, rim: '#ffe0a0', armor: .55 },
  priest: { hp: 78, dmg: 17, spd: 2.5, reach: 10, wind: .9, xp: 18, r: .45, rim: '#ffd070', ranged: true }, angel: { hp: 135, dmg: 22, spd: 4.4, reach: 5.5, wind: .75, xp: 28, r: .5, sc: 1.1, rim: '#ffe7b0', fly: true, dive: true },
  thrall: { hp: 60, dmg: 11, spd: 4.4, reach: 1.7, wind: .4, xp: 0, r: .4, rim: '#46ff86' }, seraph: { hp: 4000, dmg: 33, spd: 3.5, reach: 4, wind: .9, xp: 0, r: 1.1, sc: 2.1, rim: '#ffd98a', fly: true, boss: true, lift: .3 },
  captain: { model: 'templar', tint: { cloth: '#26382c', metal: '#8a9a8c', mail: '#7a8a7c' }, hp: 180, dmg: 22, spd: 4.2, reach: 2.2, wind: .5, xp: 0, r: .5, sc: 1.1, rim: '#46ff86' }, // a thrall in armour, by a vow
  // the undercroft. model: whose body; gear, halo, tint: what is changed on it
  buried: { home: 2, model: 'thrall', tint: { skin: '#7f9488', cloth: '#a8a898' }, hp: 135, dmg: 25, spd: 4.1, reach: 1.7, wind: .5, xp: 13, r: .42, rim: '#8fe0c0', grave: true, rises: true }, // lies under the floor until woken; gets up once unless a rite kills it
  cantor: { home: 2, model: 'priest', gear: 'cantor', tint: { cloth: '#4a5a54', gold: '#7c9088' }, hp: 210, dmg: 28, spd: 2.7, reach: 10, wind: .85, xp: 30, r: .45, rim: '#7fffd0', ranged: true, song: 3 }, // heals the others and wakes the fallen
  warden: { home: 2, model: 'templar', gear: 'warden', tint: { cloth: '#4c4a4c', metal: '#7a7470', mail: '#7a7672' }, hp: 640, dmg: 52, spd: 2.5, reach: 3.1, wind: 1.05, xp: 55, r: .75, sc: 1.42, rim: '#ffb070', armor: .6, slam: 2.9, heavy: true },
  saint: { model: 'thrall', gear: 'saint', halo: 2, tint: { skin: '#cfcdb4', cloth: '#d8c8a0' }, hp: 9400, dmg: 46, spd: 2.9, reach: 5, wind: .9, xp: 0, r: 1.1, sc: 2.3, rim: '#ffe6b0', boss: true, heavy: true },
  // behind the door
  hollow: { home: 3, model: 'angel', tint: { skin: '#9a958c', gold: '#8f8a80', cloth: '#8a8680', feather: '#77736c' }, hp: 240, dmg: 36, spd: 4.8, reach: 5.5, wind: .7, xp: 34, r: .5, sc: 1.08, rim: '#fff0d0', fly: true, dive: true, bursts: true }, // goes off a moment after it dies
  elect: { home: 3, model: 'templar', halo: 1, tint: { metal: [2.2, 1.6, .8], cloth: [1.3, 1.25, 1.1] }, hp: 420, dmg: 44, spd: 3.6, reach: 2.4, wind: .62, xp: 46, r: .55, sc: 1.18, rim: '#ffe6b0', armor: .4 },
  wheel: { home: 3, wheel: true, hp: 520, dmg: 48, spd: 2.6, reach: 11, wind: .8, xp: 60, r: .9, rim: '#ffd070', fly: true, heavy: true, roll: true },
  // the archive. volley: how many shots at once; paper: burns three times as fast; lantern: leaves one behind
  scribe: { home: 4, model: 'priest', gear: 'quill', tint: { cloth: '#2c2834', gold: '#8a8070' }, hp: 300, dmg: 38, spd: 2.6, reach: 11, wind: .9, xp: 70, r: .45, rim: '#e8e0ff', ranged: true, volley: 3 },
  folio: { home: 4, pages: true, hp: 150, dmg: 34, spd: 5.6, reach: 4.5, wind: .6, xp: 40, r: .5, rim: '#fff4dc', fly: true, dive: true, paper: true },
  proctor: { home: 4, model: 'templar', gear: 'proctor', tint: { cloth: '#3a2c20', metal: '#8a7040', mail: '#5a4a38' }, hp: 560, dmg: 54, spd: 2.9, reach: 2.6, wind: .8, xp: 110, r: .6, sc: 1.22, rim: '#ffb860', armor: .5, lantern: true },
  recorder: { model: 'priest', gear: 'stylus', halo: 2, tint: { cloth: '#e8dcc0', gold: '#b08a45' }, hp: 15500, dmg: 54, spd: 3, reach: 5, wind: .9, xp: 600, r: 1.1, sc: 2.3, rim: '#fff0c8', boss: true, heavy: true },
  // the furnace. link: two chained together share what hits them; hook: how far he throws it; fuse: goes off, and how far that reaches
  penitent: { home: 5, model: 'zealot', gear: 'chain', tint: { cloth: '#a0948e', skin: '#b0a098' }, hp: 380, dmg: 56, spd: 3.6, reach: 1.8, wind: .55, xp: 62, r: .45, rim: '#ff8a50' },
  jailer: { home: 5, model: 'templar', gear: 'hook', tint: { cloth: '#8a3a2c', metal: '#a08478', mail: '#8a7068' }, hp: 700, dmg: 62, spd: 2.7, reach: 2.4, wind: .8, xp: 130, r: .6, sc: 1.22, rim: '#ff6a30', armor: .5, hook: 8 },
  cinder: { home: 5, model: 'thrall', tint: { skin: '#6a4a40', cloth: '#4a2c22' }, hp: 200, dmg: 64, spd: 5.4, reach: 1.8, wind: .9, xp: 44, r: .42, rim: '#ff5a10', fuse: 2.4 },
  stoker: { model: 'templar', gear: 'shovel', tint: { cloth: '#7a4a38', metal: '#a08474', mail: '#80685e' }, hp: 20000, dmg: 60, spd: 2.8, reach: 5.2, wind: 1, xp: 800, r: 1.2, sc: 2.35, rim: '#ff7a30', boss: true, heavy: true },
  // the village. aimed: draws a line along which he will shoot; call: seconds between his calls for help; member: one of a boss that is several people
  villager: { home: 6, model: 'zealot', gear: 'fork', tint: { cloth: [3.4, 2.7, 1.9], leather: '#8a7050' }, hp: 420, dmg: 62, spd: 3.9, reach: 2.6, wind: .6, xp: 62, r: .45, rim: '#ffc890' },
  hunter: { home: 6, model: 'zealot', gear: 'bow', tint: { cloth: [2, 2.6, 1.8], leather: '#7a6448' }, hp: 360, dmg: 74, spd: 3, reach: 15, wind: 1.2, xp: 84, r: .45, rim: '#c8d8a0', ranged: true, aimed: true },
  crier: { home: 6, model: 'priest', gear: 'horn', tint: { cloth: '#b04a34', gold: '#a08048' }, hp: 480, dmg: 50, spd: 3.4, reach: 10, wind: .9, xp: 100, r: .45, rim: '#ffb070', ranged: true, call: 5 },
  vigil_petru: { home: 6, model: 'templar', gear: 'rood', tint: { cloth: '#8a7864', metal: '#7a6a56', mail: '#6a6056' }, hp: 9500, dmg: 66, spd: 3.1, reach: 3.4, wind: .9, xp: 0, r: .8, sc: 1.5, rim: '#ffd8a0', armor: .6, heavy: true, member: true },
  vigil_ana: { home: 6, model: 'priest', gear: 'handlamp', tint: { cloth: '#8a8a98', gold: '#8a7a58' }, hp: 8500, dmg: 58, spd: 3, reach: 11, wind: .9, xp: 0, r: .6, sc: 1.35, rim: '#fff0c8', ranged: true, heavy: true, member: true },
  vigil_toma: { home: 6, model: 'zealot', gear: 'fork', tint: { cloth: [3, 2, 1.5], skin: '#d0b8a0' }, hp: 7000, dmg: 60, spd: 5, reach: 3, wind: .55, xp: 0, r: .55, sc: 1.3, rim: '#ffb890', heavy: true, member: true },
  risen_zealot: { home: 7, model: 'zealot', bleach: .6, hp: 420, dmg: 64, spd: 3.8, reach: 1.7, wind: .55, xp: 60, r: .45, rim: '#fff0c8', rises: true, tolls: true }, // they lie where they fall until the bell rings
  risen_templar: { home: 7, model: 'templar', bleach: .6, hp: 900, dmg: 78, spd: 3, reach: 2.2, wind: .8, xp: 120, r: .55, sc: 1.12, rim: '#fff0c8', armor: .5, rises: true, tolls: true },
  risen_angel: { home: 7, model: 'angel', bleach: .6, hp: 620, dmg: 72, spd: 4.8, reach: 5.5, wind: .7, xp: 110, r: .5, sc: 1.1, rim: '#fff0c8', fly: true, dive: true, rises: true, tolls: true },
  monstrance: { home: 7, model: 'priest', gear: 'monstrance', halo: 1, hp: 680, dmg: 70, spd: 2.4, reach: 9, wind: 1, xp: 140, r: .45, rim: '#ffe6a8', ranged: true, ray: 9 }, // ray: a beam that long sweeps past where the player stood
  mercy: { home: 7, bell: true, hp: 32000, dmg: 72, spd: 3.2, reach: 6, wind: 1, xp: 0, r: 1.7, rim: '#ffd890', boss: true, heavy: true },
  mirror_fallen: { model: 'fallen', gear: 'seraph', halo: 2, white: true, bleach: .8 }, mirror_strigoi: { model: 'strigoi', halo: 2, bleach: .8 }, mirror_apostate: { model: 'apostate', gear: 'priest', halo: 2, bleach: .8 }
};
for (const k of ['fallen', 'strigoi', 'apostate']) { Object.assign(FOE['mirror_' + k], { hp: 11500, dmg: 48, spd: 5.4, reach: 3.4, wind: .7, xp: 0, r: .8, sc: 1.55, rim: '#fff0c8', boss: true, heavy: true }); FOE['echo_' + k] = { ...FOE['mirror_' + k], home: 3, hp: 260, dmg: 30, spd: 4.4, reach: 2.4, wind: .75, xp: 8, r: .5, sc: 1.05, boss: false, heavy: false }; } // the last boss is what the player would have been; its echoes fall at a touch
/* An enemy met after its own act (`home` in FOE, 1 if not given) is stronger: how many times its life, damage and experience. By act, from the first. */
const RANK = { hp: [1, 1.6, 2.2, 2.9, 3.6, 4.2, 4.8], dmg: [1, 1.45, 1.9, 2.1, 2.35, 2.6, 2.9] };
/* How heavy each act is, from the first, on top of everything else: what the player and the servants suffer there (attacks, fire and sun alike), and how long enemies and bosses live. By the later acts the player has grown faster than they have. */
const WEIGHT = { dmg: [1, 1, 1, 1.3, 1.3, 1.65, 2.1], hp: [1, 1, 1, 1.1, 1.15, 1.25, 1.4], boss: [1, 1, 1, 1.2, 1.3, 1.7, 2] };
function rank(home, act) {
  const late = Math.max(act, home, 3) - 1, of = (t, k) => home > 3 ? t[late] / t[home - 1] : (1 + k * Math.max(0, Math.min(act, 3) - home)) * t[late] / t[2], hp = of(RANK.hp, .6);
  return { hp, dmg: of(RANK.dmg, .45), xp: act > 3 ? hp : 1 };
}
const PACKS = [ // z: wakes when the player walks past it; an enemy may have a fourth value, { hp: 800, ... }, for what is different about it
  { at: p => p.z < 35, u: [['zealot', -2, 27], ['zealot', 2, 26.5], ['zealot', 0, 25], ['zealot', -4, 24]] }, { at: p => p.z < 27, altar: 0, u: [['zealot', -4, 19], ['zealot', 4, 19], ['priest', 1.8, 14.5], ['templar', 0, 20]] },
  { at: p => p.z < 4, u: [['zealot', -1.5, -4], ['zealot', 1.5, -4], ['zealot', -8.5, -8], ['zealot', 8.5, -8]] }, { at: p => p.z < -9, u: [['templar', -1, -18], ['templar', 1.5, -18.5], ['priest', 0, -23], ['zealot', 8, -17], ['zealot', -8, -21]] }, { at: p => p.z < -20, u: [['angel', -8.5, -29], ['angel', 8.5, -29], ['templar', 0, -29], ['templar', -2, -31], ['priest', 3, -33]] },
  { at: p => p.x < -10 && p.z < -34, altar: 1, u: [['templar', -20, -40], ['templar', -20, -44], ['templar', -23, -42], ['priest', -27.5, -39], ['priest', -27.5, -45]] }, { at: p => p.x > 10 && p.z < -34, altar: 2, u: [['angel', 19, -39], ['angel', 19, -45], ['angel', 23, -42], ['priest', 27.5, -39], ['angel', 24, -46], ['priest', 27.5, -45]] },
  { act: 2, at: p => p.z < -161.5, u: [['buried', -2, -167], ['buried', 2, -168.5], ['buried', .4, -171], ['buried', -2.4, -173.5]] }, { act: 2, at: p => p.z < -172, u: [['cantor', 0, -180.5], ['buried', -2, -177], ['buried', 2, -177.5], ['templar', 1.6, -180]] },
  { act: 2, at: p => p.z < -184, u: [['warden', 0, -196], ['buried', -4, -191], ['buried', 4, -191], ['buried', -10, -199], ['buried', 10, -199], ['cantor', 3, -210]] },
  { act: 2, at: p => p.x < -14, u: [['templar', -21, -195.4], ['templar', -21, -198.6], ['cantor', -25, -194.5], ['buried', -23.5, -197], ['buried', -18.5, -199.5]] }, { act: 2, at: p => p.x > 14, u: [['buried', 18.5, -194.5], ['buried', 19, -199.6], ['buried', 23, -194.8], ['buried', 23.5, -199.4], ['cantor', 25.5, -194.4], ['cantor', 25.5, -199.6]] },
  { act: 3, at: p => p.z < -304.5, u: [['elect', -3, -313], ['elect', 3, -313], ['hollow', 0, -315.5]] }, { act: 3, at: p => p.z < -328, u: [['hollow', -5, -343], ['hollow', 5, -343], ['wheel', 0, -349], ['elect', -2.4, -339.5], ['elect', 2.4, -339.5], ['hollow', 0, -354]] },
  { act: 3, at: p => p.x < -17, u: [['wheel', -38, -343], ['elect', -31, -341], ['elect', -31, -345]] }, { act: 3, at: p => p.x > 17, u: [['hollow', 33, -339.5], ['hollow', 33, -346.5], ['cantor', 40, -341], ['wheel', 39, -346]] },
  { act: 4, at: p => p.z < -462, u: [['scribe', 12, -468], ['folio', 6, -470], ['folio', 9, -466], ['proctor', 20, -469]] }, { act: 4, at: p => p.z < -476 && p.x > 17, u: [['folio', 22, -482], ['folio', 24, -484]] },
  { act: 4, at: p => p.z < -486, u: [['scribe', 10, -495], ['proctor', 6, -491], ['folio', 2, -493], ['folio', 0, -496]] }, { act: 4, at: p => p.z < -486 && p.x < 2, u: [['scribe', -14, -490], ['scribe', -14, -496], ['proctor', -19, -493], ['folio', -9, -493]] },
  { act: 4, at: p => p.z < -505, u: [['scribe', -6, -519], ['proctor', -12, -516], ['proctor', 3, -514], ['folio', -2, -517], ['folio', -8, -513], ['hollow', 5, -519]] },
  { act: 5, at: p => p.z < -633, u: [['penitent', -3, -641, { link: 'a' }], ['penitent', 3, -641, { link: 'a' }], ['cinder', -8, -648], ['cinder', 8, -648]] }, // the same link: chained together
  { act: 5, at: p => p.z < -647, u: [['jailer', 0, -656], ['penitent', -6, -655, { link: 'b' }], ['penitent', -9, -655, { link: 'b' }], ['cinder', 9, -655]] },
  { act: 5, line: true, at: p => p.z < -705, u: [['jailer', -4.5, -716], ['jailer', 4.5, -716], ['penitent', -2, -720, { link: 'c' }], ['penitent', 2, -720, { link: 'c' }], ['cinder', 0, -725], ['cinder', -4.5, -726], ['cinder', 4.5, -726], ['scribe', 0, -730]] },
  { act: 6, at: p => p.z < -852, u: [['villager', -5, -861], ['villager', 5, -861], ['crier', 0, -863]] },
  { act: 6, at: p => p.x < -18, u: [['villager', -30, -851], ['villager', -30, -855], ['hunter', -36, -846]] },
  { act: 6, at: p => p.x < -30 && p.z < -870, u: [['villager', -42, -890], ['villager', -40, -894], ['hunter', -42, -906], ['crier', -30, -905]] },
  { act: 6, at: p => p.x > 18, u: [['villager', 30, -851], ['villager', 30, -855], ['hunter', 44, -846], ['templar', 40, -862]] },
  { act: 6, at: p => p.z < -868 && Math.abs(p.x) < 8, u: [['hunter', 0, -889], ['villager', -3, -880], ['villager', 3, -882]] },
  { act: 6, at: p => p.z < -895 && Math.abs(p.x) < 20, u: [['crier', 0, -914], ['villager', -8, -906], ['villager', 8, -906], ['villager', -4, -911], ['villager', 4, -911], ['hunter', -14, -915], ['hunter', 14, -915], ['templar', 0, -908]] },
  { act: 7, at: p => p.z < 35, u: [['risen_zealot', -3, 26], ['risen_zealot', 3, 26], ['risen_zealot', 0, 23], ['risen_zealot', -5, 21], ['risen_zealot', 5, 21]] },
  { act: 7, at: p => p.z < 24, altar: 10, u: [['monstrance', 0, 13.5], ['risen_templar', -3, 15], ['risen_templar', 3, 15]] },
  { act: 7, at: p => p.z < 3, u: [['risen_zealot', -1.5, -4], ['risen_zealot', 1.5, -4], ['risen_templar', 0, -11]] },
  { act: 7, at: p => p.z < -12, u: [['monstrance', 0, -24], ['risen_templar', -1.5, -18], ['risen_templar', 1.5, -18], ['risen_angel', -8.5, -27], ['risen_angel', 8.5, -27]] },
  { act: 7, at: p => p.x < -10 && p.z < -34, altar: 11, u: [['risen_templar', -19, -40], ['risen_templar', -19, -44], ['risen_angel', -22, -42], ['monstrance', -27.5, -38]] },
  { act: 7, at: p => p.x > 10 && p.z < -34, altar: 12, u: [['risen_angel', 19, -39], ['risen_angel', 19, -45], ['proctor', 23, -42], ['scribe', 27.5, -45]] },
  { act: 7, at: p => p.z < -52, altar: 13, u: [['elect', -3, -60], ['elect', 3, -60], ['wheel', 0, -67], ['cantor', 0, -72]] }]; // altar 10 to 12: the same three in the morning; 13 guards the stair. line: they must be dead before the player can look at the line
const CHORUS = [['hollow', 'elect'], ['buried', 'buried', 'hollow']]; // who comes to stop the player speaking over each choir
// who climbs out when a founder's coffin is broken; the first of each is the founder
const FOUNDERS = [
  { say: ['Matei the Builder', '“I laid the first stone on their hands, to keep them down.”'], u: [['warden', 0, -202.6, { hp: 1150, sc: 1.6 }], ['buried', -4, -203], ['buried', 4, -203], ['buried', -4, -209], ['buried', 4, -209]] },
  { say: ['Radu the Patron', '“I paid for all of it. Where is my heaven?”'], u: [['warden', -25.5, -197, { hp: 800 }], ['templar', -26, -193.6], ['templar', -26, -200.4], ['cantor', -31.6, -193]] },
  { say: ['Mother Iustina', '“Sing, my daughters. Sing until it sleeps.”'], u: [['cantor', 32, -199.6, { hp: 680, sc: 1.2, song: 1 }], ['buried', 25, -194], ['buried', 25, -200], ['buried', 22, -197], ['angel', 26, -193], ['angel', 26, -201]] }];
const GIFTS = [
  { h: 'His mason’s hammer is still in his hand. There is blood in the grain of the handle, and none of it is his.', o: [['Take the hammer', 'All damage +18%', p => p.pow *= 1.18], ['Take the stone from his chest', 'Take 15% less damage', p => p.ward *= .85]] },
  { h: 'Under the gold he is mostly teeth. He bought this place beside the saint so that nobody would ask what he had done.', her: 'He has your mouth. He had you walled in down here while you were still knocking, and had a Mass said for himself.', o: [['Drink what is left', 'Heal fully and gain 40 life', p => { p.max += 40; p.hp = p.max; }], ['Take his ring', 'Rites come back 20% sooner', p => p.cdr *= .8]] },
  { h: 'Her rosary is strung with the finger bones of the girls who stopped singing. It is still warm.', o: [['Wear it', 'Heal for 5% more of the damage you deal', p => p.leech += .05], ['Break the string', 'Critical hits +14%', p => p.crit += .14]] }];
const VOICES = [
  { h: 'They were never told to stop. They have been singing to that chair since before the sea was salt. One of them mouths a word at you: thanks.', o: [['Take the high voice', 'Critical hits +15%', p => p.crit += .15], ['Take the low voice', 'All damage +20%', p => p.pow *= 1.2]] },
  { h: 'The book is blank. It has always been blank. They made the hymn up, all of it, to fill the quiet.', o: [['Take the quiet', 'Take 15% less damage', p => p.ward *= .85], ['Take their breath', 'Gain 50 life and heal fully', p => { p.max += 50; p.hp = p.max; }]] }];
// the letter in the carrel; which was chosen is kept as told.letter
const LETTER = { h: 'A letter, returned to nobody',
  fallen: 'It is your question. One line, in your own hand. Somebody has filed it under Weather.', strigoi: 'It is the Mass your family paid for, for the good of your soul. The fee is noted. Your name is spelled wrong.', apostate: 'Thirty years of mornings, tied in bundles with kitchen string. Each one is stamped as received.',
  o: { open: ['Open it', 'All damage +18%', p => p.pow *= 1.18, 'You read it twice', 'It is not as long as you remember.'], burn: ['Burn it', 'Rites deal 25% more damage', p => p.rite *= 1.25, 'It burns like any other', 'The shelf does not notice.'], keep: ['Keep it sealed', 'Gain 45 life and heal fully', p => { p.max += 45; p.hp = p.max; }, 'You put it inside your coat', 'Somebody ought to read it. Not you.'] } };
// the dead of tonight, waiting; which was chosen is kept as told.line
const QUEUED = { h: 'Everyone from tonight', p: 'They stand in the order you met them. The torch-bearers from the graveyard are at the front. Nobody is chained. The gate beside them has never been locked. One of them asks if this is the right place.',
  o: { open: ['Tell them it is open', 'They remember. Take 12% less damage', p => p.ward *= .88, 'They look at the gate', 'One goes through. Then the rest, all at once, like birds.'], burn: ['Send them on', 'The fire is glad of them. All damage +18%', p => p.pow *= 1.18, 'They go where they are told', 'They always did.'], stand: ['Stand with them a while', 'Heal for 5% more of the damage you deal', p => p.leech += .05, 'Nobody moves up', 'The one beside you offers you half a candle.'] } };
// The village: five doors. what: said at the door; o: speak, or break it down: [who, what it did, the change, what is said after]. A house has more than one way to speak if it depends on the night; `way` says which.
const HOUSES = [
  { x: -16, z: -862, name: 'The widow', what: '“I buried him Tuesday. Was it you up there tonight, making that noise?”',
    o: [['The widow', 'She told you about the miller', (p, A) => A.G.told.mill = 'yes', ['She tells you who has the key', '“The miller has the key to the hill gate. He will not give it. He will sell it.”']], ['The widow', 'You broke her door. 30 life', p => { p.max += 30; p.hp = p.max; }, ['There were two bowls on the table', 'You drink what she has. Gain 30 life.']]], hint: ['Ask what she knows', 'Gain 30 life and heal fully'] },
  { x: 26, z: -858, name: 'The novice’s mother', way: A => ({ spare: 0, turn: A.G.brother && !A.G.brother.dead ? 1 : 3, devour: 2 })[A.G.mercy] ?? 3,
    what: ['“He came home an hour ago. He will not say what he saw. He said to leave the door open.”', 'She looks past you, at him. “You have grown,” she says.', '“My boy sings at the big church. Did you hear him?”', '“My boy is up there. Is it over? Did you see him?”'],
    o: [['The novice’s mother', 'She gave you his cloak. 10% less damage', p => p.ward *= .9, ['She gives you his cloak', '“He says he will not need it.”']], ['The novice’s mother', 'She let him in for a moment. His life is doubled', (p, A) => { A.G.told.home = 'yes'; const b = A.G.brother; b.max *= 2; b.hp = b.max; }, ['She lets him in for a moment', 'He comes out with bread in his sleeve.']], ['The novice’s mother', 'You said that you heard him sing', (p, A) => A.gainXP(250), ['You say that you did', '“He was always loud,” she says.']], ['The novice’s mother', 'You said that it is nearly over', (p, A) => A.gainXP(120), ['You say that it is nearly over', 'She thanks you. She leaves the lamp in the window.']],
      ['The novice’s mother', 'You broke her door. All damage +12%', p => p.pow *= 1.12, ['His bed is made', 'All damage +12%.']]], hint: [['Speak with her', 'Speak with her', 'Say that you did', 'Say that it is nearly over'], 'All damage +12%'] },
  { x: 5, z: -880, name: 'The baker', what: '“It is not ready. Nothing is ready. Come back when it is light.”', o: [['The baker', 'She gave you a loaf', p => p.hp = p.max, ['She gives you a loaf', 'It is still raw in the middle. It helps.']], ['The baker', 'You broke her door. Rites come back 12% sooner', p => p.cdr *= .88, ['The oven is lit', 'Rites come back 12% sooner.']]], hint: ['Heal fully', 'Rites come back 12% sooner'] },
  { x: -50, z: -855, name: 'The miller', what: '“The key? It is not for sale. What are you offering?”', o: [['The miller', 'You paid for the key with 25 life', (p, A) => { p.max = Math.max(60, p.max - 25); p.hp = Math.min(p.hp, p.max); unlock(A); }, ['He counts it twice', 'The gate on the hill is open to you.']], ['The miller', 'You took the key', (p, A) => unlock(A), ['He does not get up', 'The key was in his other hand. The gate on the hill is open to you.']]], hint: ['He sells you the key. It costs 25 life, for good', 'You get the key for nothing'] },
  { x: 50, z: -855, name: 'The smith', what: '“I made the nails for that door. I made them well. What went wrong?”', o: [['The smith', 'You told him it was not the nails. Critical hits +8%', p => p.crit += .08, ['“Nothing,” you tell him', 'He looks relieved. Critical hits +8%.']], ['The smith', 'You took his hammer. All damage +10%, 4% slower', p => { p.pow *= 1.1; p.spd *= .96; }, ['You take his hammer', 'It is heavier than it looks. So was he.']]], hint: ['Critical hits +8%', 'All damage +10%, move 4% slower'] }];
const MOB = [['villager', 'villager', 'villager', 'hunter'], ['villager', 'villager', 'villager', 'villager', 'hunter', 'hunter'], ['templar', 'templar', 'villager', 'villager', 'villager', 'crier']]; // who comes at the first, second and third alarm
const MOBAT = [[0, -886], [-30, -853], [30, -853], [-42, -900], [0, -912], [0, -860]], HILL = [0, -925]; // they come from the nearest of these that is at least 12 m away; the third time, from the hill
const ENDS = { // what the player does with the chair, and with the rope (ring, leave); cutting the rope is each character's own `end`
  fallen: { sit: 'He sits. It fits him. Far below somebody asks a question, and he finds that he does not want to answer it.', smash: 'He breaks the chair with the sword he was thrown out with. Nobody stops him. That was the answer.',
    ring: 'He takes the rope. It is heavy, and it is only a rope. Down in the valley the doors open one after another. So that is all it ever was, he thinks: somebody getting up first.', leave: 'He walks out past the graves with his wings folded. Nobody throws him down. At the bend in the road he asks his question again, aloud, and goes on without waiting.' },
  strigoi: { sit: 'She sits with her feet off the ground, like a child at a long table. They are all praying to her now. She can hear every heart.', smash: 'She pulls it apart with her hands. It is hollow, and a name is scratched on the inside. It is not His.',
    ring: 'She rings with her sleeves over her hands, out of the light. They come up the hill for Mass, and one old man looks at the tower and says her name. He says it right.', leave: 'She stands in the door until the sun reaches the step. Then she puts up her hood and goes home, to the house with her name on it. She knocks.' },
  apostate: { sit: 'He sits, and at last the silence has a voice, and it is his. He answers every prayer the same way.', smash: 'He burns the chair and warms his hands at it. Thirty years, he says, and laughs until the light goes.',
    ring: 'He rings it as he was taught, eighty strokes and then a rest. He has no idea who it is for. It is the first honest office he has said in thirty years.', leave: 'He leaves the ring and the mitre on the lowest step, where a child will find them. On the road he catches himself humming. He lets it finish.' } };
const DOORS = { // what is said on the way into each act
  2: { h: 'The door under the altar', go: ['Go down', 'Act II: the undercroft'], say: ['The undercroft', 'They built the church to keep this shut.'],
    fallen: 'Where the seraph stood, the floor has fallen in. There are stairs. It was not guarding the altar. It was guarding what the altar stands on.', strigoi: 'Where the seraph stood, the floor has fallen in. There are stairs, and a smell you know. You were buried down there.', apostate: 'Where the seraph stood, the floor has fallen in. There are stairs. The voice that answered you came from below, and it is clearer now.' },
  3: { h: 'The last door', go: ['Go through', 'Act III: the empty chair'], say: ['There is nobody here', 'The hymn goes on without him.'],
    fallen: 'The key turns by itself. You were ready for fire. It is wind that comes out, and white dust, and a song you used to know all the words to. They did not lock Hell in. They locked this away, so that nobody would see it.', strigoi: 'The key turns by itself. What comes out is cold, clean air, and a hymn. You were promised this place, the day they buried you. You can see from here that the lamps are lit and the rooms are empty.', apostate: 'The key turns by itself. You know this hymn. You led it for thirty years, facing the wrong way. The voice that answered you was only this: an echo, coming back from an empty room.' },
  4: { h: 'Behind the chair', go: ['Go down', 'Act IV: the unanswered'], say: ['The unanswered', 'It smells of dust and candle wax.'],
    fallen: 'There is a slot in the back of the chair, with a brass lip worn smooth. Letters went in here. Nobody ever sat close enough to take them out.', strigoi: 'There is a slot in the back of the chair, with a brass lip worn smooth. You put your hand in. It is full of paper, and it goes down a long way.', apostate: 'There is a slot in the back of the chair, with a brass lip worn smooth. You used to tell them that every word arrived. It did.' },
  5: { h: 'The chute', go: ['Go down', 'Act V: what keeps it warm'], say: ['What keeps it warm', 'You have been here before. Never by this door.'],
    fallen: 'Under the desk is a chute, and the chute is hot. So this is what they burn. You remember how warm it was, the first time. You thought it was for you.', strigoi: 'Under the desk is a chute, and the chute is hot. Every Mass your family ever bought went down here. You can smell the wax.', apostate: 'Under the desk is a chute, and the chute is hot. You told them there was a fire. You did not know that you were feeding it.' },
  6: { h: 'The way up', go: ['Climb', 'Act VI: the village'], say: ['Lauds', 'It is the hour before light.'],
    fallen: 'Behind the furnace is a shaft, with rungs worn by one pair of hands. Cold air comes down it, and the bell. You were cast down. Nobody said that you could not climb.', strigoi: 'Behind the furnace is a shaft, with rungs worn by one pair of hands. You know that air. That is the well in the square. You drank from it when you were alive.', apostate: 'Behind the furnace is a shaft, with rungs worn by one pair of hands. Somebody is ringing for morning. You gave no such order.' },
  7: { h: 'The hill road', go: ['Go up', 'Act VII: morning'], say: ['Prime', 'It is almost day.'],
    fallen: 'The road goes up between the crosses to a gate that you know. It is still on its hinges from last night. The bell is very loud here. You find that you are walking in time to it, and stop.', strigoi: 'The road goes up between the crosses to a gate that you know. It will be light soon. You could be under the ground by then. You go up.', apostate: 'The road goes up between the crosses to a gate that you know. You have come this way every morning for thirty years, and you have never been late.' } };
/* What is said at the very end about what was chosen on the way, in this order. Each gets what was told and gives a line, or nothing. */
const REMEMBERED = [
  t => ({ open: 'One letter has been read.', burn: 'One letter is missing, and has not been missed.', read: 'One letter has been answered, with a nod.' })[t.letter],
  t => ({ open: 'Under the ground a gate stands open.', burn: 'The fire will last the winter.', stand: 'Somebody is keeping your place.' })[t.line],
  t => { const d = Object.values(t.doors || {}), n = d.filter(k => k === 'break').length; return n > 2 ? 'In the village they are mending doors.' : d.length && !n ? 'In the village they say that somebody knocked.' : ''; }];
const ACTS = { 1: { x: 0, z: 40.5 }, 2: { x: 0, z: -153 }, 3: { x: 0, z: -302.5 }, 4: { x: 0, z: -453 }, 5: { x: 0, z: -623 }, 6: { x: 0, z: -842 }, 7: { x: 0, z: 40.5 } }; // where each begins
const COMES = { 2: 8, 3: 10, 4: 13, 5: 16, 6: 19, 7: 22 }; // about the level a player has on the way into each act; only god mode asks
const BOSS = { // back: everything north of it is the arena; what depends on the game is a function of A
  1: { type: 'seraph', x: 0, z: -70, back: -49, cp: { x: 0, z: -46 }, open: A => A.W.sealOpen, at: -54, name: 'Ithiriel, the last seraph', say: ['The seraph wakes', '“I held this door before there was a church around it.”'] },
  2: { type: 'saint', x: 0, z: -240, back: -219, cp: { x: 0, z: -210.5 }, open: A => A.W.gateOpen, at: -227, name: 'Saint Aurel, who holds the key', say: ['The saint has not slept', '“Eight hundred years I have leaned on this door. Come and lean with me.”'] },
  3: { type: A => 'mirror_' + A.P.cls, x: 0, z: -394, back: -371, cp: { x: 0, z: -353 }, open: A => A.W.bridge && !A.G.chair, at: -377, name: A => ({ fallen: 'Azkarel, who did not ask', strigoi: 'Ruxandra, who was forgiven', apostate: 'Osric, who was answered' })[A.P.cls], say: A => ['Someone is standing by the chair', { fallen: '“You could have stayed,” he says. He has your face, and nothing has ever happened to it.', strigoi: '“They prayed for me,” she says, in your voice. “All it cost was you.”', apostate: '“He speaks to me every day,” says the old man with your hands. He does not look well.' }[A.P.cls]] },
  4: { type: 'recorder', x: 0, z: -552, back: -531, cp: { x: 0, z: -518 }, open: A => A.W.falls[2].burnt, at: -537, name: 'The Recorder, who filed it', say: ['Somebody is still writing', '“Name. Date. Nature of request. Do not lean on the desk.”'] },
  5: { type: 'stoker', x: 0, z: -772, back: -744, cp: { x: 0, z: -730 }, open: A => A.W.ride.state === 2, at: -750, name: 'The Stoker, who was first', say: ['He does not look up', '“Mind the door. You are letting the heat out.”'] },
  6: { group: [['vigil_petru', 0, -950], ['vigil_ana', -6, -956], ['vigil_toma', 6, -956]], xp: 1000, x: 0, z: -953, back: -930, cp: { x: 0, z: -917 }, open: A => hillOpen(A), at: -936, name: 'The vigil: Petru, Ana and Toma', say: ['Three people with a lamp', '“That is far enough,” says the woman. She has flour on her sleeves.'] },
  7: { type: 'mercy', x: 0, z: -1027, back: -1013, cp: { x: 0, z: -1008 }, open: A => !A.G.chair, at: -1017, name: 'Old Mercy, the great bell', say: ['She does not hear you come in', 'She has her back to you, and both hands on the rope. The bell turns its mouth toward the stairs.'] } }; // group: a boss that is several people
const BOONS = [
  { h: 'The pilgrims carried this light for three hundred miles. It gutters when you lean over it.', o: [['Drink the light', 'Heal fully and gain 30 life', p => { p.max += 30; p.hp = p.max; }], ['Let it drown in blood', 'All damage +15%', p => p.pow *= 1.15]] },
  { h: 'Forty martyrs lie in the wall. Their bones are warm to the touch, and they know what you are.', o: [['Wear their bones', 'Take 18% less damage', p => p.ward *= .82], ['Burn the relics', 'Rites deal 30% more damage', p => p.rite *= 1.3]] },
  { h: 'The choir has not stopped singing since you broke the doors. It is very beautiful. It has to stop.', o: [['Take their voices', 'Rites come back 25% sooner', p => p.cdr *= .75], ['Leave silence', 'Move 10% faster, critical hits +10%', p => { p.spd *= 1.1; p.crit += .1; }]] }];
const MORNING = [ // the same altars, lit again: put out, or left. Each one left also makes the sun weaker
  { o: [['Put it out', 'All damage +15%', p => p.pow *= 1.15], ['Leave it burning', 'Gain 40 life and heal fully, and the sun is kinder', p => { p.max += 40; p.hp = p.max; }]] },
  { o: [['Put it out', 'Rites deal 25% more damage', p => p.rite *= 1.25], ['Leave it burning', 'Take 12% less damage, and the sun is kinder', p => p.ward *= .88]] },
  { o: [['Put it out', 'Critical hits +12%', p => p.crit += .12], ['Leave it burning', 'Heal for 5% more of the damage you deal, and the sun is kinder', p => p.leech += .05]] }];
const SINS = [['Wrath', 'All damage +18%', p => p.pow *= 1.18], ['Pride', 'Gain 30 life and heal fully', p => { p.max += 30; p.hp = p.max; }], ['Gluttony', 'Heal for 6% more of the damage you deal', p => p.leech += .06], ['Envy', 'Critical hits +12%', p => p.crit += .12], ['Sloth', 'The faithful move and strike 12% slower', p => p.sloth *= .88], ['Greed', 'Gain 40% more malice and experience', p => p.greed += .4], ['Lust', 'The slain have a 20% greater chance to rise and serve you', p => p.lust += .2]];
// One change to each rite, chosen once. The first rite's on the way into act 4, the second's into act 6; kept as vows: [1 or 2, ...]
const VOWS = {
  fallen: [{ o: [['Further', 'Hellfire reaches a third further, and deals 15% less damage'], ['Longer', 'Hellfire leaves the ground burning for 3 seconds']] }, { o: [['Two wings', 'Two waves of flame, one to each side, 30% weaker'], ['It returns', 'The wave comes back, and burns again on the way']] }],
  strigoi: [{ o: [['A cloud', 'Thirteen bats in place of nine, each a little weaker'], ['Fed', 'Each bat that hits gives you 3 life']] }, { o: [['High water', 'The tide reaches a third further'], ['Slow water', 'The tide stays for half as long again']] }],
  apostate: [{ o: [['A third', 'Three rise in place of two, each a fifth weaker, and six may serve you'], ['A captain', 'One rises, in armour: three times the life, twice the damage. He counts as two']] }, { o: [['Procession', 'The black mass follows the one it was said over'], ['Full church', 'The circle of the black mass is far wider']] }]
};
// What a sin gains the third time it is taken. d: what the choice says; the rest are the numbers behind it.
const MORTAL = {
  Wrath: { d: 'every third strike that hits deals half as much again', every: 3, k: 1.5 },
  Pride: { d: 'while you are above 80% life, damage +20%', above: .8, k: 1.2 },
  Gluttony: { d: 'more of the slain leave blood, and it heals twice as much', drop: .4, heal: 2 },
  Envy: { d: 'each critical hit gives 4 malice', mal: 4 },
  Sloth: { d: 'the faithful near you are 20% slower still', r: 4, k: .8 },
  Greed: { d: 'rites cost 25% less', cost: .75 },
  Lust: { d: 'two more may serve you, and they last 10 seconds longer', more: 2, life: 10 }
};
const CAP = { crit: .75, leech: .25, ward: .4, cdr: .4 }; // the most of crit and leech and the least of ward and cdr that counts; what the player has gathered is kept whole
const NEED = (lvl, need) => lvl < 10 ? Math.round(need * 1.32 + 10) : need + 120; // experience for the next level, from what the level just left took
// How hard a night is, from the easiest. dmg: what the player and the servants suffer; hp, boss: the life of enemies and of bosses. Compline is the game as it was made.
const DIFF = {
  vespers: { name: 'Vespers', d: 'For the story. They hurt you less and fall sooner.', dmg: .7, hp: .85, boss: .85 },
  compline: { name: 'Compline', d: 'The night as it was meant to be.', dmg: 1, hp: 1, boss: 1 },
  tenebrae: { name: 'Tenebrae', d: 'Every candle out. They hit harder and live longer.', dmg: 1.25, hp: 1.2, boss: 1.2 } // opens with the first ending of the last act (`dark` in game.js)
};
// What the player may give up for a whole night, any of them together; opens with Tenebrae. Kept in `G.pen` by name.
const PENANCE = {
  fast: { name: 'Fast', d: 'The slain leave no blood to heal you.' },
  vigil: { name: 'Vigil', d: 'A boss that keeps beating you never grows weaker.' },
  haste: { name: 'Haste', d: 'Every enemy walks and strikes 15% faster.', by: 1.15 }
};
const ENDINGS = ['sit', 'smash', 'cut', 'ring', 'leave']; // the five candles under each name on the title screen, in this order; the last three belong to the last act
// What the pause menu lists of the night so far. A gift taken is kept as table, place and choice ('boon.1.0'), so its words may change.
const GOT = { boon: BOONS, gift: GIFTS, voice: VOICES, house: HOUSES, morning: MORNING };
const CHOSE = {
  mercy: { devour: ['The penitent', 'You devoured him'], turn: ['The penitent', 'You gave him a sword'], spare: ['The penitent', 'You let him go'] },
  cell: { ask: ['The anchoress', 'You asked what the saint says'], free: ['The anchoress', 'You broke her wall'], shut: ['The anchoress', 'You stopped up the slot'] },
  chair: { sit: ['The chair', 'You sat in it'], smash: ['The chair', 'You broke it'], back: ['The chair', 'You left it as it was'] },
  letter: { open: ['Your letter', 'You read it. All damage +18%'], burn: ['Your letter', 'You burned it. Rites deal 25% more damage'], keep: ['Your letter', 'You kept it sealed. 45 life'] },
  line: { open: ['The line', 'You told them it is open. 12% less damage'], burn: ['The line', 'You sent them on. All damage +18%'], stand: ['The line', 'You stood with them. Heal for 5% more'] }
};
const PICTURE = { auto: 'Automatic', sharp: 'Sharp', fast: 'Fast' }; // auto gives up quality when frames are slow, sharp never does, fast starts with little
// Said once in each browser, when it first matters. how: the button, by what the player holds; the names of a gamepad's buttons are filled in.
const TIPS = [
  { id: 'strike', when: A => A.foes(A.P.x, A.P.z, 6).length > 0, h: 'Hold to strike', how: { touch: 'The red button.', keys: 'J, or click.', pad: '{bA}, or the right trigger.' } },
  { id: 'rite', when: A => A.P.mal >= 35 && A.foes(A.P.x, A.P.z, 6).length >= 3, h: 'A rite', how: { touch: 'The two small buttons beside it.', keys: 'Q or E.', pad: '{b1} or {b2}.' }, p: 'It costs malice.' },
  { id: 'dash', when: A => A.foes(A.P.x, A.P.z, 4).some(e => e.atk >= 0 && !e.done), h: 'Get out of the ring', how: { touch: 'The arrow button.', keys: 'Space.', pad: '{bD}.' }, p: 'Nothing can touch you while you move.' }];
