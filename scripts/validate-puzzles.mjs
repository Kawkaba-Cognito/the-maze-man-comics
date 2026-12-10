import { createServer } from 'vite';

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function cloneGrid(grid) {
  return grid.map((row) => row.slice());
}

/** Independent Bridges solution counter (stops at 2) — verifies uniqueness. */
function countBridgesSolutions(st) {
  const { islands, edges, crossings } = st;
  const nIsl = islands.length;
  const needs = islands.map((i) => i.need);
  const E = edges.length;
  const incident = Array.from({ length: nIsl }, () => []);
  edges.forEach((e, i) => { incident[e.a].push(i); incident[e.b].push(i); });
  const val = new Int8Array(E).fill(-1);
  const sum = new Int16Array(nIsl);
  const rem = new Int16Array(nIsl);
  for (let k = 0; k < nIsl; k++) rem[k] = 2 * incident[k].length;
  const ok = (k) => sum[k] <= needs[k] && sum[k] + rem[k] >= needs[k];
  let count = 0;
  function connected() {
    const parent = [...Array(nIsl).keys()];
    const find = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
    for (let i = 0; i < E; i++) if (val[i] > 0) parent[find(edges[i].a)] = find(edges[i].b);
    const root = find(0);
    for (let k = 1; k < nIsl; k++) if (find(k) !== root) return false;
    return true;
  }
  function rec(pos) {
    if (count >= 2) return;
    if (pos === E) { if (connected()) count++; return; }
    const { a, b } = edges[pos];
    for (let v = 0; v <= 2; v++) {
      if (v > 0) { let bad = false; for (const j of crossings[pos]) if (val[j] > 0) { bad = true; break; } if (bad) continue; }
      val[pos] = v; sum[a] += v; sum[b] += v; rem[a] -= 2; rem[b] -= 2;
      if (ok(a) && ok(b)) rec(pos + 1);
      sum[a] -= v; sum[b] -= v; rem[a] += 2; rem[b] += 2; val[pos] = -1;
    }
  }
  rec(0);
  return count;
}

/** Nonogram solutions are boolean[][]; player cells use 0/1/2. */
function nonogramPlayerFromSolution(solution) {
  return solution.map((row) => row.map((v) => (v ? 1 : 0)));
}

/** Crowns: solution[r] = column of the crown in row r. */
function crownsPlayerFromSolution(n, solution) {
  const player = Array.from({ length: n }, () => Array(n).fill(0));
  for (let r = 0; r < n; r++) player[r][solution[r]] = 2;
  return player;
}

const server = await createServer({
  appType: 'custom',
  server: { middlewareMode: true },
  logLevel: 'error',
});

