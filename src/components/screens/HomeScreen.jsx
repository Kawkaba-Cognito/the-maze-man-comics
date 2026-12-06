import React, { useState, useCallback, Suspense } from 'react';
import {
  Crown,
  GearSix,
  SquaresFour,
  ArrowLeft,
  ArrowRight,
  SpeakerHigh,
  SpeakerSlash,
  GlobeSimple,
  Play,
  X,
  ChartPolar,
  RocketLaunch,
  Crosshair,
  Target,
  Lightning,
  Calculator,
  Timer,
  BookOpenText,
  Eye,
  TextAa,
  Link as LinkIcon,
  Brain,
  Car,
  Key,
  Detective,
  Swap,
  ArrowsLeftRight,
  Funnel,
  PuzzlePiece,
  Hash,
  Cube,
  GridFour,
  ListNumbers,
  Shuffle,
  MaskHappy,
  FilmSlate,
  MicrophoneStage,
  ChartLineUp,
  Lightbulb,
  Fire,
  Trophy,
  ChatCircleText,
  ArrowsClockwise,
  UsersThree,
  ImageSquare,
  GitBranch,
  Sigma,
} from '@phosphor-icons/react';
import { useApp } from '../../context/AppContext';
import DomainGameStage from '../../features/training/shared/DomainGameStage';
import { getLazyGame } from '../../features/training/lazyGames';
import { getLazyPuzzle } from '../../features/puzzles/lazyGames';
import { PUZZLE_CONFIGS } from '../../features/puzzles/registry';
import { EXPERIMENTS } from '../training/trainingExperimentsData';
import { lazyWithRetry } from '../../lib/lazyWithRetry';
import { assetUrl } from '../../lib/assetUrl';
import GameSticker from '../shared/GameSticker';

const VoidRunnerLazy = lazyWithRetry(
  () => import('../../features/puzzles/games/void-runner'),
  'void-runner'
);

const CANDY_PALETTE = [
  '#FF4A5B', // Coral Red
  '#FFB81C', // Golden Amber
  '#22C8FF', // Sky Cyan
  '#2CE66B', // Emerald Green
  '#A259FF', // Vivid Purple
  '#FF7B1C', // Juicy Orange
  '#FF4DB8', // Candy Pink
];

const DOMAINS_LIST = [
  {
    id: 'attention',
    en: 'Attention',
    ar: 'الانتباه',
    Icon: Crosshair,
    color: '#FF4A5B',
    art: 'Assets/brand/stickers-2026/domain-attention.webp',
  },
  {
    id: 'speed',
    en: 'Speed',
    ar: 'السرعة',
    Icon: Lightning,
    color: '#FFB81C',
    art: 'Assets/brand/stickers-2026/domain-speed.webp',
  },
  {
    id: 'memory',
    en: 'Memory',
    ar: 'الذاكرة',
    Icon: Brain,
    color: '#22C8FF',
    art: 'Assets/brand/stickers-2026/domain-memory.webp',
  },
  {
    id: 'language',
    en: 'Language',
    ar: 'اللغة',
    Icon: ChatCircleText,
    color: '#2CE66B',
    art: 'Assets/brand/stickers-2026/domain-language.webp',
  },
  {
    id: 'reasoning',
    en: 'Reasoning',
    ar: 'الاستدلال',
    Icon: PuzzlePiece,
    color: '#A259FF',
    art: 'Assets/brand/stickers-2026/domain-reasoning.webp',
  },
  {
    id: 'flexibility',
    en: 'Flexibility',
    ar: 'المرونة',
    Icon: ArrowsClockwise,
    color: '#FF7B1C',
    art: 'Assets/brand/stickers-2026/domain-flexibility.webp',
  },
];

