import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Crown,
  GearSix,
  House,
  ArrowCounterClockwise,
  Play,
  SpeakerHigh,
  SpeakerSlash,
  X,
} from '@phosphor-icons/react';
import { useApp } from '../../../../context/AppContext';
import { PUZZLE_UI } from '../../shared/puzzleStrings';
import { createRng, randomSeed } from '../../shared/rng';

const N = 8;
const BEST_KEY = 'mm_blockburst_best';
const COLORS = ['#FF4A5B', '#22C8FF', '#2CE66B', '#FFB81C', '#A259FF', '#FF7B1C', '#FF4DB8'];

/* ── Shapes (base; expanded with rotations) ── */
const BASE = [
  [[0, 0]],
  [[0, 0], [0, 1]],
  [[0, 0], [0, 1], [0, 2]],
  [[0, 0], [0, 1], [0, 2], [0, 3]],
  [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]],
  [[0, 0], [1, 0], [1, 1]],
  [[0, 0], [0, 1], [1, 0], [1, 1]],
  [[0, 0], [0, 1], [0, 2], [1, 0]],
  [[0, 0], [0, 1], [0, 2], [1, 1]],
  [[0, 1], [0, 2], [1, 0], [1, 1]],
  [[0, 0], [0, 1], [1, 1], [1, 2]],
  [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [2, 1]],
  [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]],
];

function normalize(cells) {
  const minR = Math.min(...cells.map((c) => c[0]));
  const minC = Math.min(...cells.map((c) => c[1]));
  return cells
    .map(([r, c]) => [r - minR, c - minC])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}
function rotate(cells) {
  return normalize(cells.map(([r, c]) => [c, -r]));
}
function keyOf(cells) {
  return cells.map((c) => c.join(',')).join(';');
}

const SHAPES = (() => {
  const seen = new Set();
  const out = [];
  BASE.forEach((base) => {
    let cur = normalize(base);
    for (let i = 0; i < 4; i++) {
      const k = keyOf(cur);
      if (!seen.has(k)) {
        seen.add(k);
        const w = Math.max(...cur.map((c) => c[1])) + 1;
        const h = Math.max(...cur.map((c) => c[0])) + 1;
        out.push({ cells: cur, w, h });
      }
      cur = rotate(cur);
    }
  });
  return out;
})();

const emptyBoard = () => Array.from({ length: N }, () => new Array(N).fill(0));

function canPlace(board, cells, row, col) {
  return cells.every(([dr, dc]) => {
    const r = row + dr;
    const c = col + dc;
    return r >= 0 && r < N && c >= 0 && c < N && board[r][c] === 0;
  });
}
function anyMove(board, cells) {
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      if (canPlace(board, cells, r, c)) return true;
    }
  }
  return false;
}
function makePiece(rng) {
  const s = SHAPES[Math.floor(rng() * SHAPES.length)];
  return { ...s, color: 1 + Math.floor(rng() * COLORS.length) };
}

function makeTray(board, rng) {
  const tray = [0, 1, 2].map(() => makePiece(rng));
  if (tray.some((p) => anyMove(board, p.cells))) return tray;
  for (let k = 0; k < 80; k++) {
    const p = makePiece(rng);
    if (anyMove(board, p.cells)) {
      tray[Math.floor(rng() * 3)] = p;
      return tray;
    }
  }
  const mono = SHAPES.find((s) => s.cells.length === 1);
  if (anyMove(board, mono.cells)) {
    tray[0] = { ...mono, color: 1 + Math.floor(rng() * COLORS.length) };
  }
  return tray;
}

