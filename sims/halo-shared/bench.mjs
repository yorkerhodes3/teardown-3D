import {keyed, prog, smooth} from '../kit/util.js';

const zero = [0, 0, 0];
const path = (keys, level) => keyed(keys, level, smooth);
const housing = new Set(['enclosure', 'metal-cover', 'cover-screws', 'feet', 'ssd']);
export const isShellPart = part => housing.has(part.id);
export const isRearPort = part => part.firstStage === 0 && part.id !== 'enclosure';
const between = (level, start, end) => prog(level, start, end, smooth);

// Offsets are bench poses, not measured locations or a disassembly sequence. The
// exterior turns as a unit; soldered parts never leave the board or their package.
export function shellPose(level) {
  const turn = smooth(level / .55);
  return {x: 0, y: .64 * Math.sin(turn * Math.PI) - .04 * turn, z: 0, turn: turn * Math.PI};
}

// Local coordinates are the installed unit. Withdraw the jacks, lift clear of
// the rim, then carry and turn the *whole* unit. Closing samples the same path.
export function carrierPose(level) {
  const seat = shellPose(level);
  const unplug = between(level, 2, 2.12), lift = between(level, 2.12, 2.40);
  const across = between(level, 2.40, 2.86), roll = between(level, 2.49, 2.88);
  const land = between(level, 2.86, 3);
  return {x: 1.65 * across, y: seat.y + .56 * lift + .60 * Math.sin(Math.PI * roll) - .627 * land,
    z: -.084 * unplug + .20 * across, turn: seat.turn * (1 - roll)};
}

const cover = [[.67, zero], [.81, [0,-.35,0]], [1, [-1.06,-.55,.44]], [2, [-1.42,-.19,.56]]];
const fastener = [[.60, zero], [.74, [0,-.61,0]], [1, [-1.06,-.83,.44]], [2, [-1.42,-.40,.56]]];
const feet = [[.55, zero], [.67, [0,-.78,0]], [1, [-1.06,-1.03,.44]], [2, [-1.42,-.56,.56]]];
const ssd = [[1, zero], [1.20, [0,-.024,.115]], [1.48, [0,-.34,.115]],
  [1.83, [-.47,-.34,-1.23]], [2, [-.47,.30,-1.23]]];
const cooling = [[3, zero], [3.36,[0,.36,0]], [4,[-.42,.66,-.41]], [5,[-1.02,.16,-.56]]];
const foil = [[4, zero], [4.38,[0,.21,0]], [5,[-.70,.12,.17]]];

export function partOffset(part, level) {
  const {id} = part;
  if (id === 'metal-cover') return path(cover, level);
  if (id === 'feet') return path(feet, level);
  if (id === 'cover-screws') return path(fastener, level);
  if (id === 'ssd') return path(ssd, level);
  if (isShellPart(part) || id === 'baseplate') return zero;
  const boardLift = .20 * between(level, 3, 4) + .09 * between(level, 4, 5);
  const [x,y,z] = id === 'thermal-interface' ? path(foil, level)
    : id === 'cooling-assembly' || id === 'fans' ? path(cooling, level) : zero;
  const fanLift = id === 'fans' ? .16 * between(level,3.35,4) - .10 * between(level,4,5) : 0;
  return [x, y + boardLift + fanLift, z];
}

// Only the package *surface* dissolves for the illustrative role map. No
// silicon leaves its substrate, and the surface is opaque again before seating.
export const capOpacity = level => 1 - between(level,5.08,5.90);
export function contextOpacity(part, level) {
  if (isShellPart(part)) return 1 - .65 * between(level,2.77,3.19);
  if (part.id === 'baseplate') return 1 - .55 * between(level,4.35,5);
  if (part.id === 'cooling-assembly' || part.id === 'fans') return 1 - .38 * between(level,4.4,5);
  return 1;
}

// [target x, y, z, distance, azimuth from +Z, elevation], relative to the work surface.
const cameraKeys = [
  [0, [0, .01, 0, 3.52, .48, .53]],
  [1, [-.33, .53, -.09, 5.55, .51, .56]],
  [2, [-.28, .17, .14, 5.05, .45, .68]],
  [2.57, [.53, .61, .03, 5.38, .47, .61]],
  [3, [1.00, .11, .04, 5.02, .45, .66]],
  [4, [1.44, .43, -.02, 4.50, .46, .74]],
  [5, [1.39, .13, .09, 3.35, .36, .94]],
  [6, [1.65, .14, .116, 1.18, .16, 1.17]],
];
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
