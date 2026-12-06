import React, { useState } from 'react';
import { Play } from '@phosphor-icons/react';
import { assetUrl } from '../../../lib/assetUrl';

/*
 * Compact Clean Gaming Mode Hub — smaller, cleanly aligned warm-ivory 3D cards
 * with crisp die-cut 3D stickers (no busy AI background images) for Levels,
 * Survival, and Pass & Play across all 18 training games.
 */

const MODE_STICKERS = {
  levels: 'Assets/brand/stickers-2026/trophy.webp',
  free: 'Assets/brand/stickers-2026/domain-speed.webp',
  chal: 'Assets/brand/stickers-2026/mascot.webp',
  proto3d: 'Assets/brand/stickers-2026/puzzle-cube.webp',
};

const SLOT_CLASS = {
  free: 'ct-mph-slot--survival',
  levels: 'ct-mph-slot--levels',
  chal: 'ct-mph-slot--pass',
  proto3d: 'ct-mph-slot--sat',
};

function ModeCard({ item, isAr, playSfx, hovered, setHovered }) {
  const modeKey = item.k;
  const isHot = hovered === modeKey;
  const sticker = MODE_STICKERS[modeKey] || MODE_STICKERS.levels;

  return (
    <button
      type="button"
      className={`ct-mph-planet duo-mode-card clay-mode-card bb-mode-card-clean bb-mode-card--${modeKey}${
        isHot ? ' is-hot' : ''
      }`}
      onClick={() => {
        playSfx?.('click');
        item.on?.();
      }}
      onMouseEnter={() => setHovered(modeKey)}
      onMouseLeave={() => setHovered(null)}
      onFocus={() => setHovered(modeKey)}
      onBlur={() => setHovered(null)}
      aria-label={item.hint ? `${item.lb} — ${item.hint}` : item.lb}
    >
      <img
        src={assetUrl(sticker)}
        alt=""
        draggable="false"
        className="bb-mode-card-sticker"
        aria-hidden="true"
      />
      <span className="ct-mph-planet-copy bb-mode-card-copy">
        <span className="ct-mph-planet-name">{item.lb}</span>
        {item.hint ? <span className="ct-mph-planet-hint">{item.hint}</span> : null}
      </span>
      <span className="duo-play-btn duo-mode-play-pill bb-mode-play-chip" aria-hidden="true">
        <Play size={13} weight="fill" />
        <span>{isAr ? 'العب' : 'Play'}</span>
      </span>
    </button>
  );
}

/**
 * @param {{
 *   items: Array<{ k: string, lb: string, hint?: string, ic?: string, on: () => void }>,
 *   isAr: boolean,
 *   playSfx?: Function,
 * }} props
 */
export default function ModePlanetHub({ items = [], isAr, playSfx }) {
  const [hovered, setHovered] = useState(null);
  const byKey = Object.fromEntries(items.map((it) => [it.k, it]));
  const orderedKeys = ['levels', 'free', 'chal'];
  const ordered = orderedKeys.map((k) => byKey[k]).filter(Boolean);
  const extras = items.filter((it) => !orderedKeys.includes(it.k));
  const cards = [...ordered, ...extras];

  return (
    <div className="ct-mph duo-mode-hub clay-mode-hub bb-mode-hub-compact" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="ct-mph-constellation bb-mode-constellation" role="group" aria-label={isAr ? 'اختر الوضع' : 'Choose a mode'}>
        {cards.map((item) => (
          <div key={item.k} className={`ct-mph-slot ${SLOT_CLASS[item.k] || ''}`.trim()}>
            <ModeCard
              item={item}
              isAr={isAr}
              playSfx={playSfx}
              hovered={hovered}
              setHovered={setHovered}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