const GAME_STICKER_MAP = {
  'cancel-task': 'Assets/game-illustrations/attention-cancellation-v2.webp',
  mot: 'Assets/game-illustrations/attention-target-tracking-v2.webp',
  'train-switch': 'Assets/game-illustrations/attention-spaceship-v2.webp',
  'speed-match': 'Assets/game-illustrations/speed-speed-match-v2.webp',
  'math-gates': 'Assets/game-illustrations/speed-math-gates-v2.webp',
  intercept: 'Assets/game-illustrations/speed-intercept-v2.webp',
  'story-grid': 'Assets/game-illustrations/memory-story-time-v2.webp',
  'keep-track': 'Assets/game-illustrations/memory-keep-track-v2.webp',
  'paired-associates': 'Assets/game-illustrations/memory-pair-match-v2.webp',
  wordle: 'Assets/game-illustrations/language-word-maze-v2.webp',
  synonyms: 'Assets/game-illustrations/language-word-links-v2.webp',
  trivia: 'Assets/game-illustrations/language-trivia-v2.webp',
  'rush-hour': 'Assets/game-illustrations/reasoning-block-escape-v2.webp',
  gatekeeper: 'Assets/game-illustrations/reasoning-gatekeeper-v2.webp',
  detective: 'Assets/game-illustrations/reasoning-detective-v2.webp',
  'mirror-world': 'Assets/game-illustrations/flexibility-mirror-world-v2.webp',
  'task-switch': 'Assets/game-illustrations/flexibility-task-switch-v2.webp',
  'sort-shift': 'Assets/game-illustrations/flexibility-sort-shift-v2.webp',
};

const ICON_MAP = {
  'cancel-task': Crosshair,
  mot: Target,
  'train-switch': RocketLaunch,
  'speed-match': Lightning,
  'math-gates': Calculator,
  intercept: Timer,
  'story-grid': BookOpenText,
  'keep-track': Eye,
  'paired-associates': SquaresFour,
  wordle: TextAa,
  synonyms: LinkIcon,
  trivia: Brain,
  'rush-hour': Car,
  gatekeeper: Key,
  detective: Detective,
  'mirror-world': Swap,
  'task-switch': ArrowsLeftRight,
  'sort-shift': Funnel,
  sudoku: GridFour,
  kenken: Calculator,
  kakuro: Sigma,
  nonogram: ImageSquare,
  takuzu: ListNumbers,
  hitori: Hash,
  crowns: Crown,
  bridges: GitBranch,
  sliding: Shuffle,
  blockburst: Cube,
  flow: LinkIcon,
  tangram: PuzzlePiece,
  imposter: MaskHappy,
  charades: FilmSlate,
  describeit: MicrophoneStage,
  wavelength: ChartLineUp,
  gettoknow: Lightbulb,
  groupwar: Fire,
  thewheel: Trophy,
  'void-runner': RocketLaunch,
};

const TRAINING_GAMES = EXPERIMENTS.filter(
  (exp) => exp.domainId !== 'puzzles' && exp.gameKey && exp.gameKey !== 'puzzles'
);

const SOLO_PUZZLE_ORDER = [
  'sudoku',
  'flow',
  'tangram',
  'bridges',
  'crowns',
  'sliding',
  'nonogram',
  'kenken',
  'takuzu',
  'kakuro',
  'hitori',
  'blockburst',
];

const SOLO_PUZZLES = SOLO_PUZZLE_ORDER.map((id) =>
  PUZZLE_CONFIGS.find((p) => p.id === id)
).filter(Boolean);

const GROUP_GAMES = PUZZLE_CONFIGS.filter((p) => p.category === 'group');

function GameLoading({ isAr }) {
  return (
    <div className="bb-fullscreen-loader">
      <div className="bb-loader-cubes" aria-hidden="true">
        <span style={{ background: '#FF4A5B' }} />
        <span style={{ background: '#FFB81C' }} />
        <span style={{ background: '#22C8FF' }} />
        <span style={{ background: '#2CE66B' }} />
      </div>
      <span>{isAr ? 'جارِ التحميل…' : 'LOADING…'}</span>
    </div>
  );
}

