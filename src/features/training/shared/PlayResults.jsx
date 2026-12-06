import React, { useEffect, useId, useState } from 'react';
import { Flame, Sparkle, Star } from '@phosphor-icons/react';
import { TrainingMenuBar } from './TrainingChrome';
import { STR_COMMON } from './trainingStrings';
import { assetUrl } from '../../../lib/assetUrl';
import StarChestBar from '../../../components/shared/StarChestBar';
/* Its own styles AND its own --fq-* tokens live here. */
import './playHud.css';

/*
 * PlayResults — Unified Victory & Reward Theater + Retry Screen.
 */
export default function PlayResults({
  isAr,
  title,
  headline,
  stats,
  notes,
  extra,
  onAgain,
  onMenu,
  againLabel,
  menuLabel,
  playSfx,
  actions,
  tone = 'neutral',
  reward = null,
}) {
  const L = isAr ? STR_COMMON.ar : STR_COMMON.en;
  const rows = (stats || []).filter(Boolean);
  const lines = (notes || []).filter(Boolean);
  const resultActions = (actions || []).filter(Boolean);
  const titleId = useId();
  const displayTitle = title || L.freeGameOver;

  const isWin = tone === 'success' || (reward?.stars || 0) > 0;
  const earnedStars = reward?.stars || (isWin ? 2 : 0);
  const targetPts = Number(reward?.totalPoints) || 0;
  const [shownPts, setShownPts] = useState(targetPts > 0 ? 0 : targetPts);

  useEffect(() => {
    if (!isWin || earnedStars <= 0) return undefined;
    const timers = [];
    for (let i = 1; i <= Math.min(3, earnedStars); i += 1) {
      timers.push(window.setTimeout(() => {
        playSfx?.(`star${i}`);
      }, 110 + (i - 1) * 160));
    }
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [isWin, earnedStars, playSfx]);

  useEffect(() => {
    if (!targetPts || targetPts <= 0) {
      setShownPts(0);
      return undefined;
    }
    let frame = 0;
    const steps = 14;
    const id = window.setInterval(() => {
      frame += 1;
      setShownPts(Math.min(targetPts, Math.round((frame / steps) * targetPts)));
      if (frame >= steps) window.clearInterval(id);
    }, 24);
    return () => window.clearInterval(id);
  }, [targetPts]);

  return (
    <div className="ct-play-results" dir={isAr ? 'rtl' : 'ltr'}>
      <TrainingMenuBar
        onBack={onMenu}
        playSfx={playSfx}
        variant="paper"
        center={<span className="ct-play-results-kicker">{isAr ? 'النتيجة' : 'Results'}</span>}
      />

      <main className={`ct-play-results-card ct-play-results-card--${tone}${isWin ? ' bb-results-win' : ''}`} aria-labelledby={titleId}>
        {isWin ? (
          <div className="bb-win-stars-arch" aria-label={isAr ? `${earnedStars} من 3 نجوم` : `${earnedStars} of 3 stars`}>
            {[1, 2, 3].map((n) => (
              <span
                key={n}
                className={`bb-win-star-slot bb-win-star-slot--s${n}${n <= earnedStars ? ' is-earned' : ''}`}
                style={{ '--star-delay': `${90 + (n - 1) * 140}ms` }}
              >
                <Star size={n === 2 ? 42 : 32} weight="fill" />
              </span>
            ))}
          </div>
        ) : (
          <img
            src={assetUrl(
              tone === 'retry'
                ? 'Assets/brand/stickers-2026/mascot.webp'
                : 'Assets/brand/stickers-2026/trophy.webp'
            )}
            alt=""
            draggable="false"
            className="bb-results-sticker"
          />
        )}

        <h2 id={titleId} className="ct-play-results-title">{displayTitle}</h2>

        {tone === 'retry' && reward?.nearMiss ? (
          <div className="bb-near-miss-pill">
            <Sparkle size={14} weight="fill" />
            <span>{isAr ? 'قريب جداً! جولة أخرى وتفوز!' : 'So close! One more try!'}</span>
          </div>
        ) : null}

        {isWin && reward ? (
          <div className="bb-reward-chips">
            {targetPts > 0 ? (
              <span className="bb-reward-chip bb-reward-chip--xp">
                <Sparkle size={14} weight="fill" />
                <span>+{shownPts} {isAr ? 'نقطة' : 'pts'}</span>
              </span>
            ) : null}
            {reward.winStreak >= 2 ? (
              <span className="bb-reward-chip bb-reward-chip--streak">
                <Flame size={14} weight="fill" />
                <span>{isAr ? `سلسلة ×${reward.winStreak}` : `Streak ×${reward.winStreak}`}</span>
              </span>
            ) : null}
            {reward.newStars > 0 ? (
              <span className="bb-reward-chip bb-reward-chip--star">
                <Star size={14} weight="fill" />
                <span>+{reward.newStars} ★</span>
              </span>
            ) : null}
          </div>
        ) : null}

        {headline ? (
          <div className="ct-play-results-headline">
            <div className="ct-fq-sbig">{headline.value}</div>
            <div className="ct-fq-ies-lbl">{headline.label}</div>
          </div>
        ) : null}

        {rows.length ? (
          <div className="ct-play-results-stats">
            {rows.map((s, i) => (
              <div className="ct-play-results-stat" key={s.label ?? i}>
                <div className="ct-play-results-stat-v">{s.value}</div>
                <div className="ct-play-results-stat-l">{s.label}</div>
              </div>
            ))}
          </div>
        ) : null}

        {(isWin || (reward && reward.chestReady)) ? (
          <div className="bb-results-chest-wrap">
            <StarChestBar compact isAr={isAr} playSfx={playSfx} />
          </div>
        ) : null}

        {lines.length ? (
          <div className="ct-play-results-notes">
            {lines.map((n, i) => <p key={i}>{n}</p>)}
          </div>
        ) : null}

        {extra ? <div className="ct-play-results-extra">{extra}</div> : null}

        <div className="ct-play-results-actions">
          {resultActions.length ? resultActions.map((action, index) => {
            const isHero = action.key === 'next' || (!action.variant && index === 0) || action.variant === 'primary';
            return (
              <button
                key={action.key || action.label || index}
                type="button"
                className={`ct-fq-btn ${action.variant === 'ghost' ? 'ct-fq-btn-ghost' : 'ct-fq-btn-pri'}${isHero ? ' bb-btn-hero' : ''}`}
                onClick={() => { playSfx?.('click'); action.onClick?.(); }}
              >
                {action.label}
              </button>
            );
          }) : (
            <>
              {onAgain ? (
                <button
                  type="button"
                  className="ct-fq-btn ct-fq-btn-pri bb-btn-hero"
                  onClick={() => { playSfx?.('click'); onAgain(); }}
                >
                  {againLabel || L.freePlayAgain || L.again}
                </button>
              ) : null}
              <button
                type="button"
                className="ct-fq-btn ct-fq-btn-ghost"
                onClick={() => { playSfx?.('click'); onMenu?.(); }}
              >
                {menuLabel || L.menu}
              </button>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
