import React, { useCallback, useEffect, useRef, useState } from 'react';
import { TrainingPauseModal, TrainingQuitModal } from './TrainingChrome';
import { STR_COMMON } from './trainingStrings';
import { setTrainingPaused } from './pauseStore';
import { setScenePaused } from './c3dBoot';

/*
 * useGamePause — one pause, wired the same way in every game.
 *
 * ── Why a hook and not "just add a modal" ─────────────────────────────────
 * A correct pause is four things, and hand-writing them per game is how they
 * drift apart:
 *
 *   1. the modal (Cancellation's, so they look identical)
 *   2. the global paused flag, which is what makes useSurvivalCountdown and
 *      nowMs() actually stop — without it the run drains behind the menu,
 *      measured at 34s -> 30s across four paused seconds before this existed
 *   3. freezing the 3D scene clock, for games that have one
 *   4. clearing the flag on quit, or the NEXT game mounts already paused
 *
 * Step 4 is the one that bites: the flag is global, so a game that leaves
 * without unsetting it poisons the whole session. Every exit path here goes
 * through the same function so that cannot happen.
 *
 * ── Use ───────────────────────────────────────────────────────────────────
 *   const pause = useGamePause({ isAr, playSfx, onQuit: onExit, sceneRef });
 *
 *   <PlayHud … pauseOpen={pause.open} onPause={pause.open ? undefined : pause.start} />
 *   {pause.modal}
 *
 * `sceneRef` is optional — pass the element a c3d scene is mounted into and its
 * render clock freezes too. DOM-only games leave it out.
 */
export function useGamePause({ isAr, playSfx, onQuit, sceneRef, onResume, onPause } = {}) {
  // This hook instance's identity in the pause store — see the holders note there.
  const tokenRef = useRef(null);
  if (!tokenRef.current) tokenRef.current = { owner: true };
  const [open, setOpen] = useState(false);
  const [quitOpen, setQuitOpen] = useState(false);
  const L = isAr ? STR_COMMON.ar : STR_COMMON.en;

  const apply = useCallback((paused) => {
    setTrainingPaused(paused, tokenRef.current);
    if (sceneRef?.current) setScenePaused(sceneRef.current, paused);
  }, [sceneRef]);

  /*
   * ⚠ ALWAYS release the flag on unmount. This is not defensive tidying — it is
   * the difference between the app working and not.
   *
   * The paused flag is GLOBAL (one game on screen at a time — see pauseStore).
   * Every consumer honours it: useSurvivalCountdown stops counting, nowMs()
   * stops advancing, and c3d scenes stop stepping. So a game that unmounts
   * while paused leaves the flag set, and the NEXT game mounts already frozen —
   * it renders its background and then nothing happens at all. Reported live as
   * "N-Back gave a blue screen and stopped", and as general lag: that is a
   * scene drawing at dt=0 forever.
   *
   * Easy to hit, because the back button pauses before asking to confirm: pause
   * -> leave by any route that is not the modal's own buttons -> every
   * subsequent game is dead until a full reload.
   */
  useEffect(() => () => setTrainingPaused(false, tokenRef.current), []);

  const start = useCallback(() => {
    playSfx?.('click');
    apply(true);
    setOpen(true);
    onPause?.();
  }, [apply, playSfx, onPause]);

  const stop = useCallback(() => {
    playSfx?.('click');
    apply(false);
    setOpen(false);
    onResume?.();
  }, [apply, playSfx, onResume]);

  const quit = useCallback(() => {
    playSfx?.('click');
    // Always clear the global flag before leaving — see note 4 above.
    apply(false);
    setOpen(false);
    setQuitOpen(false);
    onQuit?.();
  }, [apply, playSfx, onQuit]);

  /*
   * Leaving ALWAYS asks first (user's call, 2026-08-01).
   *
   * Exit used to differ per game — some dropped you straight out, others showed
   * "Quit? This run will be lost". Same button, same icon, two outcomes
   * depending on which game you were in, which reads as the button being broken
   * when it is actually being careful. One behaviour now: confirm, everywhere.
   *
   * The game stays PAUSED behind the confirmation, so thinking about it does not
   * cost you the run you are deciding whether to abandon.
   */
  const requestQuit = useCallback(() => {
    playSfx?.('click');
    if (!open) {
      apply(true);
      onPause?.();
    }
    setQuitOpen(true);
  }, [open, apply, playSfx, onPause]);

  const cancelQuit = useCallback(() => {
    playSfx?.('click');
    setQuitOpen(false);
    // Only resume if the pause menu is not the thing underneath.
    if (!open) {
      apply(false);
      onResume?.();
    }
  }, [apply, playSfx, open, onResume]);

  const modal = (
    <>
      <TrainingPauseModal
        open={open && !quitOpen}
        labels={L}
        showRestart={false}
        onResume={stop}
        onQuitMenu={requestQuit}
      />
      <TrainingQuitModal
        open={quitOpen}
        labels={L}
        onConfirmQuit={quit}
        onKeepPlaying={cancelQuit}
      />
    </>
  );

  return {
    open, quitOpen, start, stop, quit, requestQuit, cancelQuit, modal, labels: L,
  };
}

export default useGamePause;
