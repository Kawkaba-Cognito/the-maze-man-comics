import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../../../context/AppContext';
import { getPuzzle } from '../../registry';
import { PUZZLE_UI } from '../../shared/puzzleStrings';
import { createRng, randomSeed } from '../../shared/rng';
import GridSizePicker, { PuzzleHint, PuzzleWinBanner, PuzzleToolbar } from '../../shared/GridSizePicker';
import { TrainingMenuBar, TrainingPlayHeader } from '../../../training/shared/TrainingChrome';
import { makeFlow, isFlowSolved, colorConnected, FLOW_COLORS } from './flowEngine';
import { puzzleWinPoints } from '../../../../lib/points';

/*
 * Flow — connect each pair of coloured dots with a path; paths can't cross and
 * every cell must be filled. Drag from a dot to draw. Uses the shared puzzle
 * hub/chrome so it matches the rest of the suite.
 */

const CONFIG = getPuzzle('flow');
const colorsForSize = (n) => Math.min(FLOW_COLORS.length, n - 1);
const adj = (a, b, N) => { const ar = Math.floor(a / N); const ac = a % N; const br = Math.floor(b / N); const bc = b % N; return Math.abs(ar - br) + Math.abs(ac - bc) === 1; };

export default function FlowGame({ onBack }) {
  const { currentLang, playSfx, awardPoints } = useApp();
  const isAr = currentLang === 'ar';
  const t = PUZZLE_UI[isAr ? 'ar' : 'en'];

  const [screen, setScreen] = useState('hub'); // hub · play
  const [size, setSize] = useState(6);
  const [puzzle, setPuzzle] = useState(null);
  const [owner, setOwner] = useState([]);
  const [solved, setSolved] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const pathsRef = useRef([]);
  const drawRef = useRef(null);
  const gridRef = useRef(null);

  const dotMap = useMemo(() => {
    if (!puzzle) return [];
    const m = new Array(puzzle.N * puzzle.N).fill(-1);
    puzzle.dots.forEach(([a, b], c) => { m[a] = c; m[b] = c; });
    return m;
  }, [puzzle]);

  const newGame = useCallback((n, seed = randomSeed()) => {
    const rng = createRng(seed);
    const pz = makeFlow(n, colorsForSize(n), rng);
    const o = new Array(n * n).fill(-1);
    pz.dots.forEach(([a, b], c) => { o[a] = c; o[b] = c; });
    pathsRef.current = pz.dots.map(() => []);
    drawRef.current = null;
    setPuzzle(pz); setOwner(o); setSolved(false); setElapsed(0);
  }, []);

  useEffect(() => {
    if (screen !== 'play' || solved) return undefined;
    const id = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, [screen, solved]);

  const checkSolved = (o) => { if (puzzle && isFlowSolved(o, puzzle.dots, puzzle.colors, puzzle.N)) { setSolved(true); playSfx?.('win'); awardPoints?.(puzzleWinPoints(size, CONFIG.sizes)); } };

  const cellAt = (e) => {
    const g = gridRef.current; if (!g || !puzzle) return -1;
    const r = g.getBoundingClientRect();
    const c = Math.floor(((e.clientX - r.left) / r.width) * puzzle.N);
    const row = Math.floor(((e.clientY - r.top) / r.height) * puzzle.N);
    if (c < 0 || c >= puzzle.N || row < 0 || row >= puzzle.N) return -1;
    return row * puzzle.N + c;
  };
  const isDot = (cell) => dotMap[cell] >= 0;

  const startDraw = (cell) => {
    if (solved || cell < 0) return;
    const o = owner.slice();
    let color;
    if (dotMap[cell] >= 0) {
      color = dotMap[cell];
      pathsRef.current[color].forEach((cc) => { if (!isDot(cc)) o[cc] = -1; });
      pathsRef.current[color] = [cell];
    } else if (owner[cell] >= 0) {
      color = owner[cell];
      const p = pathsRef.current[color];
      const ix = p.indexOf(cell);
      if (ix < 0) return;
      for (let i = ix + 1; i < p.length; i++) if (!isDot(p[i])) o[p[i]] = -1;
      pathsRef.current[color] = p.slice(0, ix + 1);
    } else { return; }
    drawRef.current = { color, last: cell, closed: false };
    o[cell] = color; setOwner(o); playSfx?.('click');
  };

  const stepTo = (cell) => {
    const d = drawRef.current;
    if (!d || d.closed || cell < 0) return;
    const { color, last } = d;
    if (cell === last) return;
    const N = puzzle.N;
    const r0 = Math.floor(last / N); const c0 = last % N;
    const r1 = Math.floor(cell / N); const c1 = cell % N;
    const dist = Math.abs(r1 - r0) + Math.abs(c1 - c0);
    if (dist > 2) return;
    const steps = [cell];
    if (dist === 2) {
      let mid = -1;
      if (r0 === r1 || c0 === c1) {
        mid = Math.trunc((r0 + r1) / 2) * N + Math.trunc((c0 + c1) / 2);
      } else {
        const m1 = r0 * N + c1;
        const m2 = r1 * N + c0;
        const canEnter = (m) => dotMap[m] < 0 || dotMap[m] === color;
        if (owner[m1] < 0 && canEnter(m1)) mid = m1;
        else if (owner[m2] < 0 && canEnter(m2)) mid = m2;
        else if (canEnter(m1)) mid = m1;
        else if (canEnter(m2)) mid = m2;
      }
      if (mid < 0) return;
      steps.unshift(mid);
    }
    const p = pathsRef.current[color];
    const o = owner.slice();
    for (const sc of steps) {
      if (d.closed || !adj(d.last, sc, N)) break;
      if (p.length >= 2 && sc === p[p.length - 2]) {
        const removed = p.pop();
        if (!isDot(removed)) o[removed] = -1;
        d.last = sc;
        continue;
      }
      const dm = dotMap[sc];
      if (dm >= 0 && dm !== color) break;
      if (o[sc] === color && !(dm === color && sc !== p[0])) break;
      if (dm === color && sc !== p[0]) {
        p.push(sc); o[sc] = color; d.last = sc; d.closed = true;
        playSfx?.('collect');
        break;
      }
      if (o[sc] >= 0 && o[sc] !== color) {
        const oc = o[sc]; const op = pathsRef.current[oc]; const oix = op.indexOf(sc);
        if (oix >= 0) {
          for (let i = oix; i < op.length; i++) if (!isDot(op[i])) o[op[i]] = -1;
          pathsRef.current[oc] = op.slice(0, oix);
        }
      }
      p.push(sc); o[sc] = color; d.last = sc;
    }
    setOwner(o);
    checkSolved(o);
  };
  const endDraw = () => { drawRef.current = null; };

  const clearBoard = () => { if (!puzzle) return; const o = new Array(puzzle.N * puzzle.N).fill(-1); puzzle.dots.forEach(([a, b], c) => { o[a] = c; o[b] = c; }); pathsRef.current = puzzle.dots.map(() => []); setOwner(o); setSolved(false); playSfx?.('click'); };

  // ── HUB ──
  if (screen === 'hub') {
    return (
      <div className="ct-puzzle-screen ct-puzzle-screen--hub">
        <TrainingMenuBar onBack={onBack} playSfx={playSfx} variant="paper" hubSpaced
          center={<>
            <div className="ct-puzzle-hub-kicker">{t.hubTag}</div>
            <div className="ct-puzzle-hub-title" style={{ fontFamily: isAr ? "'Cairo', sans-serif" : "'Outfit', system-ui, sans-serif" }}>{isAr ? CONFIG.nameAr : CONFIG.name}</div>
          </>}
        />
        <div className="ct-puzzle-hub-body">
          <p className="ct-puzzle-hub-sub">{t.pickGridSub}</p>
          <GridSizePicker t={t} isAr={isAr} sizes={CONFIG.sizes} playSfx={playSfx} onPick={(n) => { setSize(n); newGame(n); setScreen('play'); }} />
        </div>
      </div>
    );
  }

  // ── PLAY ──
  const N = puzzle.N;
  const connectedCount = puzzle.dots.filter((_, c) => colorConnected(owner, puzzle.dots, c, N)).length;

  return (
    <div className="ct-puzzle-screen ct-puzzle-screen--play">
      <TrainingPlayHeader isAr={isAr} title={isAr ? CONFIG.nameAr : CONFIG.name} subtitle={t.gridLabel(N)} menuAriaLabel={t.menu} playSfx={playSfx} onMenu={() => setScreen('hub')} />
      <div className="ct-puzzle-play-body" style={{ justifyContent: 'flex-start', gap: 10, paddingTop: 12, overflowY: 'auto' }}>
        {!solved ? (
          <PuzzleHint>{isAr ? 'اسحب من نقطة لتصل بين كل لونين دون تقاطع، واملأ كل الخانات.' : 'Drag from a dot to connect each colour pair without crossing — fill every cell.'}</PuzzleHint>
        ) : (
          <PuzzleWinBanner
            t={t}
            elapsed={elapsed}
            playSfx={playSfx}
            puzzleId="flow"
            size={N}
            basePoints={puzzleWinPoints(size, CONFIG.sizes)}
            onPlayAgain={() => newGame(N)}
            onChangeSize={() => setScreen('hub')}
          />
        )}
        <div className="ct-puzzle-grid-wrap">
          <div ref={gridRef} className="ct-flow-board"
            style={{ direction: 'ltr', display: 'grid', gridTemplateColumns: `repeat(${N}, 1fr)`, width: 'min(90vw, 440px)', background: '#fffdf8', border: '2px solid #cdbfa6', borderRadius: 12, overflow: 'hidden', boxShadow: '3px 3px 0 rgba(26,18,8,0.12)', touchAction: 'none', userSelect: 'none', margin: '0 auto' }}
            onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); startDraw(cellAt(e)); }}
            onPointerMove={(e) => { if (drawRef.current) stepTo(cellAt(e)); }}
            onPointerUp={endDraw} onPointerCancel={endDraw}
          >
            {owner.map((own, i) => {
              const r = Math.floor(i / N); const c = i % N;
              const col = own >= 0 ? FLOW_COLORS[own] : null;
              const dot = isDot(i);
              return (
                <div key={i} className="ct-flow-cell" style={{ position: 'relative', aspectRatio: '1', borderRight: c < N - 1 ? '1px solid #eadfca' : 'none', borderBottom: r < N - 1 ? '1px solid #eadfca' : 'none' }}>
                  {col && <div className="ct-flow-path" style={{ position: 'absolute', inset: '14%', borderRadius: 5, background: col, opacity: dot ? 1 : 0.85 }} />}
                  {dot && <div className="ct-flow-dot" style={{ position: 'absolute', inset: '20%', borderRadius: '50%', background: FLOW_COLORS[dotMap[i]], boxShadow: '0 1px 2px rgba(0,0,0,0.3)', border: '2px solid rgba(255,255,255,0.85)' }} />}
                </div>
              );
            })}
          </div>
        </div>
        {!solved ? (
          <>
            <div className="ct-puzzle-stats">
              <span>{isAr ? `موصول ${connectedCount}/${puzzle.colors}` : `Connected ${connectedCount}/${puzzle.colors}`}</span>
              <span>{t.time(elapsed)}</span>
            </div>
            <PuzzleToolbar t={t} playSfx={playSfx} onNew={() => newGame(N)} onReset={clearBoard} />
          </>
        ) : null}
      </div>
    </div>
  );
}