try {
  const sliding = await server.ssrLoadModule('/src/features/puzzles/games/sliding/slidingEngine.js');
  const takuzu = await server.ssrLoadModule('/src/features/puzzles/games/takuzu/takuzuEngine.js');
  const hitori = await server.ssrLoadModule('/src/features/puzzles/games/hitori/hitoriEngine.js');
  const bridges = await server.ssrLoadModule('/src/features/puzzles/games/bridges/bridgesEngine.js');
  const sudoku = await server.ssrLoadModule('/src/features/puzzles/games/sudoku/sudokuEngine.js');
  const kenken = await server.ssrLoadModule('/src/features/puzzles/games/kenken/kenkenEngine.js');
  const nonogram = await server.ssrLoadModule('/src/features/puzzles/games/nonogram/nonogramEngine.js');
  const kakuro = await server.ssrLoadModule('/src/features/puzzles/games/kakuro/kakuroEngine.js');
  const crowns = await server.ssrLoadModule('/src/features/puzzles/games/crowns/crownsEngine.js');
  const rng = await server.ssrLoadModule('/src/features/puzzles/shared/rng.js');
  const flow = await server.ssrLoadModule('/src/features/puzzles/games/flow/flowEngine.js');
  const tangram = await server.ssrLoadModule('/src/features/puzzles/games/tangram/tangramEngine.js');

  function isCageConnected(cells) {
    if (!cells?.length) return false;
    const keys = new Set(cells.map(([r, c]) => `${r},${c}`));
    const seen = new Set([`${cells[0][0]},${cells[0][1]}`]);
    const queue = [cells[0]];
    while (queue.length) {
      const [r, c] = queue.shift();
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = `${r + dr},${c + dc}`;
        if (keys.has(k) && !seen.has(k)) {
          seen.add(k);
          queue.push([r + dr, c + dc]);
        }
      }
    }
    return seen.size === keys.size;
  }

  // Sizes match src/features/puzzles/registry.js
  for (const size of [3, 4, 5, 6]) {
    const s = sliding.createSlidingPuzzle(size, 100 + size);
    assert(new Set(s.tiles).size === size * size, `Sliding ${size}: duplicate tiles`);
    assert(s.tiles.every((v) => v >= 0 && v < size * size), `Sliding ${size}: invalid tile`);
  }

  for (const size of [4, 6, 8, 10]) {
    const p = takuzu.generateTakuzu(size, 200 + size);
    assert(takuzu.isTakuzuComplete(p.solution, size), `Takuzu ${size}: generated solution invalid`);
    assert(takuzu.isTakuzuSolved({ ...p, player: cloneGrid(p.solution) }), `Takuzu ${size}: solved solution rejected`);
  }

  for (const size of [5, 6, 7, 8]) {
    const p = hitori.generateHitori(size, 300 + size);
    assert(hitori.isHitoriSolved({ ...p, player: cloneGrid(p.solution) }), `Hitori ${size}: solution rejected`);
    assert(!hitori.isHitoriSolved({ ...p, player: Array.from({ length: size }, () => Array(size).fill(false)) }), `Hitori ${size}: empty board marked solved`);
  }

  for (const tier of [7, 9, 11, 13]) {
    const p = bridges.generateBridges(tier, 400 + tier);
    assert(p.islands.length >= bridges.TIERS[tier].minIslands, `Bridges ${tier}: too few islands`);
    const sums = p.islands.map(() => 0);
    p.edges.forEach((e, i) => { sums[e.a] += p.solution[i]; sums[e.b] += p.solution[i]; });
    assert(sums.every((v, k) => v === p.islands[k].need), `Bridges ${tier}: clue/solution mismatch`);
    assert(bridges.isBridgesSolved({ ...p, player: p.solution.slice() }), `Bridges ${tier}: solution rejected`);
    assert(!bridges.isBridgesSolved(p), `Bridges ${tier}: empty board marked solved`);
    assert(countBridgesSolutions(p) === 1, `Bridges ${tier}: solution not unique`);
  }

  for (const size of [4, 6, 9]) {
    const p = sudoku.generateSudoku(size, 500 + size);
    assert(sudoku.isSudokuSolved({ ...p, player: cloneGrid(p.solution) }), `Sudoku ${size}: solution rejected`);
    assert(!sudoku.sudokuHasConflict({ ...p, player: cloneGrid(p.puzzle) }), `Sudoku ${size}: puzzle givens conflict`);
  }

  for (const size of [4, 5, 6, 7]) {
    for (const offset of [600, 1600, 2600]) {
      const p = kenken.generateKenKen(size, offset + size);
      assert(kenken.isKenKenSolved({ ...p, player: cloneGrid(p.solution) }), `KenKen ${size} (${offset}): solution rejected`);
      assert(!kenken.kenKenHasConflict({ ...p, player: Array.from({ length: size }, () => Array(size).fill(0)) }), `KenKen ${size} (${offset}): empty board marked conflict`);
      assert(p.cages.every((cage) => isCageConnected(cage.cells)), `KenKen ${size} (${offset}): disconnected cage found`);
    }
  }

  for (const size of [5, 8, 10]) {
    const p = nonogram.generateNonogram(size, 700 + size);
    assert(
      nonogram.nonogramLineCluesMatch({ ...p, player: nonogramPlayerFromSolution(p.solution) }),
      `Nonogram ${size}: solution rejected`,
    );
  }

  for (const size of [6, 7]) {
    const p = kakuro.generateKakuro(size, 800 + size);
    const solutionPlayer = p.board.map((row) => row.map((cell) => (cell.block ? null : cell.value)));
    assert(kakuro.isKakuroSolved({ ...p, player: solutionPlayer }), `Kakuro ${size}: solution rejected`);
    assert(!kakuro.isKakuroSolved(p), `Kakuro ${size}: empty board marked solved`);
  }

  for (const size of [5, 6, 7, 8]) {
    const p = crowns.generateCrowns(size, 900 + size);
    assert(
      crowns.isCrownsSolved({ ...p, player: crownsPlayerFromSolution(size, p.solution) }),
      `Crowns ${size}: solution rejected`,
    );
    assert(
      !crowns.isCrownsSolved({ ...p, player: Array.from({ length: size }, () => Array(size).fill(0)) }),
      `Crowns ${size}: empty board marked solved`,
    );
  }

  for (const size of [5, 6, 7, 8, 9]) {
    const colors = Math.min(flow.FLOW_COLORS.length, size - 1);
    const p = flow.makeFlow(size, colors, rng.createRng(1000 + size));
    const owner = new Array(size * size).fill(-1);
    p.solution.forEach((seg, c) => seg.forEach((cell) => { owner[cell] = c; }));
    assert(flow.isFlowSolved(owner, p.dots, p.colors, size), `Flow ${size}: generated solution rejected`);
    assert(!flow.isFlowSolved(new Array(size * size).fill(-1), p.dots, p.colors, size), `Flow ${size}: empty board marked solved`);
  }

  for (const size of [4, 5, 6]) {
    const pieceCount = size === 4 ? 5 : size === 5 ? 7 : 9;
    const p = tangram.makeTangram(size, size, pieceCount, rng.createRng(1100 + size));
    const totalCells = p.pieces.reduce((sum, cells) => sum + cells.length, 0);
    assert(totalCells === size * size, `Tangram ${size}: cell sum ${totalCells} != ${size * size}`);
    assert(p.pieces.every((cells) => cells.length > 0 && tangram.rotations(cells).length >= 1), `Tangram ${size}: invalid piece`);
  }

  console.log('All puzzle engine validations passed.');
} finally {
  await server.close();
}