export default function HomeScreen() {
  const {
    currentLang,
    toggleLang,
    sfxEnabled,
    setSfxEnabled,
    playSfx,
    points,
    globalXP,
    setActiveModalGame,
    switchTab,
  } = useApp();
  const isAr = currentLang === 'ar';

  // Navigation state inside our simple Block-Blast-style arcade shell
  const [subView, setSubView] = useState('home'); // 'home' | 'training' | 'puzzles' | 'other'
  const [selectedDomainId, setSelectedDomainId] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Active game / puzzle hosts
  const [activeGameKey, setActiveGameKey] = useState(null);
  const [activeGameDomainId, setActiveGameDomainId] = useState('attention');
  const [activePuzzleKey, setActivePuzzleKey] = useState(null);
  const [voidRunnerOpen, setVoidRunnerOpen] = useState(false);

  const displayScore = Math.max(points || 0, globalXP || 0);
  const BackArrow = isAr ? ArrowRight : ArrowLeft;

  const GameView = activeGameKey ? getLazyGame(activeGameKey) : null;
  const PuzzleView = activePuzzleKey ? getLazyPuzzle(activePuzzleKey) : null;

  const closeAllGames = useCallback(() => {
    playSfx?.('pop');
    setActiveGameKey(null);
    setActivePuzzleKey(null);
    setVoidRunnerOpen(false);
    setActiveModalGame?.(null);
  }, [playSfx, setActiveModalGame]);

  // Close settings modal on Escape
  React.useEffect(() => {
    if (!settingsOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setSettingsOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [settingsOpen]);

  // ── Full-screen active game hosts ──
  if (voidRunnerOpen) {
    return (
      <div className="pz-studio-game pz-theme-spatial pz-studio-game--void" dir={isAr ? 'rtl' : 'ltr'}>
        <Suspense fallback={<GameLoading isAr={isAr} />}>
          <VoidRunnerLazy onBack={closeAllGames} />
        </Suspense>
      </div>
    );
  }

  if (activePuzzleKey && PuzzleView) {
    return (
      <div className="pz-studio-game pz-theme-spatial" dir={isAr ? 'rtl' : 'ltr'}>
        <Suspense fallback={<GameLoading isAr={isAr} />}>
          <PuzzleView onBack={closeAllGames} />
        </Suspense>
      </div>
    );
  }

  if (activeGameKey && GameView) {
    return (
      <div className="duo-game-modal-host" dir={isAr ? 'rtl' : 'ltr'}>
        <DomainGameStage domainId={activeGameDomainId}>
          <Suspense fallback={<GameLoading isAr={isAr} />}>
            <GameView onBack={closeAllGames} />
          </Suspense>
        </DomainGameStage>
      </div>
    );
  }

  // ── 1A. TRAINING -> INSIDE A DOMAIN (THE 3 GAMES) ──
  if (subView === 'training' && selectedDomainId) {
    const domain =
      DOMAINS_LIST.find((d) => d.id === selectedDomainId) || DOMAINS_LIST[0];
    const DomainIcon = domain.Icon;
    const domainGames = TRAINING_GAMES.filter((g) => g.domainId === domain.id);
    const gamePillStyles = [
      'bb-giant-btn--orange',
      'bb-giant-btn--green',
      'bb-giant-btn--blue',
    ];

    return (
      <div className="bb-screen" dir={isAr ? 'rtl' : 'ltr'}>
        <div className="bb-stage">
          <header className="bb-topbar">
            <button
              type="button"
              className="bb-icon-pill"
              onClick={() => {
                playSfx?.('tap');
                setSelectedDomainId(null);
              }}
              aria-label={isAr ? 'رجوع' : 'Back'}
            >
              <BackArrow size={22} weight="bold" />
            </button>

            <div className="bb-topbar-title">
              <img
                src={assetUrl(domain.art)}
                alt=""
                draggable="false"
                className="bb-sticker-mini-medallion"
              />
              <span>{isAr ? domain.ar : domain.en.toUpperCase()}</span>
            </div>

            <div className="bb-best-badge">
              <span>3</span>
            </div>
          </header>

          <div className="bb-domain-games-stack">
            {domainGames.map((game, idx) => {
              const pillVariant = gamePillStyles[idx % gamePillStyles.length];
              return (
                <button
                  key={game.gameKey}
                  type="button"
                  className={`bb-game-choice-btn ${pillVariant}`}
                  onClick={() => {
                    playSfx?.('pop');
                    setActiveGameDomainId(domain.id);
                    setActiveGameKey(game.gameKey);
                    setActiveModalGame?.(game.gameKey);
                  }}
                >
                  <GameSticker gameKey={game.gameKey} size={56} />
                  <span className="bb-game-choice-title">
                    {isAr ? game.titleAr || game.titleEn : game.titleEn}
                  </span>
                  <span className="bb-game-choice-play" aria-hidden="true">
                    <Play size={20} weight="fill" />
                  </span>
                </button>
              );
            })}
          </div>

          <div style={{ height: 12 }} aria-hidden="true" />
        </div>
      </div>
    );
  }

  // ── 1B. TRAINING -> ALL 6 DOMAINS BOARD ──
  if (subView === 'training') {
    return (
      <div className="bb-screen" dir={isAr ? 'rtl' : 'ltr'}>
        <div className="bb-stage">
          <header className="bb-topbar">
            <button
              type="button"
              className="bb-icon-pill"
              onClick={() => {
                playSfx?.('tap');
                setSubView('home');
              }}
              aria-label={isAr ? 'رجوع' : 'Back'}
            >
              <BackArrow size={22} weight="bold" />
            </button>

            <div className="bb-topbar-title">
              <Brain size={24} weight="fill" color="#FFD43B" />
              <span>{isAr ? 'التدريب' : 'TRAINING'}</span>
            </div>

            <div className="bb-best-badge">
              <span>6</span>
            </div>
          </header>

          <div className="bb-domains-board">
            {DOMAINS_LIST.map((dom) => (
                <button
                  key={dom.id}
                  type="button"
                  className="bb-domain-cube"
                  style={{ '--dom-bg': dom.color }}
                  onClick={() => {
                    playSfx?.('pop');
                    setSelectedDomainId(dom.id);
                  }}
                >
                  <span className="bb-domain-sticker-wrap">
                    <img
                      src={assetUrl(dom.art)}
                      alt=""
                      draggable="false"
                      loading="lazy"
                      className="bb-domain-sticker-img"
                    />
                  </span>
                  <span className="bb-domain-cube-name">
                    {isAr ? dom.ar : dom.en}
                  </span>
                  <span className="bb-domain-cube-count">
                    {isAr ? '٣ ألعاب' : '3 GAMES'}
                  </span>
                </button>
            ))}
          </div>

          <div style={{ height: 8 }} aria-hidden="true" />
        </div>
      </div>
    );
  }

  // ── 2. PUZZLES -> ALL SOLO PUZZLES GRID ──
  if (subView === 'puzzles') {
    return (
      <div className="bb-screen bb-screen--scroll" dir={isAr ? 'rtl' : 'ltr'}>
        <div className="bb-stage bb-stage--scroll">
          <header className="bb-topbar">
            <button
              type="button"
              className="bb-icon-pill"
              onClick={() => {
                playSfx?.('tap');
                setSubView('home');
              }}
              aria-label={isAr ? 'رجوع' : 'Back'}
            >
              <BackArrow size={22} weight="bold" />
            </button>

            <div className="bb-topbar-title">
              <PuzzlePiece size={24} weight="fill" color="#56F88A" />
              <span>{isAr ? 'الألغاز' : 'PUZZLES'}</span>
            </div>

            <div className="bb-best-badge">
              <span>{SOLO_PUZZLES.length}</span>
            </div>
          </header>

          <div className="bb-arcade-grid">
            {SOLO_PUZZLES.map((puzzle, idx) => {
              const TileIcon = ICON_MAP[puzzle.id] || PuzzlePiece;
              const bg = CANDY_PALETTE[idx % CANDY_PALETTE.length];
              return (
                <button
                  key={puzzle.id}
                  type="button"
                  className="bb-app-tile"
                  onClick={() => {
                    playSfx?.('pop');
                    setActivePuzzleKey(puzzle.gameKey);
                    setActiveModalGame?.(puzzle.gameKey);
                  }}
                >
                  <span className="bb-app-tile-cube" style={{ background: bg }}>
                    <TileIcon size={32} weight="fill" color="#FFFFFF" />
                  </span>
                  <span className="bb-app-tile-label">
                    {isAr ? puzzle.nameAr : puzzle.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ── 3. OTHER GAMES -> VOID RUNNER + GROUP GAMES ──
  if (subView === 'other') {
    return (
      <div className="bb-screen bb-screen--scroll" dir={isAr ? 'rtl' : 'ltr'}>
        <div className="bb-stage bb-stage--scroll">
          <header className="bb-topbar">
            <button
              type="button"
              className="bb-icon-pill"
              onClick={() => {
                playSfx?.('tap');
                setSubView('home');
              }}
              aria-label={isAr ? 'رجوع' : 'Back'}
            >
              <BackArrow size={22} weight="bold" />
            </button>

            <div className="bb-topbar-title">
              <UsersThree size={24} weight="fill" color="#42D4FF" />
              <span>{isAr ? 'ألعاب أخرى' : 'OTHER GAMES'}</span>
            </div>

            <div className="bb-best-badge">
              <span>{GROUP_GAMES.length + 1}</span>
            </div>
          </header>

          {/* Featured 3D Die-Cut Sticker Banner: Void Runner */}
          <button
            type="button"
            className="bb-void-feature-btn"
            onClick={() => {
              playSfx?.('pop');
              setVoidRunnerOpen(true);
              setActiveModalGame?.('void-runner');
            }}
          >
            <img
              src={assetUrl('Assets/brand/stickers-2026/void-runner.webp')}
              alt=""
              draggable="false"
              className="bb-void-sticker-img"
            />
            <span className="bb-void-feature-copy">
              <span className="bb-void-feature-tag">
                {isAr ? 'طيران ثلاثي الأبعاد' : '3D FLIGHT'}
              </span>
              <span className="bb-void-feature-title">
                {isAr ? 'عدّاء الفضاء · Void Runner' : 'Void Runner'}
              </span>
            </span>
            <span className="bb-game-choice-play" aria-hidden="true">
              <Play size={20} weight="fill" />
            </span>
          </button>

          {/* Group Games Grid */}
          <div className="bb-arcade-grid">
            {GROUP_GAMES.map((game, idx) => {
              const TileIcon = ICON_MAP[game.id] || UsersThree;
              const bg = CANDY_PALETTE[(idx + 1) % CANDY_PALETTE.length];
              return (
                <button
                  key={game.id}
                  type="button"
                  className="bb-app-tile"
                  onClick={() => {
                    playSfx?.('pop');
                    setActivePuzzleKey(game.gameKey);
                    setActiveModalGame?.(game.gameKey);
                  }}
                >
                  <span className="bb-app-tile-cube" style={{ background: bg }}>
                    <TileIcon size={32} weight="fill" color="#FFFFFF" />
                  </span>
                  <span className="bb-app-tile-label">
                    {isAr ? game.nameAr : game.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ── DEFAULT HOME SCREEN: NAYZAK GAMES (Block Blast UI/UX) ──
  const NAYZAK_LETTERS = [
    { ch: 'N', bg: '#FF4A5B', rot: '-5deg', delay: '0s' },
    { ch: 'A', bg: '#FFB81C', rot: '3deg', delay: '0.1s' },
    { ch: 'Y', bg: '#22C8FF', rot: '-3deg', delay: '0.2s' },
    { ch: 'Z', bg: '#2CE66B', rot: '4deg', delay: '0.3s' },
    { ch: 'A', bg: '#A259FF', rot: '-4deg', delay: '0.4s' },
    { ch: 'K', bg: '#FF7B1C', rot: '4deg', delay: '0.5s' },
  ];

  return (
    <div className="bb-screen" dir={isAr ? 'rtl' : 'ltr'}>
      <div className="bb-stage bb-stage--home">
        {/* Top Minimal Corner Bar: Crown Score + Gear Settings */}
        <header className="bb-topbar">
          <div
            className="bb-crown-score"
            aria-label={isAr ? `النقاط ${displayScore}` : `Score ${displayScore}`}
          >
            <Crown size={26} weight="fill" color="#FFD43B" />
            <span>{displayScore}</span>
          </div>

          <button
            type="button"
            className="bb-icon-pill"
            onClick={() => {
              playSfx?.('tap');
              setSettingsOpen(true);
            }}
            aria-label={isAr ? 'الإعدادات' : 'Settings'}
          >
            <GearSix size={24} weight="fill" />
          </button>
        </header>

        {/* Centerpiece: Stacked 3D Candy-Block Logo — NAYZAK GAMES */}
        <div className="bb-logo-hero" aria-label="NAYZAK GAMES">
          <div className="bb-logo-blocks bb-logo-blocks--nayzak" dir="ltr">
            {NAYZAK_LETTERS.map((item, idx) => (
              <span
                key={`${item.ch}-${idx}`}
                className="bb-logo-cube bb-logo-cube--nayzak"
                style={{
                  background: item.bg,
                  '--rot': item.rot,
                  animationDelay: item.delay,
                }}
              >
                {item.ch}
              </span>
            ))}
          </div>
          <div className="bb-logo-blast-row" dir="ltr">
            <span className="bb-logo-blast-word">GAMES</span>
          </div>
          {isAr && <span className="bb-logo-sub">نيزك جيمز</span>}
        </div>

        {/* Bottom Stack: 3 Giant Chunky 3D Pill Buttons with Die-Cut Stickers */}
        <div className="bb-home-actions">
          <button
            type="button"
            className="bb-giant-btn bb-giant-btn--orange"
            onClick={() => {
              playSfx?.('pop');
              setSelectedDomainId(null);
              setSubView('training');
            }}
          >
            <img
              src={assetUrl('Assets/brand/stickers-2026/trophy.webp')}
              alt=""
              draggable="false"
              className="bb-btn-sticker"
            />
            <span>{isAr ? 'التدريب' : 'TRAINING'}</span>
          </button>

          <button
            type="button"
            className="bb-giant-btn bb-giant-btn--green"
            onClick={() => {
              playSfx?.('pop');
              setSubView('puzzles');
            }}
          >
            <img
              src={assetUrl('Assets/brand/stickers-2026/puzzle-cube.webp')}
              alt=""
              draggable="false"
              className="bb-btn-sticker"
            />
            <span>{isAr ? 'الألغاز' : 'PUZZLES'}</span>
          </button>

          <button
            type="button"
            className="bb-giant-btn bb-giant-btn--blue"
            onClick={() => {
              playSfx?.('pop');
              setSubView('other');
            }}
          >
            <img
              src={assetUrl('Assets/brand/stickers-2026/void-runner.webp')}
              alt=""
              draggable="false"
              className="bb-btn-sticker bb-btn-sticker--sm"
            />
            <span>{isAr ? 'ألعاب أخرى' : 'OTHER GAMES'}</span>
          </button>
        </div>
      </div>

      {/* Minimal Settings Popup */}
      {settingsOpen && (
        <div
          className="bb-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="bb-settings-title"
          onClick={() => setSettingsOpen(false)}
        >
          <div className="bb-settings-card" onClick={(e) => e.stopPropagation()}>
            <div className="bb-settings-head">
              <div className="bb-settings-title-wrap">
                <img
                  src={assetUrl('Assets/brand/stickers-2026/mascot.webp')}
                  alt=""
                  draggable="false"
                  className="bb-modal-sticker"
                />
                <h2 id="bb-settings-title">{isAr ? 'الإعدادات' : 'SETTINGS'}</h2>
              </div>
              <button
                type="button"
                className="bb-close-btn"
                onClick={() => setSettingsOpen(false)}
                aria-label={isAr ? 'إغلاق' : 'Close'}
              >
                <X size={20} weight="bold" />
              </button>
            </div>

            <div className="bb-settings-list">
              <button
                type="button"
                role="switch"
                aria-checked={sfxEnabled}
                className="bb-setting-row"
                onClick={() => {
                  const next = !sfxEnabled;
                  setSfxEnabled?.(next);
                  if (next) playSfx?.('pop');
                }}
              >
                <span className="bb-setting-row-left">
                  {sfxEnabled ? (
                    <SpeakerHigh size={22} weight="fill" color="#2CE66B" />
                  ) : (
                    <SpeakerSlash size={22} weight="fill" color="#FF4A5B" />
                  )}
                  <span>{isAr ? 'المؤثرات الصوتية' : 'Sound Effects'}</span>
                </span>
                <span className={`bb-toggle-pill${sfxEnabled ? ' is-on' : ''}`}>
                  {sfxEnabled ? (isAr ? 'مفعّل' : 'ON') : isAr ? 'مغلق' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                className="bb-setting-row"
                onClick={() => {
                  playSfx?.('tap');
                  toggleLang?.();
                }}
              >
                <span className="bb-setting-row-left">
                  <GlobeSimple size={22} weight="fill" color="#22C8FF" />
                  <span>{isAr ? 'اللغة' : 'Language'}</span>
                </span>
                <span className="bb-toggle-pill is-on">
                  {isAr ? 'العربية' : 'English'}
                </span>
              </button>

              <button
                type="button"
                className="bb-setting-row"
                onClick={() => {
                  playSfx?.('tap');
                  setSettingsOpen(false);
                  switchTab?.('profile');
                }}
              >
                <span className="bb-setting-row-left">
                  <ChartPolar size={22} weight="fill" color="#FFD43B" />
                  <span>{isAr ? 'إحصائياتي' : 'My Stats'}</span>
                </span>
                <span className="bb-toggle-pill">{isAr ? '←' : '→'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
