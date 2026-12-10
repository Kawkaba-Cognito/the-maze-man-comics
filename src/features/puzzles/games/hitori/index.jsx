import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../../../../context/AppContext';
import { TrainingMenuBar, TrainingPlayHeader } from '../../../training/shared/TrainingChrome';
import { getPuzzle } from '../../registry';
import { PUZZLE_UI } from '../../shared/puzzleStrings';
import { TUTORIAL_UI } from '../../shared/tutorialContent';
import { randomSeed } from '../../shared/rng';
import GridSizePicker, { PuzzleHint, PuzzleWinBanner, PuzzleToolbar } from '../../shared/GridSizePicker';
import PuzzleOnboardingLayer from '../../shared/PuzzleOnboardingLayer';
import { usePuzzleTutorial } from '../../shared/usePuzzleTutorial';
import { useOnboardingPlayState } from '../../shared/useOnboardingPlayState';
import { makeHint, makeTrialHint } from '../../shared/useHint';
import { puzzleWinPoints } from '../../../../lib/points';
import {
  generateHitori,
  toggleHitoriCell,
  isHitoriSolved,
  resetHitori,
  hintReveal,
} from './hitoriEngine';

const CONFIG = getPuzzle('hitori');
const PUZZLE_ID = 'hitori';

const SIZE_HINTS = {
  en: { 5: 'Warm-up', 6: 'Classic', 7: 'Tricky', 8: 'Expert' },
  ar: { 5: 'تمهيدي', 6: 'كلاسيكي', 7: 'صعب', 8: 'خبير' },
};

