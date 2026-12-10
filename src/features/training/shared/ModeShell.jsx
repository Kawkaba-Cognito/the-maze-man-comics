import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Sword } from '@phosphor-icons/react';
import { TrainingScreenShell, TrainingDifficultySelect, TrainingModeList } from './TrainingScreens';
import { TrainingChallengeHandoff } from './TrainingChrome';
import PassPlaySetup from './PassPlaySetup';
import HubScienceLink from './HubScienceLink';
import SurvivalIntro from './SurvivalIntro';
import { freshSurvivalSeed } from './survival';
import { STR_COMMON } from './trainingStrings';
import { loadJson, saveJson } from '../../../lib/storage';
import { useTrainingTutorial } from './tutorials/useTrainingTutorial';
import { getTrainingMeta } from './tutorials/trainingMeta';
import TrainingOnboardingLayer from './tutorials/TrainingOnboardingLayer';
import { TUTORIAL_UI } from './tutorials/tutorialContent';
import { useCoachRun } from './tutorials/coach/useCoachRun';
import { coachIdFor } from './tutorials/coach/coachRegistry';
import PlayResults from './PlayResults';
import PlanetPath from './PlanetPath/PlanetPath.jsx';
import { useApp } from '../../../context/AppContext';
import { getSavedLevelStars, recordLevelReward } from '../../../lib/rewardSystem';
import '../domains/attention/games/cancellation/cancelAtlas.css';

/*
 * ModeShell — the standard 3-mode flow shared by the newer training games,
 * matched to the reference games (Rush Hour etc.):
 *
 *   menu  → Survival · Levels · Pass n Play
 *   Free       → endless practice, no fail (also what Daily Workout runs)
 *   Levels     → Easy/Medium/Hard → a grid of 100 levels (unlock in order, ✓)
 *   Pass n Play → 2–10 players, N rounds, the SAME board each round (shared
 *                 seed), pass the device between players, ranked results table
 *
 * The game supplies `renderEngine({ mode, diff, level, seed, attempt, onResult, onExit, coach })`:
 *   • Levels:     onResult({ won, score })
 *   • Pass n Play (mode 'passplay'): run a fixed `attempt.trials` then onResult({ score })
 *   • Free:       never resolves (player exits via the in-game back button → onExit)
 * and a `pass` config: { trials, scoreLabel:{en,ar}, lowerBetter, diff }.
 *
 * `coach` is the live-board tutorial run (COACH-PLAN.md) — inert unless the game
 * is listed in `tutorials/coach/coachRegistry.js`. The game calls `coach.begin()`
 * when a round is on screen and pointable, mounts its own coach component while
 * `coach.open`, ends with `coach.end()`, and guards EVERY scored consequence
 * with `coach.openRef.current` — the clock, penalties, the error cap, the
 * auto-win, lives, trialLog and the rating award.
 *
 * Cleared levels per difficulty are persisted in localStorage under `storageKey`.
 */

const DIFF_KEYS = ['easy', 'med', 'hard'];

function loadProg(key) { return loadJson(key, {}) || {}; }
function saveProg(key, st) { saveJson(key, st); }
function seedFor(diff, level) { return ((diff.charCodeAt(0) * 7919) ^ (level * 104729)) >>> 0; }

/*
 * ── LADDER MIGRATION (2026-08-28) ────────────────────────────────────────
 *
 * A game that passes `ladder` has left easy/med/hard behind and runs ONE climb
 * in Levels mode. Games that don't pass it are untouched — the two models
 * coexist on purpose while the platform migrates game by game, because a
 * big-bang switch would strand every game whose curve had not been rewritten
 * yet.
 *
 * Old records are converted ONCE, on first load under the ladder, by mapping
 * the deepest level cleared in each old tier onto the matching third of the new
 * ladder and taking the best. Hard L40 of 100 lands at 2/3 + 40% of a third.
 *
 * ⚠ THE OLD `done` RECORD IS NOT DELETED. It is carried through untouched, so
 * this is reversible: a game can be put back on tiers and the player's history
 * is still there. Migrations that overwrite are how "it erased my progress"
 * happens, and localStorage has no undo.
 *
 * ⚠ Migrated levels are UNLOCKED, not ticked. They go to `reached`, never into
 * `lad` (the cleared list), because marking a level ✓ that the player never
 * played is a lie the grid would tell on every visit.
 */
