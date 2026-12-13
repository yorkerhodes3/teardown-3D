import {keyed, smooth} from '../kit/util.js';

const zero = [0, 0, 0];
const path = (keys, level) => keyed(keys, level, smooth);
export const isShellPart = (p) => p.firstStage < 2;

// Offsets are bench poses, not measured locations or a disassembly sequence. The
// exterior turns as a unit; soldered parts never leave the board or their package.
export function shellPose(level) {
  const turn = smooth(level / 0.65);
  const [x, y, z] = path([[0, zero], [2, zero], [3, [-1.34, 0, -0.68]]], level);
  return {x, y: y + 0.64 * Math.sin(turn * Math.PI) - 0.04 * turn, z, turn: turn * Math.PI};
}

const board = [[0, zero], [2, [0, .08, 0]], [3, [.12, .32, .12]], [4, [.12, .17, .12]], [5, [0, .13, 0]]];
const cooling = [[0, zero], [3, [.12, .32, .12]], [4, [-.62, .68, -.42]], [5, [-1.24, .27, -.10]]];
const cover = [[0, zero], [.48, zero], [1, [-.83, -.65, .42]], [2, [-1.29, -.48, .62]]];
const fastener = [[0, zero], [.35, zero], [1, [-.83, -.98, .42]], [2, [-1.29, -.68, .62]]];
const feet = [[0, zero], [.32, zero], [1, [-.83, -1.14, .42]], [2, [-1.29, -.84, .62]]];
const ssd = [[0, zero], [1, zero], [2, [.32, .38, .20]], [3, [1.01, .05, .65]]];
const foil = [[0, zero], [4, [.12, .17, .12]], [5, [-.78, .43, .22]]];
const plate = [[0, zero], [2, zero], [3, [.04, .29, .02]], [4, [-.10, .05, -.13]]];

export function partOffset(part, level) {
  const {id} = part;
  if (id === 'metal-cover') return path(cover, level);
  if (id === 'feet') return path(feet, level);
  if (id === 'cover-screws') return path(fastener, level);
  if (isShellPart(part)) return zero;
  if (id === 'ssd') return path(ssd, level);
  if (id === 'baseplate') return path(plate, level);
  if (id === 'thermal-interface') return path(foil, level);
  if (id === 'cooling-assembly' || id === 'fans') {
    const [x, y, z] = path(cooling, level);
    return [x, y + (id === 'fans' ? smooth(level - 3) * .19 : 0), z];
  }
  return path(board, level);
}

// [target x, y, z, distance, azimuth from +Z, elevation], relative to the work surface.
const cameras = [
  [0, .01, 0, 3.45, 2.65, .47],
  [-.33, .53, -.09, 5.55, .51, .56],
  [-.26, .35, -.03, 5.15, .59, .66],
  [-.15, .36, .02, 4.88, .51, .68],
  [-.17, .50, -.02, 4.75, .46, .74],
  [-.27, .23, -.02, 3.48, .36, .94],
  [0, .22, 0, 1.18, .16, 1.17],
];
const cameraKeys = cameras.map((v, i) => [i, v]);
export const benchCamera = (level) => path(cameraKeys, level);

export function readBenchLink(url, device) {
  const q = url.searchParams.has('stage') || url.searchParams.has('part') ? url.searchParams : new URLSearchParams(url.hash.slice(1));
  const linked = q.has('stage') || q.has('part');
  const raw = q.get('stage');
  const part = q.get('part');
  const stage = raw === null && part ? device.stages.findIndex(s => s.revealIds.includes(part)) : Number(raw);
  if ((raw !== null && !/^[0-6]$/.test(raw)) || !device.stages[stage] || (part !== null && !device.stages[stage].revealIds.includes(part)))
    return {linked, stage: 0, part: null, invalid: true};
  return {linked, stage, part, invalid: false};
}