export default function HitoriPuzzle({ onBack }) {
  const { currentLang, playSfx, points, spendPoints } = useApp();
  const isAr = currentLang === 'ar';
  const t = PUZZLE_UI[isAr ? 'ar' : 'en'];
  const tutLabels = TUTORIAL_UI[isAr ? 'ar' : 'en'];
  const { steps, onboarding, startGame, openTutorial } = usePuzzleTutorial(PUZZLE_ID, isAr, {
    onStartGame: (n) => { setSize(n); newGame(n); setScreen('play'); },
    onOnboardingComplete: () => setScreen('hub'),
  });

  const [screen, setScreen] = useState('hub');
  const [size, setSize] = useState(null);
  const [state, setState] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [solved, setSolved] = useState(false);
  const { trialMode, displayState } = useOnboardingPlayState(state, setState, onboarding);
  const view =
    onboarding.phase === 'coached'
      ? 'play'
      : onboarding.phase === 'ready'
        ? 'hub'
        : screen;
  const practiceHint = trialMode
    ? makeTrialHint({ trialState: onboarding.trialState, setTrialState: onboarding.setTrialState, hintReveal, solved: false, isAr })
    : null;

  const newGame = useCallback((gridSize, seed = randomSeed()) => {
    setState(generateHitori(gridSize, seed));
    setElapsed(0);
    setSolved(false);
  }, []);

  useEffect(() => {
    if (screen !== 'play' || solved) return undefined;
    const id = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, [screen, solved]);

  // Win silently when the shading is correct — no live right/wrong feedback.
  useEffect(() => {
    if (trialMode || !state || !isHitoriSolved(state)) return;
    setSolved(true);
    playSfx('win');
  }, [state, playSfx, trialMode]);

  useEffect(() => {
    if (onboarding.phase === 'coached') setScreen('play');
    else if (onboarding.phase === 'ready') setScreen('hub');
  }, [onboarding.phase]);

  const pickSize = (n) => {
    setSize(n);
    startGame(n);
  };

  const hubCenter = (
    <>
      <div className="ct-puzzle-hub-kicker">{t.hubTag}</div>
      <div
        className="ct-puzzle-hub-title"
        style={{ fontFamily: isAr ? "'Cairo', sans-serif" : "'Outfit', system-ui, sans-serif" }}
      >
        {isAr ? CONFIG.nameAr : CONFIG.name}
      </div>
    </>
  );

  if (view === 'hub') {
    return (
      <div className="ct-puzzle-screen ct-puzzle-screen--hub">
        <TrainingMenuBar
          onBack={onBack}
          playSfx={playSfx}
          center={hubCenter}
          hubSpaced
          variant="paper"
          onReplayTutorial={openTutorial}
          replayHint={tutLabels.replayTutorial}
        />
        <div className="ct-puzzle-hub-body">
          {onboarding.shouldRun || onboarding.phase === 'ready' ? (
            <p className="ct-puzzle-hub-sub">
              {isAr ? 'أكمل الدليل والتمرين لاختيار حجم الشبكة.' : 'Complete the tutorial and practice to choose your grid size.'}
            </p>
          ) : (
            <>
              <p className="ct-puzzle-hub-sub">{t.pickGridSub}</p>
              <GridSizePicker
                t={t}
                isAr={isAr}
                sizes={CONFIG.sizes}
                onPick={pickSize}
                playSfx={playSfx}
                hintForSize={(n) => SIZE_HINTS[isAr ? 'ar' : 'en'][n]}
              />
            </>
          )}
        </div>
        <PuzzleOnboardingLayer onboarding={onboarding} config={CONFIG} steps={steps} isAr={isAr} playSfx={playSfx} />
      </div>
    );
  }

  const practiceSub = isAr ? 'تمرين موجّه — تلميحات مجانية' : 'Guided practice — free hints';
  const gridSize = displayState?.size ?? size;

  return (
    <div className={`ct-puzzle-screen ct-puzzle-screen--play${trialMode ? ' ct-puzzle-screen--trial' : ''}`}>
      <TrainingPlayHeader
        isAr={isAr}
        title={isAr ? CONFIG.nameAr : CONFIG.name}
        subtitle={trialMode ? practiceSub : t.gridLabel(size)}
        onMenu={() => {
          if (trialMode) onboarding.skipTrials();
          else setScreen('hub');
        }}
        onTutorial={openTutorial}
        tutorialAriaLabel={tutLabels.howToPlay}
        playSfx={playSfx}
        menuAriaLabel={t.menu}
      />
      <div className="ct-puzzle-play-body">
        {!trialMode && !solved ? <PuzzleHint>{t.hitoriHint}</PuzzleHint> : null}
        {!trialMode && solved ? (
          <PuzzleWinBanner
            t={t}
            elapsed={elapsed}
            playSfx={playSfx}
            puzzleId={PUZZLE_ID}
            size={size}
            basePoints={puzzleWinPoints(size, CONFIG.sizes)}
            awardBase
            onPlayAgain={() => newGame(size)}
            onChangeSize={() => setScreen('hub')}
          />
        ) : null}
        {displayState ? (
          <div className="ct-puzzle-grid-wrap">
            <div className={`ct-puzzle-grid ct-puzzle-grid--hitori ct-puzzle-grid--n${gridSize}`} style={{ '--puzzle-grid-n': gridSize }}>
              {displayState.numbers.map((row, r) =>
                row.map((num, c) => {
                  const shaded = displayState.player[r][c];
                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      className={`ct-puzzle-cell ct-puzzle-cell--hitori${shaded ? ' ct-puzzle-cell--shaded' : ''}`}
                      disabled={solved && !trialMode}
                      onClick={() => {
                        playSfx('click');
                        if (trialMode) onboarding.applyTrialAction({ type: 'toggle', r, c });
                        else setState((s) => toggleHitoriCell(s, r, c));
                      }}
                    >
                      {shaded ? '' : num}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        ) : null}
        {trialMode && practiceHint ? (
          <PuzzleToolbar t={t} playSfx={playSfx} hint={practiceHint} hintOnly />
        ) : null}
        {!trialMode && !solved ? (
          <>
            <div className="ct-puzzle-stats">
              <span>{t.time(elapsed)}</span>
            </div>
            <PuzzleToolbar t={t} playSfx={playSfx} onNew={() => newGame(size)} onReset={() => setState((s) => resetHitori(s))}
              hint={makeHint({ points, spendPoints, solved, state, setState, hintReveal })} />
          </>
        ) : null}
      </div>
      <PuzzleOnboardingLayer onboarding={onboarding} config={CONFIG} steps={steps} isAr={isAr} playSfx={playSfx} />
    </div>
  );
}