function migrateToLadder(p, levels) {
  const done = p.done || {};
  const per = levels / DIFF_KEYS.length;
  let reached = 0;
  DIFF_KEYS.forEach((k, i) => {
    const list = Array.isArray(done[k]) ? done[k].filter((n) => Number.isFinite(n)) : [];
    if (!list.length) return;
    // Old tiers were always 100 levels; that is what these records are in.
    reached = Math.max(reached, Math.round(i * per + (Math.max(...list) / 100) * per));
  });
  return Math.max(0, Math.min(levels, reached));
}

export default function ModeShell({
  storageKey,
  gameId: gameIdProp,
  title,
  hints,
  diffLabels,
  levelCount = 100,
  isAr,
  playSfx,
  onBack,
  workoutMode = false,
  renderEngine,
  pass = {},
  scienceId,
  extraItems = [],
  survivalIntro,
  /* { levels } — presence switches this game to the single ladder. See
     migrateToLadder above and shared/difficulty.js for the model. */
  ladder = null,
  /* Optional explicit flag to apply the Inked Atlas theme across all screens.
     Defaults to true if ladder?.planetPath is truthy (e.g. mot, train-switch) or attention games. */
  atlas = false,
}) {
  const gameId = gameIdProp || scienceId;
  const isAtlas = Boolean(
    atlas ||
    ladder?.planetPath ||
    scienceId === 'mot' || scienceId === 'train-switch' ||
    scienceId === 'speed-match' || scienceId === 'math-gates' || scienceId === 'intercept' ||
    scienceId === 'keep-track' || scienceId === 'story-grid' || scienceId === 'paired-associates' ||
    scienceId === 'task-switch' || scienceId === 'mirror-world' || scienceId === 'sort-shift' ||
    scienceId === 'gatekeeper' || scienceId === 'detective' || scienceId === 'rush-hour' ||
    scienceId === 'synonyms' || scienceId === 'trivia' || scienceId === 'wordle' ||
    gameId === 'mot' || gameId === 'train-switch' ||
    gameId === 'speed-match' || gameId === 'math-gates' || gameId === 'intercept' ||
    gameId === 'keep-track' || gameId === 'story-grid' || gameId === 'paired-associates' ||
    gameId === 'task-switch' || gameId === 'mirror-world' || gameId === 'sort-shift' ||
    gameId === 'gatekeeper' || gameId === 'detective' || gameId === 'rush-hour' ||
    gameId === 'synonyms' || gameId === 'trivia' || gameId === 'wordle'
  );
  const tutorial = useTrainingTutorial(gameId, isAr);
  const meta = getTrainingMeta(gameId);
  const tutLabels = TUTORIAL_UI[isAr ? 'ar' : 'en'];

  /*
   * ── The live-board coach (COACH-PLAN.md) ────────────────────────────────
   *
   * `renderEngine` is the one funnel every game's play view already goes
   * through, so wiring the coach here reaches all seventeen ModeShell games at
   * once. This shell owns arming, replay and the persistence flag; the game
   * owns mounting the overlay and guarding its own consequences with
   * `coach.openRef` (see useCoachRun).
   *
   * A game opts in by appearing in `coachRegistry.js` — nothing to pass.
   */
  const startFreeRef = useRef(null);
  const coach = useCoachRun(coachIdFor(gameId), {
    // The lesson lives on a live board, so replaying it means dropping into a
    // real Survival round. Deferred through a ref because `startMode` is
    // declared further down the component.
    onReplay: () => startFreeRef.current?.(),
  });

  /*
   * ⚠ A COACH AND THE RULES CAROUSEL MUST NOT BOTH RUN. A game being converted
   * in Phase 1–3 already has a carousel pack, and leaving both wired would open
   * a slide deck and then a live lesson on the same first visit.
   */
  const onboardingLayer = !coach.enabled && tutorial.onboarding.phase ? (
    <TrainingOnboardingLayer
      onboarding={tutorial.onboarding}
      config={meta}
      steps={tutorial.steps}
      isAr={isAr}
      playSfx={playSfx}
    />
  ) : null;

  /*
   * ⚠ NO LESSON MEANS NO BUTTON.
   *
   * `TrainingChrome` renders the "How to play" button whenever it is handed an
   * `onReplayTutorial`, and this was passing one unconditionally — it is always
   * a truthy `useCallback`. But `getTrainingDiagramSteps` returns null for a
   * game with no pack, `TutorialCarousel` returns null on zero steps, and the
   * result was a button that rendered, took the tap, and did nothing: no error,
   * no warning, no boundary. Six live games shipped that way — keep-track,
   * trivia, gatekeeper, mirror-world, task-switch, sort-shift — including two of
   * the newest games in the app.
   *
   * Same silent-failure family as the blank `{t.cont}` button and the
   * `getLazyGame` → `return null` blocks. A button that does nothing is worse
   * than an absent one, so the button goes until that game's coach lands and
   * `audit:coach` tracks the ones still owed.
   */
  const replayTutorial = coach.enabled
    ? coach.replay
    : (tutorial.steps.length > 0 ? tutorial.openTutorial : undefined);
  const passCfg = { trials: 8, scoreLabel: { en: 'Score', ar: 'النتيجة' }, lowerBetter: false, diff: 'med', ...pass };

  const ladderLevels = Number(ladder?.levels) || 0;
  const isLadder = ladderLevels > 0;
  const effCount = isLadder ? ladderLevels : levelCount;
  const { awardLadderWin, awardTrainingWin, awardPoints } = useApp();

  const [prog, setProg] = useState(() => {
    const p = loadProg(storageKey);
    if (!isLadder) return { done: { easy: [], med: [], hard: [], ...(p.done || {}) } };
    if (Array.isArray(p.lad)) return { ...p, lad: p.lad, reached: p.reached || 0 };
    const migrated = { ...p, lad: [], reached: migrateToLadder(p, ladderLevels) };
    saveProg(storageKey, migrated);
    return migrated;
  });
  const urlCoach = (() => {
    try {
      return typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('coach') === '1';
    } catch {
      return false;
    }
  })();
  const urlPhase = (() => {
    try {
      const q = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('phase') : null;
      if (q && ['menu', 'levels', 'free-intro', 'pp-setup', 'play'].includes(q)) return q;
    } catch { /* ignore */ }
    return null;
  })();
  const [phase, setPhase] = useState(urlPhase || ((workoutMode || urlCoach) ? 'play' : 'menu'));
  const [mode, setMode] = useState(urlPhase === 'free-intro' || urlPhase === 'play' ? 'free' : (workoutMode || urlCoach) ? 'free' : null);
  const [diff, setDiff] = useState(null);
  const [level, setLevel] = useState(null);
  const [result, setResult] = useState(null);

  // Pass n Play state
  const [players, setPlayers] = useState(['Player 1', 'Player 2']);
  const [rounds, setRounds] = useState(2);
  const [ppDiff, setPpDiff] = useState(() => (Number(ladder?.levels) > 0 ? 'mid' : passCfg.diff));
  const [ppView, setPpView] = useState(null);
  const [ppResults, setPpResults] = useState(null);
  const scoresRef = useRef([]);
  const seedRef = useRef(1);
  const freeSeedRef = useRef((workoutMode || urlCoach) ? freshSurvivalSeed() : null);

  /* Ladder games pass no `diffLabels` — they have no difficulties to label. */
  const dm = useMemo(() => Object.fromEntries(DIFF_KEYS.map((k) => [
    k, { label: diffLabels?.[k] ? (isAr ? diffLabels[k].ar : diffLabels[k].en) : '' },
  ])), [diffLabels, isAr]);

  /*
   * Pass n Play still needs a fairness knob: everyone plays the SAME board, so
   * the table has to agree how hard it is. On a ladder that is a level rather
   * than a tier, so the three choices become three depths on the climb. The
   * labels are `L21`-style and therefore language-neutral, which is why no new
   * bilingual strings were needed for them.
   */
  const ppLadder = useMemo(() => {
    if (!isLadder) return null;
    const at = (frac) => Math.max(1, Math.round(frac * ladderLevels));
    return { start: at(0.25), mid: at(0.55), deep: at(0.85) };
  }, [isLadder, ladderLevels]);
  const ppKeys = isLadder ? ['start', 'mid', 'deep'] : DIFF_KEYS;
  const ppDm = useMemo(() => (isLadder
    ? Object.fromEntries(ppKeys.map((k) => [k, { label: `L${ppLadder[k]}` }]))
    : dm), [isLadder, ppLadder, dm]); // eslint-disable-line react-hooks/exhaustive-deps

  const isUnlocked = useCallback(() => true, []);
  const isDone = useCallback((lv) => (isLadder
    ? (prog.lad || []).includes(lv)
    : (prog.done?.[diff] || []).includes(lv)), [prog, diff, isLadder]);

  const goMenu = useCallback(() => { setPhase('menu'); setMode(null); setResult(null); setPpResults(null); }, []);
  /*
   * ⚠ Every shared label on this shell comes from STR_COMMON.
   *
   * ModeShell used to hard-code 25 bilingual literals inline, which meant the
   * shared SHELL disagreed with the shared STRINGS file — 'Choose Difficulty' vs
   * 'Choose difficulty', 'with you' vs 'with this player', 'أضف لاعبَين' vs
   * 'أضف لاعبين', and both Replay and Retry rendering as 'إعادة' so a win and a
   * loss offered the identically-worded button. Twelve games inherit their
   * chrome from here, so a literal typed in this file is a wording fork across
   * most of the platform. Add the label to trainingStrings.js instead.
   */
  const t = isAr ? STR_COMMON.ar : STR_COMMON.en;
  const T = isAr ? title.ar : title.en;
  const levelCountLabel = levelCount.toLocaleString(isAr ? 'ar-EG' : 'en-US');

  const onLevelResult = useCallback((res) => {
    const tierKey = isLadder ? 'lad' : (diff || 'med');
    let reward = null;

    if (mode !== 'free') {
      let baseClaimed = 0;
      if (res.won) {
        baseClaimed = isLadder
          ? (awardLadderWin?.(gameId, level, effCount) ?? 0)
          : (awardTrainingWin?.(gameId, diff, level, levelCount) ?? 0);
      }
      reward = recordLevelReward({
        gameKey: gameId,
        tier: tierKey,
        level,
        res,
        baseClaimedPoints: baseClaimed,
      });
      if (reward.extraBonusPoints > 0) {
        awardPoints?.(reward.extraBonusPoints);
      }

      if (res.won) {
        setProg((p) => {
          let next;
          const tierKey = isLadder ? 'lad' : (diff || 'med');
          const starKey = isLadder ? level : `${tierKey}:${level}`;
          const prevStar = (p.stars || {})[starKey] || 0;
          const nextStars = { ...(p.stars || {}), [starKey]: Math.max(prevStar, reward.stars || 1) };
          if (isLadder) {
            const cur = new Set(p.lad || []); cur.add(level);
            next = { ...p, lad: [...cur], stars: nextStars };
          } else {
            const cur = new Set(p.done?.[diff] || []); cur.add(level);
            next = { ...p, done: { ...p.done, [diff]: [...cur] }, stars: nextStars };
          }
          saveProg(storageKey, next); return next;
        });
      }
    }

    setResult({ ...res, diff, level, reward });
    setPhase('result');
  }, [awardLadderWin, awardPoints, awardTrainingWin, diff, effCount, gameId, isLadder, level, levelCount, mode, storageKey]);

  // ── Pass n Play orchestration ──
  const startPass = useCallback(() => {
    const names = players.map((s, i) => (s.trim() || `Player ${i + 1}`));
    if (names.length < 2) { alert(t.needTwo); return; }
    playSfx?.('click');
    scoresRef.current = names.map(() => []);
    seedRef.current = (Math.random() * 1e9) >>> 0;
    setPpView({ roundIdx: 0, playerIdx: 0 });
    setPhase('pp-handoff');
  }, [players, playSfx, t]);

  const onPassResult = useCallback((res) => {
    const { roundIdx, playerIdx } = ppView;
    scoresRef.current[playerIdx].push(res.score ?? 0);
    let nextPlayer = playerIdx + 1, nextRound = roundIdx;
    if (nextPlayer >= players.length) { nextPlayer = 0; nextRound = roundIdx + 1; seedRef.current = (Math.random() * 1e9) >>> 0; }
    if (nextRound >= rounds) {
      const rows = players.map((s, i) => {
        const list = scoresRef.current[i];
        const total = list.reduce((a, b) => a + b, 0);
        return { name: s.trim() || `Player ${i + 1}`, total };
      }).sort((a, b) => (passCfg.lowerBetter ? a.total - b.total : b.total - a.total));
      setPpResults(rows);
      setPhase('pp-results');
      return;
    }
    setPpView({ roundIdx: nextRound, playerIdx: nextPlayer });
    setPhase('pp-handoff');
  }, [ppView, players, rounds, passCfg.lowerBetter]);

  /* Lets `coach.replay` drop the player into Survival — see the coach block at
     the top of this component. */
  startFreeRef.current = () => {
    setMode('free');
    freeSeedRef.current = freshSurvivalSeed();
    setPhase('play');
  };

  const startMode = (m) => {
    playSfx?.('click');
    setMode(m);
    if (m === 'free') {
      freeSeedRef.current = freshSurvivalSeed();
      setPhase('play');
    }
    // A ladder game has no difficulty screen — that is the whole point of it.
    else if (m === 'levels') setPhase(isLadder ? 'levels' : 'diff');
    else {
      setPpDiff(isLadder ? 'mid' : passCfg.diff);
      setPhase('pp-setup');
    }
  };

  // ── PLAY (engine) ──
  if (phase === 'play') {
    const playSeed = mode === 'levels' ? seedFor(isLadder ? 'lad' : diff, level) : mode === 'free' ? freeSeedRef.current : null;
    /* `coach` is handed to the engine, not to Pass n Play: a tutorial in a
       multiplayer round would teach one player while the others wait. The game
       decides when to `begin()` — normally once a Survival round is on screen
       and pointable. */
    return renderEngine({ mode, diff, level, seed: playSeed, attempt: null, onResult: onLevelResult, onExit: workoutMode ? onBack : goMenu, coach });
  }
  if (phase === 'pp-play') {
    return renderEngine({
      mode: 'passplay',
      diff: isLadder ? null : ppDiff,
      level: isLadder ? ppLadder[ppDiff] : null,
      seed: seedRef.current,
      attempt: { trials: passCfg.trials },
      onResult: onPassResult,
      onExit: goMenu,
    });
  }

  // ── Survival intro ──
  if (phase === 'free-intro') {
    return (
      <div className={isAtlas ? 'cx-atlas' : undefined} style={{ display: 'contents' }}>
        <SurvivalIntro
          isAr={isAr}
          playSfx={playSfx}
          onBack={goMenu}
          title={survivalIntro?.title ? (isAr ? survivalIntro.title.ar : survivalIntro.title.en) : undefined}
          body={survivalIntro?.body ? (isAr ? survivalIntro.body.ar : survivalIntro.body.en) : undefined}
          onReady={() => {
            freeSeedRef.current = freshSurvivalSeed();
            setPhase('play');
          }}
        />
      </div>
    );
  }

  // ── Menu ──
  if (phase === 'menu') {
    const hintTxt = (h) => (h ? (isAr ? h.ar : h.en) : null);
    const items = [
      // Icons come from TrainingModeList defaults (Cosmos planet design).
      { k: 'free', lb: t.freeMode, hint: hintTxt(hints?.free), on: () => startMode('free') },
      { k: 'levels', lb: t.levelMode, hint: hintTxt(hints?.levels), on: () => startMode('levels') },
      { k: 'chal', lb: t.challengeMode, hint: hintTxt(hints?.pass), on: () => startMode('pass') },
      // Optional game-supplied entries (e.g. an assessment) appended after the
      // standard three. Each: { k, ic, lb, hint, on }.
      ...extraItems,
    ];
    return (
      <div className={isAtlas ? 'cx-atlas' : undefined} style={{ display: 'contents' }}>
        <TrainingScreenShell isAr={isAr} playSfx={playSfx} onBack={onBack} title={T} tag={t.tag} hub
          shellClassName={isAtlas ? 'cx-atlas' : ''}
          onReplayTutorial={replayTutorial} replayHint={tutLabels.replayTutorial}>
          <TrainingModeList items={items} isAr={isAr} playSfx={playSfx} />
          <HubScienceLink gameId={scienceId} isAr={isAr} playSfx={playSfx} />
        </TrainingScreenShell>
        {onboardingLayer}
      </div>
    );
  }

  // ── Difficulty (Levels) ──
  if (phase === 'diff') {
    return (
      <div className={isAtlas ? 'cx-atlas' : undefined} style={{ display: 'contents' }}>
        <TrainingDifficultySelect
          isAr={isAr} playSfx={playSfx} onBack={goMenu}
          title={t.pickDiff}
          blurb={isAr ? `${T} · ٣ صعوبات · ${levelCountLabel} مستويات لكلّ منها · افتح بالترتيب` : `${T} · 3 difficulties · ${levelCountLabel} levels each · unlock in order`}
          diffKeys={DIFF_KEYS} dm={dm}
          onPick={(k) => { setDiff(k); setPhase('levels'); }}
        />
      </div>
    );
  }

  // ── Level grid (Unified 5-column 3D Beige Stage Cards across all 18 games) ──
  if (phase === 'levels') {
    const tierKey = isLadder ? 'lad' : (diff || 'med');
    const starLookup = ladder?.stars || ((lv) => getSavedLevelStars(gameId, tierKey, lv) || (prog.stars || {})[`${tierKey}:${lv}`] || (isLadder ? (prog.stars || {})[lv] : 0) || 0);
    return (
      <div className={isAtlas ? 'cx-atlas' : undefined} style={{ display: 'contents' }}>
        <PlanetPath
          isAr={isAr}
          playSfx={playSfx}
          onBack={isLadder ? goMenu : () => setPhase('diff')}
          title={isLadder ? T : `${dm[diff]?.label ?? ''}`}
          blurb={isLadder
            ? t.ladderBlurb(effCount.toLocaleString(isAr ? 'ar-EG' : 'en-US'))
            : (isAr ? `${T} · ${levelCountLabel} مستويات · افتح بالترتيب` : `${T} · ${levelCountLabel} levels · unlock in order`)}
          count={effCount}
          isUnlocked={ladder?.isUnlocked || isUnlocked}
          isDone={ladder?.isDone || isDone}
          sublabel={ladder?.sublabel || ((lv) => `L${lv}`)}
          onPick={(lv) => { setLevel(lv); setMode('levels'); setPhase('play'); }}
          bands={ladder?.bands}
          sections={ladder?.sections}
          stars={starLookup}
          help={ladder?.help}
          bandSigils={ladder?.bandSigils}
          shellClassName={isAtlas ? 'cx-page cpp-page cx-atlas' : 'cx-page cpp-page'}
        />
      </div>
    );
  }

  // ── Levels & Survival result ──
  if (phase === 'result' && result) {
    const isFreeResult = mode === 'free';
    const isLast = result.level >= effCount;
    const score = Number(result.score);
    const summaryNote = typeof result.summary === 'string'
      ? result.summary
      : (result.summary && typeof result.summary === 'object' && result.summary.correct != null)
        ? `✓ ${result.summary.correct}${result.summary.accuracyPct != null ? ` · ${result.summary.accuracyPct}%` : ''}${result.summary.itemsPerMin != null ? ` · ${result.summary.itemsPerMin}/min` : ''}`
        : null;
    const actions = isFreeResult
      ? [
        {
          key: 'again',
          label: t.freePlayAgain,
          variant: 'primary',
          onClick: () => {
            freeSeedRef.current = freshSurvivalSeed();
            setResult(null);
            setPhase('play');
          },
        },
        {
          key: 'menu',
          label: t.menu,
          variant: 'ghost',
          onClick: workoutMode ? onBack : goMenu,
        },
      ]
      : [
        result.won && !isLast ? {
          key: 'next',
          label: t.nextLv,
          onClick: () => { setLevel(result.level + 1); setResult(null); setPhase('play'); },
        } : null,
        {
          key: 'replay',
          label: result.won ? t.replay : t.retry,
          variant: result.won && !isLast ? 'ghost' : 'primary',
          onClick: () => { setResult(null); setPhase('play'); },
        },
        {
          key: 'levels',
          label: t.levels,
          variant: 'ghost',
          onClick: () => { setPhase('levels'); setResult(null); },
        },
      ];
    return (
      <div className={isAtlas ? 'cx-atlas' : undefined} style={{ display: 'contents' }}>
        <div className={`ct-fq-training-shell ct-fq-training-shell--hub-light${isAtlas ? ' cx-atlas' : ''}`}>
          <PlayResults
            isAr={isAr}
            title={isFreeResult ? t.freeGameOver : (result.won ? t.levelCleared : t.notQuite)}
            tone={isFreeResult ? 'neutral' : (result.won ? 'success' : 'retry')}
            headline={isFreeResult
              ? { value: Number.isFinite(score) ? score : (result.correct ?? 0), label: t.score }
              : { value: `L${result.level}`, label: dm[result.diff]?.label || t.levelMode }}
            stats={isFreeResult
              ? (result.correct != null ? [{ value: `✓${result.correct}`, label: isAr ? 'صحيحة' : 'correct' }] : [])
              : (Number.isFinite(score) ? [{ value: score, label: t.score }] : [])}
            notes={summaryNote ? [summaryNote] : []}
            reward={result.reward}
            actions={actions}
            onMenu={isFreeResult ? (workoutMode ? onBack : goMenu) : () => { setPhase('levels'); setResult(null); }}
            playSfx={playSfx}
          />
        </div>
      </div>
    );
  }

  // ── Pass n Play: setup ──
  if (phase === 'pp-setup') {
    return (
      <div className={isAtlas ? 'cx-atlas' : undefined} style={{ display: 'contents' }}>
        <TrainingScreenShell isAr={isAr} playSfx={playSfx} onBack={goMenu} shellClassName={isAtlas ? 'cx-atlas' : ''}>
          <PassPlaySetup
            isAr={isAr}
            playSfx={playSfx}
            diffKeys={ppKeys}
            diffLabels={ppDm}
            diff={ppDiff}
            onDiffChange={setPpDiff}
            players={players}
            onPlayersChange={setPlayers}
            rounds={rounds}
            onRoundsChange={setRounds}
            roundOptions={[1, 2, 3, 4, 5]}
            onStart={startPass}
            labels={{
              difficulty: isLadder ? t.ladderPickLevel : t.chalPickDiff,
              players: t.players,
              addPlayer: t.addPl,
              rounds: t.chalRounds,
              start: <><Sword size="1em" weight="fill" style={{ verticalAlign: '-0.15em', marginInlineEnd: 6 }} />{t.goReady}</>,
            }}
          />
        </TrainingScreenShell>
      </div>
    );
  }

  // ── Pass n Play: handoff ──
  if (phase === 'pp-handoff' && ppView) {
    const name = players[ppView.playerIdx].trim() || `Player ${ppView.playerIdx + 1}`;
    return (
      <div className={isAtlas ? 'cx-atlas' : undefined} style={{ display: 'contents' }}>
        <TrainingChallengeHandoff
          isAr={isAr}
          kicker={t.challengeMode}
          playerName={name}
          roundLine={t.roundNofM(ppView.roundIdx + 1, rounds)}
          instruction={t.passInstruction}
          bullets={[
            t.chalBulletSame,
            t.chalBulletPass,
          ]}
          startLabel={t.readyName(name)}
          onStart={() => setPhase('pp-play')}
          playSfx={playSfx}
        />
      </div>
    );
  }

  // ── Pass n Play: results ──
  if (phase === 'pp-results' && ppResults) {
    return (
      <div className={isAtlas ? 'cx-atlas' : undefined} style={{ display: 'contents' }}>
        <TrainingScreenShell isAr={isAr} playSfx={playSfx} onBack={goMenu} title={t.resultsChalTitle} shellClassName={isAtlas ? 'cx-atlas' : ''}>
          <div className="ct-pp-results">
            {ppResults.map((r, i) => (
              <div key={r.name} className={`ct-pp-res-row${i === 0 ? ' win' : ''}`}>
                <span className="ct-pp-rank">{i === 0 ? '🏆' : i + 1}</span>
                <span className="ct-pp-name">{r.name}</span>
                <span className="ct-pp-score">{r.total} {isAr ? passCfg.scoreLabel.ar : passCfg.scoreLabel.en}</span>
              </div>
            ))}
            <div className="ct-training-modal-actions" style={{ marginTop: 16 }}>
              <button className="ct-training-btn ct-training-btn--pri" onClick={() => { playSfx?.('click'); setPhase('pp-setup'); setPpResults(null); }}>{t.freePlayAgain}</button>
              <button className="ct-training-btn ct-training-btn--ghost" onClick={() => { playSfx?.('click'); goMenu(); }}>{t.menu}</button>
            </div>
          </div>
        </TrainingScreenShell>
      </div>
    );
  }

  return null;
}
