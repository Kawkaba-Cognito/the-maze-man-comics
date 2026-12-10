import React, { useEffect, useState } from 'react';
import { Flame, Sparkle, Star } from '@phosphor-icons/react';
import { sizeTierHint } from './puzzleStrings';
import { usePuzzleFrame } from './PuzzleFrameContext';
import { recordPuzzleReward } from '../../../lib/rewardSystem';
import { useApp } from '../../../context/AppContext';
import StarChestBar from '../../../components/shared/StarChestBar';

const SIZE_MODS = {
  3: 'ct-puzzle-grid-pick--s3',
  4: 'ct-puzzle-grid-pick--s4',
  5: 'ct-puzzle-grid-pick--s5',
  6: 'ct-puzzle-grid-pick--s6',
};

/** Grid-size picker — mirrors training mode cards but for N×N sizes. */
export default function GridSizePicker({ t, isAr, sizes, onPick, playSfx, hintForSize }) {
  return (
    <div className="ct-puzzle-grid-picks" role="group" aria-label={t.pickGrid}>
      {sizes.map((size, idx) => (
        <button
          key={size}
          type="button"
          className={`ct-puzzle-grid-pick ${SIZE_MODS[size] ?? ''}`}
          onClick={() => {
            playSfx('click');
            onPick(size);
          }}
        >
          <span className="ct-puzzle-grid-pick-ic" aria-hidden="true">
            {t.gridLabel(size)}
          </span>
          <span className="ct-puzzle-grid-pick-body">
            <span className="ct-puzzle-grid-pick-lb">{t.gridLabel(size)}</span>
            <span className={`ct-puzzle-grid-pick-hint${isAr ? ' ct-puzzle-grid-pick-hint-ar' : ''}`}>
              {hintForSize ? hintForSize(size) : sizeTierHint(idx, sizes.length, isAr)}
            </span>
          </span>
          <span className="ct-puzzle-grid-pick-chev" aria-hidden="true">
            ›
          </span>
        </button>
      ))}
    </div>
  );
}

export function PuzzleHint({ children }) {
  return <p className="ct-puzzle-hint">{children}</p>;
}