export default function BlockBurst({ onBack, onSolved, recruitMode }) {
  const { currentLang, playSfx, awardPoints, sfxEnabled, setSfxEnabled } = useApp();
  const isAr = currentLang === 'ar';
  const t = PUZZLE_UI[isAr ? 'ar' : 'en'];
  const isRecruit = !!recruitMode;

  const rngRef = useRef(createRng(randomSeed()));
  const [board, setBoard] = useState(emptyBoard);
  const [tray, setTray] = useState(() => makeTray(emptyBoard(), rngRef.current));
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => {
    try {
      return parseInt(localStorage.getItem(BEST_KEY) || '0', 10) || 0;
    } catch {
      return 0;
    }
  });
  const [over, setOver] = useState(false);
  const [pauseOpen, setPauseOpen] = useState(false);
  const [drag, setDrag] = useState(null);

  const [combo, setCombo] = useState(0);
  const [callout, setCallout] = useState(null);
  const [shaking, setShaking] = useState(false);
  const [scoreBump, setScoreBump] = useState(false);

  const boardRef = useRef(null);

  const restart = useCallback(() => {
    rngRef.current = createRng(randomSeed());
    setBoard(emptyBoard());
    setTray(makeTray(emptyBoard(), rngRef.current));
    setScore(0);
    setCombo(0);
    setOver(false);
    setPauseOpen(false);
    setDrag(null);
  }, []);

  useEffect(() => {
    if (score > best) {
      setBest(score);
      try {
        localStorage.setItem(BEST_KEY, String(score));
      } catch {
        /* ignore */
      }
    }
  }, [score, best]);

  useEffect(() => {
    if (tray.every((p) => p == null)) {
      setTray(makeTray(board, rngRef.current));
    }
  }, [tray, board]);

  useEffect(() => {
    if (over) return;
    const live = tray.filter(Boolean);
    if (live.length && live.every((p) => !anyMove(board, p.cells))) {
      setOver(true);
      playSfx?.('error');
      awardPoints?.(Math.floor(score / 10));
    }
  }, [board, tray, over, score, playSfx, awardPoints]);

  useEffect(() => {
    if (!isRecruit || !recruitMode?.targetScore) return;
    if (score >= recruitMode.targetScore) {
      playSfx?.('win');
      onSolved?.();
    }
  }, [score, isRecruit, recruitMode, onSolved, playSfx]);

  const computeTarget = useCallback(
    (piece, px, py) => {
      const el = boardRef.current;
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      const cell = rect.width / N;
      const left = px - (piece.w * cell) / 2;
      const top = py - (piece.h * cell) / 2 - cell * 0.9;
      const col = Math.round((left - rect.left) / cell);
      const row = Math.round((top - rect.top) / cell);
      return { row, col, valid: canPlace(board, piece.cells, row, col), cell, rect };
    },
    [board]
  );

  const dragRef = useRef(null);
  dragRef.current = drag;
  const computeTargetRef = useRef(null);
  computeTargetRef.current = computeTarget;
  const commitPlaceRef = useRef(null);
  commitPlaceRef.current = commitPlace;

  const dragIndex = drag ? drag.i : null;
  useEffect(() => {
    if (dragIndex == null) return undefined;
    const move = (e) => {
      const d = dragRef.current;
      if (!d) return;
      const target = computeTargetRef.current?.(d.piece, e.clientX, e.clientY);
      setDrag((cur) => (cur ? { ...cur, x: e.clientX, y: e.clientY, target } : cur));
    };
    const up = (e) => {
      const d = dragRef.current;
      if (d) {
        const target = computeTargetRef.current?.(d.piece, e.clientX, e.clientY);
        if (target && target.valid) commitPlaceRef.current?.(d.i, d.piece, target.row, target.col);
      }
      setDrag(null);
    };
    const cancel = () => setDrag(null);
    window.addEventListener('pointermove', move, { passive: false });
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
    };
  }, [dragIndex]);

  const clearPreview = useMemo(() => {
    const rows = new Set();
    const cols = new Set();
    if (!drag?.target?.valid) return { rows, cols };
    const { row: gr, col: gc } = drag.target;
    const sim = board.map((r2) => r2.slice());
    drag.piece.cells.forEach(([dr, dc]) => {
      sim[gr + dr][gc + dc] = drag.piece.color;
    });
    for (let r = 0; r < N; r++) if (sim[r].every((v) => v !== 0)) rows.add(r);
    for (let c = 0; c < N; c++) {
      let full = true;
      for (let r = 0; r < N; r++) {
        if (sim[r][c] === 0) {
          full = false;
          break;
        }
      }
      if (full) cols.add(c);
    }
    return { rows, cols };
  }, [drag, board]);

  function commitPlace(i, piece, row, col) {
    const b = board.map((row2) => row2.slice());
    piece.cells.forEach(([dr, dc]) => {
      b[row + dr][col + dc] = piece.color;
    });
    const fullRows = [];
    const fullCols = [];
    for (let r = 0; r < N; r++) if (b[r].every((v) => v !== 0)) fullRows.push(r);
    for (let c = 0; c < N; c++) {
      let f = true;
      for (let r = 0; r < N; r++) {
        if (b[r][c] === 0) {
          f = false;
          break;
        }
      }
      if (f) fullCols.push(c);
    }
    fullRows.forEach((r) => {
      for (let c = 0; c < N; c++) b[r][c] = 0;
    });
    fullCols.forEach((c) => {
      for (let r = 0; r < N; r++) b[r][c] = 0;
    });
    const lines = fullRows.length + fullCols.length;
    const nextCombo = lines > 0 ? combo + 1 : 0;
    setCombo(nextCombo);
    const placePts = piece.cells.length;
    const linePts =
      lines > 0
        ? (lines * 10 + (lines > 1 ? (lines - 1) * 10 : 0)) * Math.max(1, nextCombo)
        : 0;
    const gained = placePts + linePts;
    setBoard(b);
    setScore((s) => s + gained);
    setScoreBump(true);
    setTimeout(() => setScoreBump(false), 320);
    if (lines > 0) {
      setShaking(true);
      setTimeout(() => setShaking(false), 300);
      const label =
        lines >= 3
          ? isAr
            ? 'خرافي!'
            : 'UNBELIEVABLE!'
          : lines === 2
          ? isAr
            ? 'مذهل!'
            : 'AMAZING!'
          : nextCombo >= 3
          ? isAr
            ? `كومبو ×${nextCombo}!`
            : `COMBO ×${nextCombo}!`
          : nextCombo === 2
          ? isAr
            ? 'رائع!'
            : 'GREAT!'
          : isAr
          ? 'ممتاز!'
          : 'GOOD!';
      setCallout({ id: Date.now(), text: label });
      setTimeout(
        () => setCallout((cur) => (cur && Date.now() - cur.id >= 850 ? null : cur)),
        950
      );
    }
    setTray((tr) => tr.map((p, idx) => (idx === i ? null : p)));
    playSfx?.(lines > 0 ? 'collect' : 'click');
  }

  function startDrag(i, e) {
    if (over || !tray[i]) return;
    e.preventDefault();
    const piece = tray[i];
    const target = computeTarget(piece, e.clientX, e.clientY);
    setDrag({ i, piece, x: e.clientX, y: e.clientY, target });
  }

  if (isRecruit) {
    const target = recruitMode.targetScore || 50;
    return (
      <div className="mz-rec-blockburst-inner">
        <div className="bb-score mz-rec-bb-score">
          ⚡ {score} / {target}
        </div>
        <div className="bb-board-wrap">
          <div ref={boardRef} className="bb-board mz-rec-bb-board" style={{ touchAction: 'none', direction: 'ltr' }}>
            {board.map((row, r) =>
              row.map((v, c) => {
                let ghost = false;
                let bad = false;
                if (drag?.target) {
                  const { row: gr, col: gc, valid } = drag.target;
                  if (drag.piece.cells.some(([dr, dc]) => gr + dr === r && gc + dc === c)) {
                    ghost = true;
                    bad = !valid;
                  }
                }
                return (
                  <div
                    key={`${r}-${c}`}
                    className={`bb-cell${v ? ' is-filled' : ''}${
                      ghost ? (bad ? ' is-ghost-bad' : ' is-ghost') : ''
                    }`}
                    style={v ? { background: COLORS[(v - 1) % COLORS.length] } : undefined}
                  />
                );
              })
            )}
          </div>
        </div>
        <div className="bb-tray mz-rec-bb-tray">
          {tray.map((piece, i) => (
            <div
              key={i}
              className={`bb-tray-slot${drag?.i === i ? ' is-dragging' : ''}`}
              onPointerDown={(e) => piece && startDrag(i, e)}
            >
              {piece && (
                <div
                  className="bb-piece"
                  style={{
                    direction: 'ltr',
                    gridTemplateColumns: `repeat(${piece.w}, 1fr)`,
                    gridTemplateRows: `repeat(${piece.h}, 1fr)`,
                  }}
                >
                  {Array.from({ length: piece.h }).map((_, rr) =>
                    Array.from({ length: piece.w }).map((__, cc) => {
                      const on = piece.cells.some(([dr, dc]) => dr === rr && dc === cc);
                      return (
                        <div
                          key={`${rr}-${cc}`}
                          className={`bb-pcell${on ? ' on' : ''}`}
                          style={
                            on ? { background: COLORS[(piece.color - 1) % COLORS.length] } : undefined
                          }
                        />
                      );
                    })
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
        {over && (
          <div className="bb-over">
            <Crown size={36} weight="fill" color="#FFD43B" />
            <div className="bb-over-title">{isAr ? 'لا توجد حركات!' : 'NO MORE MOVES'}</div>
            <div className="bb-over-score">{score}</div>
            <div className="bb-over-actions">
              <button
                type="button"
                className="bb-giant-btn bb-giant-btn--green"
                onClick={() => {
                  playSfx?.('pop');
                  restart();
                }}
              >
                <Play size={20} weight="fill" />
                <span>{t.playAgain}</span>
              </button>
            </div>
          </div>
        )}
        {drag &&
          (() => {
            const cell = drag.target?.cell || 28;
            return (
              <div
                className="bb-drag-ghost"
                style={{
                  direction: 'ltr',
                  left: drag.x - (drag.piece.w * cell) / 2,
                  top: drag.y - (drag.piece.h * cell) / 2 - cell * 0.9,
                  width: drag.piece.w * cell,
                  height: drag.piece.h * cell,
                  gridTemplateColumns: `repeat(${drag.piece.w}, 1fr)`,
                  gridTemplateRows: `repeat(${drag.piece.h}, 1fr)`,
                }}
              >
                {Array.from({ length: drag.piece.h }).map((_, rr) =>
                  Array.from({ length: drag.piece.w }).map((__, cc) => {
                    const on = drag.piece.cells.some(([dr, dc]) => dr === rr && dc === cc);
                    return (
                      <div
                        key={`${rr}-${cc}`}
                        className={on ? 'bb-drag-ghost-cell' : undefined}
                        style={{
                          background: on ? COLORS[(drag.piece.color - 1) % COLORS.length] : 'transparent',
                          borderRadius: 6,
                          opacity: on ? 0.94 : 0,
                        }}
                      />
                    );
                  })
                )}
              </div>
            );
          })()}
      </div>
    );
  }

  // ── 1:1 LITERAL BLOCK BLAST! CLASSIC GAMEPLAY SCREEN ──
  return (
    <div className="bb-classic-screen" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="bb-classic-stage">
        {/* Row 1: Back + Crown Best Score (left) + Settings Gear (right) */}
        <header className="bb-classic-top">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {onBack ? (
              <button
                type="button"
                className="bb-icon-pill"
                onClick={() => {
                  playSfx?.('tap');
                  onBack();
                }}
                aria-label={isAr ? 'رجوع' : 'Back'}
              >
                {isAr ? <ArrowRight size={22} weight="bold" /> : <ArrowLeft size={22} weight="bold" />}
              </button>
            ) : null}
            <div className="bb-crown-score" aria-label={isAr ? `أفضل ${best}` : `Best ${best}`}>
              <Crown size={28} weight="fill" color="#FFD43B" />
              <span>{best}</span>
            </div>
          </div>

          <button
            type="button"
            className="bb-icon-pill"
            onClick={() => {
              playSfx?.('tap');
              setPauseOpen(true);
            }}
            aria-label={isAr ? 'القائمة' : 'Menu'}
          >
            <GearSix size={24} weight="fill" />
          </button>
        </header>

        {/* Row 2: Giant Centered Live Score */}
        <div className="bb-classic-score-row">
          <span className={`bb-classic-score${scoreBump ? ' is-bump' : ''}`}>{score}</span>
          {combo > 1 && <span className="bb-combo-pill">×{combo}</span>}
        </div>

        {/* Row 3: Recessed 8×8 Dark-Navy Board */}
        <div className={`bb-board-wrap${shaking ? ' is-shaking' : ''}`}>
          {callout && (
            <div key={callout.id} className="bb-callout-banner" role="status">
              {callout.text}
            </div>
          )}

          <div ref={boardRef} className="bb-board bb-board--classic" style={{ touchAction: 'none', direction: 'ltr' }}>
            {board.map((row, r) =>
              row.map((v, c) => {
                let ghost = false;
                let bad = false;
                if (drag?.target) {
                  const { row: gr, col: gc, valid } = drag.target;
                  if (drag.piece.cells.some(([dr, dc]) => gr + dr === r && gc + dc === c)) {
                    ghost = true;
                    bad = !valid;
                  }
                }
                const willClear = clearPreview.rows.has(r) || clearPreview.cols.has(c);
                return (
                  <div
                    key={`${r}-${c}`}
                    className={`bb-cell${v ? ' is-filled' : ''}${
                      ghost ? (bad ? ' is-ghost-bad' : ' is-ghost') : ''
                    }${willClear ? ' is-clear-preview' : ''}`}
                    style={v ? { background: COLORS[(v - 1) % COLORS.length] } : undefined}
                  />
                );
              })
            )}
          </div>

          {over && (
            <div className="bb-over">
              <Crown size={44} weight="fill" color="#FFD43B" />
              <div className="bb-over-title">{isAr ? 'لا توجد حركات!' : 'NO MORE MOVES'}</div>
              <div className="bb-over-score">{score}</div>
              <div className="bb-over-best">
                {isAr ? `أفضل نتيجة: ${best}` : `BEST: ${best}`}
              </div>
              <div className="bb-over-actions">
                <button
                  type="button"
                  className="bb-giant-btn bb-giant-btn--green"
                  onClick={() => {
                    playSfx?.('pop');
                    restart();
                  }}
                >
                  <Play size={22} weight="fill" />
                  <span>{t.playAgain}</span>
                </button>
                <button
                  type="button"
                  className="bb-giant-btn bb-giant-btn--blue"
                  onClick={() => {
                    playSfx?.('tap');
                    onBack?.();
                  }}
                >
                  <House size={22} weight="fill" />
                  <span>{isAr ? 'الرئيسية' : 'HOME'}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Row 4: Clean Open Piece Tray (No heavy individual slot boxes!) */}
        <div className="bb-tray bb-tray--open">
          {tray.map((piece, i) => (
            <div
              key={i}
              className={`bb-tray-slot bb-tray-slot--open${drag?.i === i ? ' is-dragging' : ''}`}
              onPointerDown={(e) => piece && startDrag(i, e)}
            >
              {piece && (
                <div
                  className="bb-piece"
                  style={{
                    gridTemplateColumns: `repeat(${piece.w}, 1fr)`,
                    gridTemplateRows: `repeat(${piece.h}, 1fr)`,
                  }}
                >
                  {Array.from({ length: piece.h }).map((_, rr) =>
                    Array.from({ length: piece.w }).map((__, cc) => {
                      const on = piece.cells.some(([dr, dc]) => dr === rr && dc === cc);
                      return (
                        <div
                          key={`${rr}-${cc}`}
                          className={`bb-pcell${on ? ' on' : ''}`}
                          style={
                            on ? { background: COLORS[(piece.color - 1) % COLORS.length] } : undefined
                          }
                        />
                      );
                    })
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Floating ghost following the finger */}
      {drag &&
        (() => {
          const cell = drag.target?.cell || 30;
          return (
            <div
              className="bb-drag-ghost"
              style={{
                direction: 'ltr',
                left: drag.x - (drag.piece.w * cell) / 2,
                top: drag.y - (drag.piece.h * cell) / 2 - cell * 0.9,
                width: drag.piece.w * cell,
                height: drag.piece.h * cell,
                gridTemplateColumns: `repeat(${drag.piece.w}, 1fr)`,
                gridTemplateRows: `repeat(${drag.piece.h}, 1fr)`,
              }}
            >
              {Array.from({ length: drag.piece.h }).map((_, rr) =>
                Array.from({ length: drag.piece.w }).map((__, cc) => {
                  const on = drag.piece.cells.some(([dr, dc]) => dr === rr && dc === cc);
                  return (
                    <div
                      key={`${rr}-${cc}`}
                      className={on ? 'bb-drag-ghost-cell' : undefined}
                      style={{
                        background: on ? COLORS[(drag.piece.color - 1) % COLORS.length] : 'transparent',
                        borderRadius: 6,
                        opacity: on ? 0.94 : 0,
                      }}
                    />
                  );
                })
              )}
            </div>
          );
        })()}

      {/* Block Blast Pause / Gear Popup */}
      {pauseOpen && (
        <div
          className="bb-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setPauseOpen(false)}
        >
          <div className="bb-settings-card" onClick={(e) => e.stopPropagation()}>
            <div className="bb-settings-head">
              <h2>{isAr ? 'إيقاف مؤقت' : 'PAUSED'}</h2>
              <button
                type="button"
                className="bb-close-btn"
                onClick={() => setPauseOpen(false)}
                aria-label={isAr ? 'إغلاق' : 'Close'}
              >
                <X size={20} weight="bold" />
              </button>
            </div>

            <div className="bb-pause-actions">
              <button
                type="button"
                className="bb-giant-btn bb-giant-btn--green"
                onClick={() => {
                  playSfx?.('pop');
                  setPauseOpen(false);
                }}
              >
                <Play size={22} weight="fill" />
                <span>{isAr ? 'متابعة' : 'CONTINUE'}</span>
              </button>

              <button
                type="button"
                className="bb-giant-btn bb-giant-btn--orange"
                onClick={() => {
                  playSfx?.('pop');
                  restart();
                }}
              >
                <ArrowCounterClockwise size={22} weight="bold" />
                <span>{isAr ? 'إعادة اللعب' : 'REPLAY'}</span>
              </button>

              <button
                type="button"
                className="bb-giant-btn bb-giant-btn--blue"
                onClick={() => {
                  playSfx?.('tap');
                  setPauseOpen(false);
                  onBack?.();
                }}
              >
                <House size={22} weight="fill" />
                <span>{isAr ? 'الرئيسية' : 'HOME'}</span>
              </button>

              <button
                type="button"
                className="bb-setting-row"
                onClick={() => {
                  const next = !sfxEnabled;
                  setSfxEnabled?.(next);
                  if (next) playSfx?.('pop');
                }}
              >
                <span className="bb-setting-row-left">
                  {sfxEnabled ? (
                    <SpeakerHigh size={22} weight="fill" color="#2CE66B" />
                  ) : (
                    <SpeakerSlash size={22} weight="fill" color="#FF4A5B" />
                  )}
                  <span>{isAr ? 'الصوت' : 'Sound'}</span>
                </span>
                <span className={`bb-toggle-pill${sfxEnabled ? ' is-on' : ''}`}>
                  {sfxEnabled ? (isAr ? 'مفعّل' : 'ON') : isAr ? 'مغلق' : 'OFF'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
