import React, { useState } from 'react';
import { TrainingScreenShell } from '../TrainingScreens';
import { assetUrl } from '../../../../lib/assetUrl';
import LevelGridBody from './LevelGridBody.jsx';
import './planetPath.css';

export const BAND_SIGIL = ['star', 'comet', 'meteor-cluster', 'nebula-bolt', 'warp-gate', 'supernova'];

export const atlasUrl = (file) => assetUrl(`Assets/training/cancel-cosmic-atlas-2026/${file}.webp`);

export default function PlanetPath({
  isAr,
  playSfx,
  onBack,
  title,
  blurb,
  count = 40,
  isUnlocked,
  isDone,
  onPick,
  bands,
  stars,
  help,
  shellClassName = 'cx-page cpp-page',
}) {
  const [helpOpen, setHelpOpen] = useState(false);

  return (
    <TrainingScreenShell
      isAr={isAr}
      playSfx={playSfx}
      onBack={onBack}
      title={title}
      shellClassName={`${shellClassName} bb-levels-shell`}
      onReplayTutorial={help ? () => setHelpOpen(true) : undefined}
      replayHint={help?.open}
    >
      <LevelGridBody
        isAr={isAr}
        playSfx={playSfx}
        blurb={blurb}
        count={count}
        isUnlocked={isUnlocked}
        isDone={isDone}
        onPick={onPick}
        bands={bands}
        stars={stars}
      />

      {help && helpOpen ? (
        <div
          className="cpp-help"
          role="dialog"
          aria-modal="true"
          aria-label={help.title}
          onClick={() => setHelpOpen(false)}
        >
          <div className="cpp-help-card" onClick={(e) => e.stopPropagation()}>
            <h2 className="cpp-help-title">{help.title}</h2>
            <dl className="cpp-help-list">
              {(help.rows || []).map((row) => (
                <div className="cpp-help-row" key={row.k}>
                  <dt className="cpp-help-k">{row.k}</dt>
                  <dd className="cpp-help-v">{row.v}</dd>
                </div>
              ))}
            </dl>
            <button
              type="button"
              className="cpp-help-btn"
              onClick={() => { playSfx?.('click'); setHelpOpen(false); }}
            >
              {help.close || (isAr ? 'إغلاق' : 'Close')}
            </button>
          </div>
        </div>
      ) : null}
    </TrainingScreenShell>
  );
}
