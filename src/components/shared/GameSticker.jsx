import React from 'react';

/**
 * GameSticker — 18 simplified, studio-crafted die-cut gaming stickers,
 * one for each cognitive training game across all 6 domains.
 * Pure crisp vector art with white die-cut sticker outlines, glossy bevels,
 * and zero blurry AI background clutter.
 */
export default function GameSticker({ gameKey, size = 56 }) {
  const renderArt = () => {
    switch (gameKey) {
      /* ── REASONING ─────────────────────────────────────────────────────── */
      case 'rush-hour': // Block Escape: mini tray + red hero block sliding out golden exit arrow
        return (
          <g>
            <rect x="8" y="10" width="44" height="44" rx="11" fill="#2B2118" />
            <rect x="12" y="14" width="36" height="36" rx="8" fill="#4A3A2A" />
            {/* Blocker blocks */}
            <rect x="14" y="16" width="10" height="20" rx="3.5" fill="#22C8FF" stroke="#A6ECFF" strokeWidth="1.2" />
            <rect x="26" y="16" width="20" height="9" rx="3.5" fill="#A259FF" stroke="#D8B8FF" strokeWidth="1.2" />
            <rect x="14" y="38" width="20" height="9" rx="3.5" fill="#2CE66B" stroke="#AEFFC6" strokeWidth="1.2" />
            {/* Red hero escape block sliding right */}
            <rect x="26" y="27" width="22" height="9.5" rx="3.5" fill="#FF4A5B" stroke="#FFD0D5" strokeWidth="1.4" />
            {/* Golden exit arrow */}
            <path d="M49 27 L57 31.75 L49 36.5 Z" fill="#FFD43B" stroke="#FFFFFF" strokeWidth="1.5" strokeLinejoin="round" />
          </g>
        );

      case 'gatekeeper': // The Gate: golden archway + check/cross stamp
        return (
          <g>
            <path d="M12 52 V28 C12 15 20 10 32 10 C44 10 52 15 52 28 V52 Z" fill="#FFB81C" stroke="#FFF0A6" strokeWidth="2" />
            <path d="M20 52 V30 C20 22 25 18 32 18 C39 18 44 22 44 30 V52 Z" fill="#2B2118" />
            <circle cx="24" cy="40" r="8" fill="#2CE66B" stroke="#FFFFFF" strokeWidth="2" />
            <path d="M20.5 40 L23 42.5 L27.8 37.5" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="42" cy="40" r="8" fill="#FF4A5B" stroke="#FFFFFF" strokeWidth="2" />
            <path d="M39 37 L45 43 M45 37 L39 43" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        );

      case 'detective': // Detective: sleek magnifying glass over golden clue
        return (
          <g>
            <line x1="39" y1="39" x2="53" y2="53" stroke="#8A4B16" strokeWidth="8" strokeLinecap="round" />
            <line x1="39" y1="39" x2="53" y2="53" stroke="#FFB81C" strokeWidth="4" strokeLinecap="round" />
            <circle cx="28" cy="28" r="17" fill="#22C8FF" stroke="#FFFFFF" strokeWidth="3.5" />
            <circle cx="28" cy="28" r="12.5" fill="#7CE4FF" />
            <path d="M22 22 C24 19 28 18 31 19" fill="none" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M28 21 L30 26 L35 26.5 L31 30 L32.2 35 L28 32.3 L23.8 35 L25 30 L21 26.5 L26 26 Z" fill="#FFD43B" />
          </g>
        );

      /* ── ATTENTION ─────────────────────────────────────────────────────── */
      case 'cancel-task': // Cancellation: coral bullseye + checkmarked target shape
        return (
          <g>
            <rect x="10" y="10" width="44" height="44" rx="13" fill="#FF4A5B" stroke="#FFB8BF" strokeWidth="2" />
            <circle cx="24" cy="24" r="6" fill="#FFD43B" />
            <rect x="34" y="18" width="12" height="12" rx="3" fill="#FFFFFF" opacity="0.9" />
            <polygon points="24,35 18,46 30,46" fill="#22C8FF" />
            <circle cx="40" cy="40" r="9.5" fill="#2CE66B" stroke="#FFFFFF" strokeWidth="2.2" />
            <path d="M36 40 L39 43 L44.5 37" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );

      case 'mot': // Target Tracking: 3 glowing orbiting star orbs
        return (
          <g>
            <ellipse cx="32" cy="32" rx="22" ry="12" fill="none" stroke="#FFD43B" strokeWidth="2.8" transform="rotate(-24 32 32)" />
            <ellipse cx="32" cy="32" rx="22" ry="12" fill="none" stroke="#22C8FF" strokeWidth="2.8" transform="rotate(32 32 32)" />
            <circle cx="32" cy="32" r="9" fill="#FF4A5B" stroke="#FFFFFF" strokeWidth="2.2" />
            <circle cx="15" cy="24" r="6.5" fill="#FFD43B" stroke="#FFFFFF" strokeWidth="2" />
            <circle cx="49" cy="39" r="6.5" fill="#2CE66B" stroke="#FFFFFF" strokeWidth="2" />
          </g>
        );

      case 'train-switch': // Spaceship Docking: mini rocket + docking bay
        return (
          <g>
            <rect x="10" y="38" width="44" height="14" rx="6" fill="#22C8FF" stroke="#A8ECFF" strokeWidth="2" />
            <rect x="24" y="42" width="16" height="6" rx="3" fill="#FFD43B" />
            <path d="M32 10 C39 16 42 25 42 34 H22 C22 25 25 16 32 10 Z" fill="#FF4A5B" stroke="#FFFFFF" strokeWidth="2" />
            <circle cx="32" cy="24" r="4.5" fill="#7CE4FF" stroke="#FFFFFF" strokeWidth="1.5" />
            <path d="M22 30 L15 36 H22 Z M42 30 L49 36 H42 Z" fill="#FFB81C" />
          </g>
        );

      /* ── SPEED ─────────────────────────────────────────────────────────── */
      case 'speed-match': // Speed Match: paired symbol cards + lightning bolt
        return (
          <g>
            <rect x="10" y="16" width="24" height="32" rx="7" fill="#22C8FF" stroke="#FFFFFF" strokeWidth="2.2" transform="rotate(-8 22 32)" />
            <rect x="30" y="16" width="24" height="32" rx="7" fill="#2CE66B" stroke="#FFFFFF" strokeWidth="2.2" transform="rotate(8 42 32)" />
            <polygon points="34,11 23,33 32,33 28,53 43,28 34,28" fill="#FFD43B" stroke="#FFFFFF" strokeWidth="2" strokeLinejoin="round" />
          </g>
        );

      case 'math-gates': // Math Gates: + and × glowing arcade badge
        return (
          <g>
            <rect x="10" y="10" width="44" height="44" rx="13" fill="#FFB81C" stroke="#FFF0A6" strokeWidth="2.2" />
            <path d="M23 18 V30 M17 24 H29" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" />
            <path d="M37 34 L45 42 M45 34 L37 42" stroke="#2B2118" strokeWidth="4.2" strokeLinecap="round" />
            <rect x="35" y="18" width="12" height="4" rx="2" fill="#FF4A5B" />
            <rect x="35" y="24" width="12" height="4" rx="2" fill="#FF4A5B" />
          </g>
        );

      case 'intercept': // Intercept: turret radar + incoming ring
        return (
          <g>
            <circle cx="32" cy="32" r="21" fill="#1E3575" stroke="#22C8FF" strokeWidth="3" />
            <circle cx="32" cy="32" r="12" fill="none" stroke="#2CE66B" strokeWidth="2.4" strokeDasharray="5 4" />
            <line x1="32" y1="32" x2="46" y2="18" stroke="#FFD43B" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="46" cy="18" r="5" fill="#FF4A5B" stroke="#FFFFFF" strokeWidth="1.8" />
            <circle cx="32" cy="32" r="4.5" fill="#FFFFFF" />
          </g>
        );

      /* ── MEMORY ────────────────────────────────────────────────────────── */
      case 'story-grid': // Story Time: open storybook + floating gold star
        return (
          <g>
            <path d="M10 22 C18 19 26 20 32 25 C38 20 46 19 54 22 V48 C46 45 38 46 32 51 C26 46 18 45 10 48 Z" fill="#22C8FF" stroke="#FFFFFF" strokeWidth="2.2" strokeLinejoin="round" />
            <line x1="32" y1="25" x2="32" y2="51" stroke="#FFFFFF" strokeWidth="2.2" />
            <path d="M32 7 L34.8 13 L41.5 13.7 L36.5 18.2 L38 24.5 L32 21.2 L26 24.5 L27.5 18.2 L22.5 13.7 L29.2 13 Z" fill="#FFD43B" stroke="#FFFFFF" strokeWidth="1.8" strokeLinejoin="round" />
          </g>
        );

      case 'keep-track': // Keep Track: 3 stacked colored gem counters
        return (
          <g>
            <rect x="11" y="36" width="42" height="14" rx="7" fill="#A259FF" stroke="#FFFFFF" strokeWidth="2" />
            <rect x="14" y="24" width="36" height="14" rx="7" fill="#22C8FF" stroke="#FFFFFF" strokeWidth="2" />
            <rect x="18" y="12" width="28" height="14" rx="7" fill="#FFD43B" stroke="#FFFFFF" strokeWidth="2" />
            <circle cx="32" cy="19" r="3.2" fill="#FFFFFF" />
          </g>
        );

      case 'paired-associates': // Pair Match: 2 glossy flip tiles with star
        return (
          <g>
            <rect x="10" y="14" width="26" height="34" rx="8" fill="#FF4A5B" stroke="#FFFFFF" strokeWidth="2.2" />
            <rect x="28" y="18" width="26" height="34" rx="8" fill="#FFD43B" stroke="#FFFFFF" strokeWidth="2.2" />
            <circle cx="23" cy="31" r="6" fill="#FFFFFF" />
            <path d="M41 28 L43 32.5 L48 33 L44.3 36.2 L45.4 41 L41 38.5 L36.6 41 L37.7 36.2 L34 33 L39 32.5 Z" fill="#FFFFFF" />
          </g>
        );

      /* ── LANGUAGE ──────────────────────────────────────────────────────── */
      case 'wordle': // Word Maze: 2x2 connected letter tiles
        return (
          <g>
            <rect x="10" y="10" width="20" height="20" rx="6" fill="#2CE66B" stroke="#FFFFFF" strokeWidth="2" />
            <rect x="34" y="10" width="20" height="20" rx="6" fill="#FFB81C" stroke="#FFFFFF" strokeWidth="2" />
            <rect x="10" y="34" width="20" height="20" rx="6" fill="#22C8FF" stroke="#FFFFFF" strokeWidth="2" />
            <rect x="34" y="34" width="20" height="20" rx="6" fill="#FF4A5B" stroke="#FFFFFF" strokeWidth="2" />
            <text x="20" y="25" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="900" fontFamily="Fredoka, sans-serif">A</text>
            <text x="44" y="25" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="900" fontFamily="Fredoka, sans-serif">B</text>
            <text x="20" y="49" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="900" fontFamily="Fredoka, sans-serif">C</text>
            <text x="44" y="49" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="900" fontFamily="Fredoka, sans-serif">Z</text>
          </g>
        );

      case 'synonyms': // Word Links: 2 linked colorful bubbles
        return (
          <g>
            <rect x="9" y="13" width="28" height="22" rx="11" fill="#2CE66B" stroke="#FFFFFF" strokeWidth="2.2" />
            <rect x="27" y="29" width="28" height="22" rx="11" fill="#22C8FF" stroke="#FFFFFF" strokeWidth="2.2" />
            <path d="M26 28 L38 36" stroke="#FFD43B" strokeWidth="5" strokeLinecap="round" />
            <circle cx="26" cy="28" r="3" fill="#FFFFFF" />
            <circle cx="38" cy="36" r="3" fill="#FFFFFF" />
          </g>
        );

      case 'trivia': // Trivia: golden crown + question gem
        return (
          <g>
            <circle cx="32" cy="36" r="18" fill="#A259FF" stroke="#FFFFFF" strokeWidth="2.4" />
            <path d="M19 22 L23 11 L32 17 L41 11 L45 22 Z" fill="#FFD43B" stroke="#FFFFFF" strokeWidth="2" strokeLinejoin="round" />
            <text x="32" y="43" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="900" fontFamily="Fredoka, sans-serif">?</text>
          </g>
        );

      /* ── FLEXIBILITY ───────────────────────────────────────────────────── */
      case 'mirror-world': // Mirror World: split cyan/gold reflection triangles
        return (
          <g>
            <rect x="10" y="12" width="44" height="40" rx="12" fill="#2B2118" stroke="#FFFFFF" strokeWidth="2" />
            <line x1="32" y1="12" x2="32" y2="52" stroke="#FFFFFF" strokeWidth="2.4" strokeDasharray="4 3" />
            <polygon points="27,21 15,32 27,43" fill="#22C8FF" />
            <polygon points="37,21 49,32 37,43" fill="#FFD43B" />
          </g>
        );

      case 'task-switch': // Task Switch: dual orange & cyan crossing arrows
        return (
          <g>
            <circle cx="32" cy="32" r="22" fill="#FF7B1C" stroke="#FFFFFF" strokeWidth="2.4" />
            <path d="M18 24 H42 L36 18 M46 40 H22 L28 46" fill="none" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );

      case 'sort-shift': // Sort Shift: 3 colored sorting bins + falling diamond
        return (
          <g>
            <polygon points="32,9 41,19 32,29 23,19" fill="#FFD43B" stroke="#FFFFFF" strokeWidth="2" />
            <rect x="9" y="36" width="13" height="17" rx="4" fill="#FF4A5B" stroke="#FFFFFF" strokeWidth="1.8" />
            <rect x="25.5" y="36" width="13" height="17" rx="4" fill="#2CE66B" stroke="#FFFFFF" strokeWidth="1.8" />
            <rect x="42" y="36" width="13" height="17" rx="4" fill="#22C8FF" stroke="#FFFFFF" strokeWidth="1.8" />
          </g>
        );

      default:
        return (
          <g>
            <circle cx="32" cy="32" r="20" fill="#FFB81C" stroke="#FFFFFF" strokeWidth="2.5" />
            <path d="M32 18 L35.5 26 L44 27 L37.5 33 L39.2 42 L32 37.5 L24.8 42 L26.5 33 L20 27 L28.5 26 Z" fill="#FFFFFF" />
          </g>
        );
    }
  };

  return (
    <span className="bb-vec-sticker" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 64 64" width={size} height={size} style={{ overflow: 'visible', display: 'block' }}>
        <g style={{ filter: 'drop-shadow(0 0 2px #FFFFFF) drop-shadow(0 0 2px #FFFFFF) drop-shadow(0 4px 7px rgba(32,20,8,0.34))' }}>
          {renderArt()}
        </g>
      </svg>
    </span>
  );
}
