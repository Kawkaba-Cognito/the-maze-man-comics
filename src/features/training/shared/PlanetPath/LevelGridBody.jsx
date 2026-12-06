import React, { useMemo, useLayoutEffect, useRef } from 'react';
import { Lock, Play, Star } from '@phosphor-icons/react';
import StarChestBar from '../../../../components/shared/StarChestBar';
import './planetPath.css';

const BAND_SIZE = 10;

function TileStars({ n = 0 }) {
  return (
    <span className="cpp-tile-stars" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <Star
          key={i}
          size={11}
          weight="fill"
          className={`cpp-tile-star${i < n ? ' is-on' : ''}`}
        />
      ))}
    </span>
  );
}

/**
 * Shared 5-column Warm-Beige 3D banded level grid + StarChestBar + Sticky CTA.
 * Used by both `PlanetPath` and `TrainingLevelGrid`.
 */
export default function LevelGridBody({
  isAr,
  playSfx,
  blurb,
  count = 40,
  isUnlocked,
  isDone,
  onPick,
  bands,
  stars,
}) {
  const levels = useMemo(
    () => Array.from({ length: count }, (_, i) => i + 1),
    [count],
  );

  const frontierLv = useMemo(() => {
    const found = levels.find((lv) => (isUnlocked ? isUnlocked(lv) : true) && !(isDone ? isDone(lv) : false));
    return found ?? levels[levels.length - 1] ?? 1;
  }, [levels, isUnlocked, isDone]);

  const currentRef = useRef(null);
  useLayoutEffect(() => {
    currentRef.current?.scrollIntoView({ block: 'center', behavior: 'auto' });
  }, []);

  const bandCount = Math.ceil(count / BAND_SIZE);

  const stageGroups = useMemo(() => {
    const out = [];
    for (let b = 0; b < bandCount; b += 1) {
      const start = b * BAND_SIZE + 1;
      const end = Math.min((b + 1) * BAND_SIZE, count);
      const slice = [];
      let cleared = 0;
      let earnedBandStars = 0;
      for (let lv = start; lv <= end; lv += 1) {
        const done = isDone ? isDone(lv) : false;
        const rawStar = stars ? Number(stars(lv) || 0) : 0;
        const lvStars = done ? Math.max(1, rawStar) : rawStar;
        if (done) cleared += 1;
        earnedBandStars += lvStars;
        slice.push({
          lv,
          unlocked: isUnlocked ? isUnlocked(lv) : true,
          done,
          stars: lvStars,
          current: lv === frontierLv,
        });
      }
      out.push({
        bandIdx: b,
        start,
        end,
        cleared,
        earnedBandStars,
        maxBandStars: slice.length * 3,
        bandInfo: bands?.[b] || null,
        items: slice,
      });
    }
    return out;
  }, [bandCount, count, isDone, isUnlocked, stars, frontierLv, bands]);

  const earnedStarsTotal = useMemo(
    () => stageGroups.reduce((sum, g) => sum + g.earnedBandStars, 0),
    [stageGroups],
  );

  return (
    <>
      <div className="ct-lv-grid-wrap bb-levels-wrap" dir={isAr ? 'rtl' : 'ltr'}>
        {blurb ? <p className="bb-levels-blurb">{blurb}</p> : null}

        <StarChestBar
          isAr={isAr}
          playSfx={playSfx}
          totalEarned={earnedStarsTotal}
          maxStars={count * 3}
        />

        <div className="cpp-sticky-bar">
          <button
            type="button"
            className="cpp-sticky-play"
            onClick={() => {
              playSfx?.('click');
              onPick(frontierLv);
            }}
          >
            <Play size={18} weight="fill" />
            <span>{isAr ? `العب المستوى ${frontierLv}` : `Play Level ${frontierLv}`}</span>
          </button>
        </div>

        <div className="bb-stage-list">
          {stageGroups.map((stage) => {
            const stageTitle = stage.bandInfo?.title
              || (isAr ? `المرحلة ${stage.bandIdx + 1}` : `Stage ${stage.bandIdx + 1}`);
            const stageSub = stage.bandInfo?.sub || `${stage.start}–${stage.end}`;
            return (
              <section
                key={stage.bandIdx}
                className="bb-stage-card"
                aria-label={`${stageTitle} ${stage.start}-${stage.end}`}
              >
                <header className="bb-stage-head">
                  <div className="bb-stage-head-main">
                    <span className="bb-stage-badge">
                      {isAr ? `${stage.start}–${stage.end}` : `L${stage.start}–${stage.end}`}
                    </span>
                    <div className="bb-stage-titles">
                      <h2 className="bb-stage-title">{stageTitle}</h2>
                      {stage.bandInfo?.title && stageSub ? (
                        <span className="bb-stage-sub">{stageSub}</span>
                      ) : null}
                    </div>
                  </div>
                  <span className="bb-stage-stars-pill">
                    <Star size={13} weight="fill" />
                    <span>{stage.earnedBandStars}/{stage.maxBandStars}</span>
                  </span>
                </header>

                <div className="cpp-grid">
                  {stage.items.map((item) => {
                    const ariaLabel = [
                      isAr ? `المستوى ${item.lv}` : `Level ${item.lv}`,
                      item.done
                        ? (isAr ? `مكتمل ${item.stars} نجوم` : `cleared ${item.stars} stars`)
                        : !item.unlocked
                          ? (isAr ? 'مقفل' : 'locked')
                          : (isAr ? 'متاح' : 'ready'),
                    ].join(', ');

                    return (
                      <button
                        key={item.lv}
                        ref={item.current ? currentRef : undefined}
                        type="button"
                        disabled={!item.unlocked}
                        className={`cpp-node bb-lv-tile${item.done ? ' cpp-node--done is-done' : ''}${item.current ? ' cpp-node--current is-current' : ''}${!item.unlocked ? ' cpp-node--locked is-locked' : ''}`}
                        onClick={() => {
                          if (!item.unlocked) return;
                          playSfx?.('click');
                          onPick(item.lv);
                        }}
                        aria-current={item.current ? 'step' : undefined}
                        aria-label={ariaLabel}
                      >
                        {item.current ? (
                          <span className="cpp-kawkab bb-lv-pip" aria-hidden="true">
                            {isAr ? 'التالي' : 'NEXT'}
                          </span>
                        ) : null}
                        <span className="cpp-num bb-lv-num">{item.lv}</span>
                        {!item.unlocked ? (
                          <span className="bb-lv-lock" aria-hidden="true">
                            <Lock size={12} weight="bold" />
                          </span>
                        ) : (
                          <TileStars n={item.stars} />
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}