export function PuzzleWinBanner({
  t,
  moves,
  elapsed,
  onPlayAgain,
  onChangeSize,
  playSfx,
  reward: rewardProp,
  isAr: isArProp,
  puzzleId = 'puzzle',
  size = 4,
  basePoints = 12,
  awardBase = false,
}) {
  const ctx = usePuzzleFrame();
  const { currentLang, awardPoints } = useApp();
  const isAr = isArProp ?? ctx?.isAr ?? (currentLang === 'ar');
  const handleChangeSize = onChangeSize ?? ctx?.returnToHub;
  const [standaloneReward, setStandaloneReward] = useState(null);
  const recordedRef = React.useRef(false);

  useEffect(() => {
    if (rewardProp || ctx?.hasFrame || recordedRef.current) return undefined;
    recordedRef.current = true;
    const rec = recordPuzzleReward({ puzzleId, size, elapsed: elapsed ?? 45, moves, basePoints });
    const pts = (awardBase ? basePoints : 0) + (rec.extraBonusPoints || 0);
    if (pts > 0) awardPoints?.(pts);
    setStandaloneReward(rec);
    return undefined;
  }, [rewardProp, ctx?.hasFrame, puzzleId, size, elapsed, moves, basePoints, awardBase, awardPoints]);

  const reward = rewardProp ?? ctx?.winReward ?? standaloneReward;
  const stars = reward?.stars ?? 3;

  useEffect(() => {
    const timers = [];
    for (let i = 1; i <= Math.min(3, stars); i += 1) {
      timers.push(window.setTimeout(() => {
        playSfx?.(`star${i}`);
      }, 100 + (i - 1) * 150));
    }
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [stars, playSfx]);

  return (
    <div className="ct-puzzle-win bb-puzzle-win" role="status" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="bb-win-stars-arch bb-win-stars-arch--compact" aria-label={isAr ? `${stars} نجوم` : `${stars} stars`}>
        {[1, 2, 3].map((n) => (
          <span
            key={n}
            className={`bb-win-star-slot bb-win-star-slot--s${n}${n <= stars ? ' is-earned' : ''}`}
            style={{ '--star-delay': `${80 + (n - 1) * 130}ms` }}
          >
            <Star size={n === 2 ? 36 : 28} weight="fill" />
          </span>
        ))}
      </div>
      <h3 className="ct-puzzle-win-title">{t.solved}</h3>
      {reward ? (
        <div className="bb-reward-chips">
          {reward.totalPoints > 0 ? (
            <span className="bb-reward-chip bb-reward-chip--xp">
              <Sparkle size={14} weight="fill" />
              <span>+{reward.totalPoints} {isAr ? 'نقطة' : 'pts'}</span>
            </span>
          ) : null}
          {reward.winStreak >= 2 ? (
            <span className="bb-reward-chip bb-reward-chip--streak">
              <Flame size={14} weight="fill" />
              <span>{isAr ? `سلسلة ×${reward.winStreak}` : `Streak ×${reward.winStreak}`}</span>
            </span>
          ) : null}
        </div>
      ) : null}
      <p className="ct-puzzle-win-meta">
        {moves != null ? t.moves(moves) : null}
        {moves != null && elapsed != null ? ' · ' : null}
        {elapsed != null ? t.time(elapsed) : null}
      </p>
      <div className="bb-results-chest-wrap">
        <StarChestBar compact isAr={isAr} playSfx={playSfx} />
      </div>
      <div className="ct-puzzle-win-actions">
        <button
          type="button"
          className="ct-training-btn ct-training-btn--pri bb-btn-hero"
          onClick={() => {
            playSfx('click');
            onPlayAgain();
          }}
        >
          {t.playAgain}
        </button>
        <button
          type="button"
          className="ct-training-btn ct-training-btn--ghost"
          onClick={() => {
            playSfx('click');
            handleChangeSize?.();
          }}
        >
          {t.changeSize}
        </button>
      </div>
    </div>
  );
}

export function PuzzleToolbar({ t, onNew, onReset, playSfx, extra, hint, hintOnly }) {
  const [needMsg, setNeedMsg] = React.useState(false);

  const onHintClick = () => {
    if (!hint || hint.disabled) return;
    if (hint.cost > 0 && hint.points < hint.cost) {
      playSfx?.('error');
      setNeedMsg(true);
      setTimeout(() => setNeedMsg(false), 1500);
      return;
    }
    const did = hint.onReveal();
    if (did) {
      if (hint.cost > 0) hint.spendPoints(hint.cost);
      playSfx?.('collect');
    }
  };

  if (hintOnly && hint) {
    return (
      <div className="ct-puzzle-toolbar ct-puzzle-toolbar--hint-only">
        <button
          type="button"
          className="ct-puzzle-tool-btn ct-puzzle-tool-btn--hint"
          disabled={hint.disabled}
          onClick={onHintClick}
        >
          {needMsg ? t.needPoints(hint.cost) : (hint.label ?? t.hintBtn(hint.cost))}
        </button>
      </div>
    );
  }

  return (
    <div className="ct-puzzle-toolbar">
      <button type="button" className="ct-puzzle-tool-btn ct-puzzle-tool-btn--pri" onClick={() => { playSfx('click'); onNew(); }}>
        {t.start}
      </button>
      {onReset ? (
        <button type="button" className="ct-puzzle-tool-btn" onClick={() => { playSfx('click'); onReset(); }}>
          {t.reset}
        </button>
      ) : null}
      {hint ? (
        <button
          type="button"
          className="ct-puzzle-tool-btn ct-puzzle-tool-btn--hint"
          disabled={hint.disabled}
          onClick={onHintClick}
        >
          {needMsg ? t.needPoints(hint.cost) : (hint.label ?? t.hintBtn(hint.cost))}
        </button>
      ) : null}
      {extra}
    </div>
  );
}

export function NumberPad({ max, selected, onPick, onClear, isAr, playSfx }) {
  return (
    <div className="ct-puzzle-numberpad" role="group" aria-label={isAr ? 'لوحة الأرقام' : 'Number pad'}>
      {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          className="ct-puzzle-numkey"
          disabled={!selected}
          onClick={() => {
            playSfx('click');
            onPick(n);
          }}
        >
          {n}
        </button>
      ))}
      <button
        type="button"
        className="ct-puzzle-numkey ct-puzzle-numkey--clear"
        disabled={!selected}
        onClick={() => {
          playSfx('click');
          onClear();
        }}
      >
        {isAr ? 'مسح' : 'Clear'}
      </button>
    </div>
  );
}
