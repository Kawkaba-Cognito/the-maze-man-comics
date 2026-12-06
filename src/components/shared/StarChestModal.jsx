import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Star, Trophy, Sparkle, X } from '@phosphor-icons/react';
import { claimStarChest } from '../../lib/rewardSystem';
import { assetUrl } from '../../lib/assetUrl';
import { useApp } from '../../context/AppContext';

const CONFETTI_PIECES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  tx: `${Math.round(Math.cos((i / 18) * Math.PI * 2) * (76 + (i % 3) * 28))}px`,
  ty: `${Math.round(Math.sin((i / 18) * Math.PI * 2) * (64 + (i % 4) * 22) - 24)}px`,
  rot: `${(i * 47) % 360}deg`,
  delay: `${(i % 6) * 35}ms`,
  colorIdx: i % 5,
}));

export default function StarChestModal({ open, onClose, isAr, playSfx }) {
  const { awardPoints } = useApp();
  const [opened, setOpened] = useState(null);

  useEffect(() => {
    if (!open) {
      setOpened(null);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleOpenChest = () => {
    if (opened) return;
    const res = claimStarChest();
    if (!res) {
      onClose?.();
      return;
    }
    playSfx?.('chest');
    awardPoints?.(res.bonusPoints);
    setOpened(res);
  };

  const titleRanks = isAr
    ? ['بطل البداية', 'صائد النجوم', 'عقل ذهبي', 'أسطورة الألغاز', 'سيد التركيز']
    : ['Rising Star', 'Star Hunter', 'Golden Mind', 'Puzzle Legend', 'Focus Master'];
  const rankName = opened ? titleRanks[(opened.chestsOpened - 1) % titleRanks.length] : '';

  const content = (
    <div
      className="bb-chest-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? 'صندوق النجوم الذهبي' : 'Golden Star Chest'}
      dir={isAr ? 'rtl' : 'ltr'}
      onClick={() => onClose?.()}
    >
      <div className="bb-chest-modal" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="bb-chest-close"
          onClick={() => { playSfx?.('click'); onClose?.(); }}
          aria-label={isAr ? 'إغلاق' : 'Close'}
        >
          <X size={18} weight="bold" />
        </button>

        <div className={`bb-chest-stage${opened ? ' bb-chest-stage--opened' : ' bb-chest-stage--ready'}`}>
          {opened ? (
            <div className="bb-confetti-ring" aria-hidden="true">
              {CONFETTI_PIECES.map((c) => (
                <span
                  key={c.id}
                  className={`bb-confetti-piece bb-confetti-piece--c${c.colorIdx}`}
                  style={{
                    '--tx': c.tx,
                    '--ty': c.ty,
                    '--rot': c.rot,
                    '--d': c.delay,
                  }}
                />
              ))}
            </div>
          ) : null}

          <button
            type="button"
            className="bb-chest-hero-btn"
            onClick={handleOpenChest}
            disabled={!!opened}
            aria-label={isAr ? 'افتح الصندوق' : 'Tap to open chest'}
          >
            <img
              src={assetUrl('Assets/brand/stickers-2026/trophy.webp')}
              alt=""
              draggable="false"
              className="bb-chest-hero-img"
            />
          </button>
        </div>

        {!opened ? (
          <>
            <div className="bb-chest-kicker">
              <Sparkle size={15} weight="fill" />
              <span>{isAr ? 'صندوق النجوم جاهز!' : 'STAR CHEST READY!'}</span>
            </div>
            <h2 className="bb-chest-title">
              {isAr ? 'اضغط لفتح الكأس الذهبي' : 'Tap Trophy to Claim Reward'}
            </h2>
            <p className="bb-chest-sub">
              {isAr
                ? 'جمعت ١٢ نجمة عبر التحديات. افتح صندوقك لتحصل على نقاط إضافية!'
                : 'You earned 12 stars! Crack open your chest for bonus XP points.'}
            </p>
            <button
              type="button"
              className="bb-chest-cta"
              onClick={handleOpenChest}
            >
              <Trophy size={20} weight="fill" />
              <span>{isAr ? 'افتح الآن!' : 'OPEN CHEST!'}</span>
            </button>
          </>
        ) : (
          <>
            <div className="bb-chest-kicker bb-chest-kicker--won">
              <Star size={15} weight="fill" />
              <span>{isAr ? `الصندوق رقم #${opened.chestsOpened}` : `CHEST #${opened.chestsOpened} OPENED`}</span>
            </div>
            <div className="bb-chest-bonus">+{opened.bonusPoints}</div>
            <div className="bb-chest-bonus-lbl">
              {isAr ? 'نقطة إضافية تمت إضافتها' : 'BONUS POINTS CLAIMED'}
            </div>
            <div className="bb-chest-rank-pill">{rankName}</div>
            <button
              type="button"
              className="bb-chest-cta bb-chest-cta--done"
              onClick={() => { playSfx?.('click'); onClose?.(); }}
            >
              {isAr ? 'رائع! متابعة' : 'Awesome! Continue'}
            </button>
          </>
        )}
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : content;
}
