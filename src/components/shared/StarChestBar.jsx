import React, { useState } from 'react';
import { Flame, Star } from '@phosphor-icons/react';
import { CHEST_TARGET, useRewardState } from '../../lib/rewardSystem';
import { assetUrl } from '../../lib/assetUrl';
import StarChestModal from './StarChestModal';

export default function StarChestBar({
  isAr = false,
  playSfx,
  totalEarned = null,
  maxStars = null,
  compact = false,
}) {
  const rewards = useRewardState();
  const [modalOpen, setModalOpen] = useState(false);

  const chestStars = rewards.chestStars || 0;
  const winStreak = rewards.winStreak || 0;
  const pct = Math.min(100, Math.round((chestStars / CHEST_TARGET) * 100));
  const ready = chestStars >= CHEST_TARGET;
  const remaining = Math.max(0, CHEST_TARGET - chestStars);

  const statusText = ready
    ? (isAr ? 'صندوق النجوم جاهز — اضغط للفتح!' : 'Chest ready — tap to open!')
    : remaining <= 3
      ? (isAr ? `${remaining} ★ فقط للصندوق الذهبي!` : `Only ${remaining} ★ to Golden Chest!`)
      : (isAr ? `صندوق النجوم: ${chestStars} / ${CHEST_TARGET}` : `Star Chest: ${chestStars} / ${CHEST_TARGET}`);

  return (
    <>
      <div
        className={`bb-chest-bar${compact ? ' bb-chest-bar--compact' : ''}${ready ? ' bb-chest-bar--ready' : ''}`}
        dir={isAr ? 'rtl' : 'ltr'}
      >
        {!compact && (totalEarned != null || winStreak >= 2) ? (
          <div className="bb-chest-bar-meta">
            {totalEarned != null && maxStars != null ? (
              <span className="bb-meta-pill bb-meta-pill--stars">
                <Star size={14} weight="fill" />
                <span>{totalEarned} / {maxStars}</span>
              </span>
            ) : null}
            {winStreak >= 2 ? (
              <span className="bb-meta-pill bb-meta-pill--streak">
                <Flame size={14} weight="fill" />
                <span>{isAr ? `سلسلة ×${winStreak}` : `Streak ×${winStreak}`}</span>
              </span>
            ) : null}
          </div>
        ) : null}

        <button
          type="button"
          className={`bb-chest-track-btn${ready ? ' is-ready' : ''}`}
          onClick={() => {
            if (ready) {
              playSfx?.('click');
              setModalOpen(true);
            }
          }}
          disabled={!ready}
          aria-label={statusText}
        >
          <span className="bb-chest-track-head">
            <span className="bb-chest-track-lbl">{statusText}</span>
            <span className="bb-chest-track-num">
              <Star size={13} weight="fill" />
              <span>{Math.min(chestStars, CHEST_TARGET)}/{CHEST_TARGET}</span>
            </span>
          </span>

          <span className="bb-chest-track-rail" aria-hidden="true">
            <span className="bb-chest-track-fill" style={{ width: `${pct}%` }} />
          </span>

          <span className={`bb-chest-trophy-wrap${ready ? ' is-ready' : ''}`} aria-hidden="true">
            <img
              src={assetUrl('Assets/brand/stickers-2026/trophy.webp')}
              alt=""
              draggable="false"
              className="bb-chest-trophy-img"
            />
            {ready ? (
              <span className="bb-chest-open-badge">{isAr ? 'افتح!' : 'OPEN!'}</span>
            ) : null}
          </span>
        </button>
      </div>

      <StarChestModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        isAr={isAr}
        playSfx={playSfx}
      />
    </>
  );
}
