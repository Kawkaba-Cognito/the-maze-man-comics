import{ft as e,jt as t,kt as n,pt as r}from"./index-B9c627FL.js";import{r as i}from"./c3dViewport-D3K1ZAxX.js";var a=t(n()),o=r(),s=`https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js`,c=`sha512-dLxUelApnYxpLt6K2iomGngnHO83iUvZytA3YjDUCjT0HDOHKXnVYdf3hU4JjM8uEhxf9nD1/ey98U3t2vZ0qQ==`;function l(){return window.THREE?Promise.resolve(window.THREE):new Promise((e,t)=>{let n=document.getElementById(`vr-three-cdn`);if(n){n.addEventListener(`load`,()=>e(window.THREE)),n.addEventListener(`error`,()=>t(Error(`three-cdn-failed`)));return}let r=document.createElement(`script`);r.id=`vr-three-cdn`,r.src=s,r.integrity=c,r.crossOrigin=`anonymous`,r.onload=()=>e(window.THREE),r.onerror=()=>{r.remove(),t(Error(`three-cdn-failed`))},document.head.appendChild(r)})}var u=`
.vr-root {
  --vr-pink:   #D95A3D;
  --vr-cyan:   #2E5EA8;
  --vr-purple: #5E9472;
  --vr-gold:   #E3A12B;
  --vr-dark-bg: #EFE9DD;
  position: fixed; inset: 0; z-index: 60;
  background: var(--vr-dark-bg);
  overflow: hidden;
  font-family: 'Inter', 'Cairo', system-ui, sans-serif;
  color: #1B1F24;
  touch-action: none;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}
.vr-root * { box-sizing: border-box; }

.vr-container { position:relative; width:100%; height:100%; }
.vr-root canvas { display:block; position:absolute; top:0; left:0; touch-action:none; }

.vr-scanlines { display:none; }
.vr-vignette { position:absolute; inset:0; pointer-events:none; z-index:4;
  background: radial-gradient(ellipse at center, transparent 62%, rgba(27,31,36,0.14) 100%); transition:opacity 0.3s; }
.vr-speedlines { position:absolute; inset:0; pointer-events:none; z-index:3; opacity:0; transition:opacity 0.3s;
  background: radial-gradient(ellipse at center, transparent 42%, rgba(46,94,168,0.06) 70%, rgba(217,90,61,0.12) 100%); }

.vr-hud { position:absolute; top:0; left:0; right:0; display:flex; justify-content:space-between; align-items:flex-start;
  padding:calc(14px + env(safe-area-inset-top)) 18px 14px; pointer-events:none; z-index:10; }
.vr-hud-block,
.vr-liveshud { min-width:86px; min-height:54px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px;
  padding:8px 14px; background:linear-gradient(180deg,#FCFBF8 0%,#F1ECE2 100%); border:1.5px solid rgba(255,255,255,0.92); border-radius:18px;
  box-shadow:0 8px 18px rgba(27,31,36,0.12), inset 0 2px 3px rgba(255,255,255,0.95), inset 0 -3px 5px rgba(176,165,146,0.22); }
.vr-hud-label { font-size:9px; font-weight:800; letter-spacing:2px; color:#5C6066; text-transform:uppercase; }
.vr-hud-val { font-family:'Archivo Black', 'Cairo', system-ui, sans-serif; font-size:20px; font-weight:400; color:#1B1F24; }
.vr-liveshud { flex-direction:row; gap:6px; color:#D95A3D; }
.vr-heart { font-size:19px; transition:transform 0.2s, opacity 0.2s; filter:drop-shadow(0 2px 2px rgba(217,90,61,0.22)); }
.vr-heart.vr-dead { opacity:0.22; transform:scale(0.7); filter:none; }

.vr-speedbar { position:absolute; top:calc(74px + env(safe-area-inset-top)); left:50%; transform:translateX(-50%);
  display:flex; flex-direction:column; align-items:center; gap:4px; pointer-events:none; z-index:10; }
.vr-speedlabel { font-size:9px; font-weight:800; letter-spacing:2px; color:#2F4A6D; }
.vr-levellabel { color:#D95A3D; margin-inline-start:6px; }
.vr-speedtrack { width:128px; height:7px; background:rgba(27,31,36,0.12); border-radius:999px; overflow:hidden; box-shadow:inset 0 2px 3px rgba(0,0,0,0.14); }
.vr-speedfill { height:100%; width:0%; background:linear-gradient(90deg,#2E5EA8,#5E9472,#E3A12B);
  border-radius:999px; transition:width 0.3s; }

.vr-power { position:absolute; top:calc(98px + env(safe-area-inset-top)); left:50%; transform:translateX(-50%);
  display:none; flex-direction:column; align-items:center; gap:4px; pointer-events:none; z-index:10; }
.vr-power-label { font-size:9px; font-weight:800; letter-spacing:2px; color:#B37714; text-transform:uppercase; }
.vr-power-track { width:128px; height:7px; background:rgba(27,31,36,0.12); border-radius:999px; overflow:hidden; box-shadow:inset 0 2px 3px rgba(0,0,0,0.14); }
.vr-power-fill { height:100%; width:0%; background:linear-gradient(90deg,#E3A12B,#D95A3D); border-radius:999px; transition:width 0.25s; }
.vr-power.vr-ready .vr-power-label { color:#D95A3D; animation:vrPowerReady 0.9s ease-in-out infinite; }
@keyframes vrPowerReady { 0%,100%{ opacity:0.65; } 50%{ opacity:1; } }
.vr-power.vr-firing .vr-power-label { color:#2E5EA8; }
.vr-power.vr-firing .vr-power-fill { background:#2E5EA8; transition:width 0.1s linear; }

.vr-combodisplay { position:absolute; top:calc(128px + env(safe-area-inset-top)); left:50%; transform:translateX(-50%);
  pointer-events:none; z-index:10; text-align:center; opacity:0; transition:opacity 0.25s; }
.vr-combotext { font-family:'Archivo Black',system-ui,sans-serif; font-size:20px; color:#D95A3D;
  background:#FAF8F4; padding:4px 14px; border-radius:999px; box-shadow:0 6px 16px rgba(27,31,36,0.15); letter-spacing:1.5px; }

.vr-popup { position:absolute; left:50%; top:calc(152px + env(safe-area-inset-top)); transform:translateX(-50%); pointer-events:none; z-index:15; text-align:center;
  font-family:'Archivo Black',system-ui,sans-serif; font-size:18px; letter-spacing:2px; opacity:0; text-shadow:0 2px 6px rgba(255,255,255,0.85); }

.vr-pausebtn { position:absolute; top:calc(76px + env(safe-area-inset-top)); right:18px;
  z-index:20; pointer-events:all; background:linear-gradient(180deg,#3254AD 0%,#1E3575 100%); border:2px solid rgba(154,198,255,0.48); border-radius:14px;
  width:44px; height:44px; color:#FFFFFF; font-size:14px; cursor:pointer; display:none;
  align-items:center; justify-content:center; box-shadow:0 5px 0 #0F1C45; }
.vr-pausebtn:hover { transform:translateY(-1px); }

/* Steering is a SWIPE, so the controls are a hint, not a target. The two 90px
   thumb circles that used to sit here were pure decoration — pointer-events:none
   the whole time — and a round button that cannot be pressed is worse than no
   button at all. This says what the gesture is, and gets out of the way once
   the player has made it. */
.vr-thumbcontrols { position:absolute; bottom:0; left:0; right:0; display:none; z-index:20; pointer-events:none;
  padding-bottom:max(22px, env(safe-area-inset-bottom)); }
.vr-swipe-hint { display:flex; align-items:center; justify-content:center; gap:14px;
  opacity:0.5; transition:opacity 0.45s ease; }
.vr-swipe-hint.vr-faded { opacity:0; }
.vr-swipe-word { font-size:10px; letter-spacing:4px; text-transform:uppercase; color:rgba(240,226,192,0.75); }
.vr-swipe-arrow { font-size:20px; color:var(--vr-cyan); display:inline-block;
  animation:vrSwipeNudge 2.4s ease-in-out infinite; }
#vr-btnright { animation-delay:1.2s; }
.vr-swipe-arrow.vr-pressed { color:var(--vr-gold); transform:scale(1.35); }
@keyframes vrSwipeNudge { 0%,72%,100%{ transform:translateX(0); opacity:0.55; }
  84%{ transform:translateX(-6px); opacity:1; } }
#vr-btnright { animation-name:vrSwipeNudgeR; }
@keyframes vrSwipeNudgeR { 0%,72%,100%{ transform:translateX(0); opacity:0.55; }
  84%{ transform:translateX(6px); opacity:1; } }

.vr-lane-indicator { position:absolute; left:50%; bottom:max(56px, calc(34px + env(safe-area-inset-bottom)));
  transform:translateX(-50%); display:none; align-items:center; gap:10px; z-index:14; pointer-events:none;
  padding:8px 12px; border:1px solid rgba(236,224,200,0.28); border-radius:999px;
  background:rgba(18,24,38,0.76); box-shadow:2px 2px 0 rgba(3,7,16,0.78); }
.vr-lane-dot { width:8px; height:8px; border-radius:50%; background:rgba(184,222,217,0.34); border:1px solid rgba(184,222,217,0.56);
  transition:transform 0.16s ease, background 0.16s ease, box-shadow 0.16s ease; }
.vr-lane-dot.vr-active { transform:scale(1.35); background:var(--vr-gold); border-color:#f4ead6; box-shadow:0 0 10px rgba(232,172,78,0.72); }

.vr-warningflash { position:absolute; inset:0; pointer-events:none; z-index:6; opacity:0; background:rgba(255,45,0,0.15); transition:opacity 0.1s; }
.vr-hitflash { position:absolute; inset:0; pointer-events:none; z-index:7; opacity:0; background:rgba(255,0,0,0.4); transition:opacity 0.05s; }
.vr-gemflash { position:absolute; inset:0; pointer-events:none; z-index:6; opacity:0; background:rgba(255,204,0,0.12); transition:opacity 0.1s; }

.vr-screen { position:absolute; inset:0; z-index:30; display:flex; flex-direction:column; align-items:center; justify-content:center; }

#vr-menuscreen { background: radial-gradient(ellipse at 50% 30%, rgba(111,106,156,0.15) 0%, rgba(26,31,56,0.92) 70%);
  padding-top: env(safe-area-inset-top); }
/* Base layout only — the engraved-caps treatment lives in the app-theme block
   further down. The gradient wordmark and its pulse animation that used to be
   here are gone rather than overridden, so there is one description of the
   title, not one plus a dead one. */
.vr-game-logo { font-size:clamp(42px,10vw,72px); line-height:1; margin-bottom:4px; text-align:center; }
.vr-menu-eyebrow { margin-bottom:14px; font-size:10px; font-weight:700; letter-spacing:0.22em; text-transform:uppercase; color:var(--vr-gold); }
.vr-tagline { font-size:12px; letter-spacing:6px; color:rgba(143,184,232,0.5); margin-bottom:14px; text-transform:uppercase; }
.vr-menu-meta { display:flex; gap:8px; margin-bottom:28px; flex-wrap:wrap; justify-content:center; }
.vr-menu-meta span { padding:5px 9px; border:1px solid rgba(236,224,200,0.25); border-radius:999px; background:rgba(18,24,38,0.66);
  color:var(--play-ink-deep-dim, #b9bfd0); font-size:9px; letter-spacing:0.12em; text-transform:uppercase; }

.vr-best-badge { font-size:11px; letter-spacing:3px; color:var(--vr-gold); margin-bottom:32px; text-shadow:0 0 10px var(--vr-gold); opacity:0; transition:opacity 0.5s; }
.vr-hint-row { font-size:11px; letter-spacing:2px; color:rgba(255,255,255,0.35); }
.vr-hint-row span { color:rgba(143,184,232,0.6); }

.vr-neon-btn { font-family:'DM Mono',sans-serif; font-size:15px; font-weight:700; letter-spacing:5px; padding:16px 48px;
  border-radius:4px; border:none; cursor:pointer; position:relative; overflow:hidden; transition:transform 0.1s, box-shadow 0.2s; text-transform:uppercase; }
.vr-neon-btn-primary { background:linear-gradient(135deg, #1a006b, #3d00c8); color:#fff;
  box-shadow:0 0 30px rgba(61,0,200,0.6), inset 0 0 30px rgba(143,184,232,0.1); border:1px solid rgba(143,184,232,0.4); }
.vr-neon-btn-primary:hover { transform:scale(1.04); box-shadow:0 0 50px rgba(143,184,232,0.5), inset 0 0 30px rgba(143,184,232,0.2); }
.vr-neon-btn-secondary { background:transparent; color:rgba(143,184,232,0.6); border:1px solid rgba(143,184,232,0.3); font-size:12px; padding:10px 32px; letter-spacing:4px; }
.vr-neon-btn-secondary:hover { border-color:var(--vr-cyan); color:var(--vr-cyan); box-shadow:0 0 20px rgba(143,184,232,0.3); }

#vr-pausescreen { background:rgba(26,31,56,0.88); backdrop-filter:blur(6px); }
#vr-pausescreen h2 { font-family:'DM Mono',sans-serif; font-size:36px; letter-spacing:10px; color:var(--vr-cyan);
  text-shadow:0 0 30px var(--vr-cyan); margin-bottom:40px; }
.vr-pause-btns { display:flex; flex-direction:column; gap:16px; align-items:center; }

#vr-gameoverscreen { background: radial-gradient(ellipse at 50% 40%, rgba(255,45,0,0.12) 0%, rgba(26,31,56,0.92) 70%); }
.vr-go-title { font-family:'DM Mono',sans-serif; font-size:clamp(28px,8vw,52px); font-weight:900; letter-spacing:6px; color:#fff;
  text-shadow:0 0 30px var(--vr-pink); margin-bottom:8px; margin-top:0; }
.vr-go-sub { font-size:11px; letter-spacing:4px; color:rgba(217,146,79,0.5); margin-bottom:32px; }
.vr-stats-row { display:flex; gap:12px; margin-bottom:32px; flex-wrap:wrap; justify-content:center; }
.vr-stat-card { display:flex; flex-direction:column; align-items:center; gap:6px; background:rgba(255,255,255,0.05);
  border:1px solid rgba(255,255,255,0.1); border-radius:8px; padding:16px 20px; min-width:90px; }
.vr-stat-card .vr-sv { font-family:'DM Mono',sans-serif; font-size:26px; font-weight:700; color:var(--vr-cyan); text-shadow:0 0 10px var(--vr-cyan); }
.vr-stat-card .vr-sl { font-size:9px; letter-spacing:3px; color:rgba(255,255,255,0.35); }
.vr-new-best-badge { font-family:'DM Mono',sans-serif; font-size:13px; letter-spacing:4px; color:var(--vr-gold);
  text-shadow:0 0 15px var(--vr-gold); margin-bottom:24px; opacity:0; animation:vrBadgePop 0.4s 0.3s forwards; }
@keyframes vrBadgePop { from{ opacity:0; transform:scale(0.7); } to{ opacity:1; transform:scale(1); } }
.vr-go-btns { display:flex; flex-direction:column; gap:12px; align-items:center; }

#vr-countdownscreen { background:rgba(26,31,56,0.6); }
.vr-countdownnum { font-family:'DM Mono',sans-serif; font-size:clamp(80px,25vw,140px); font-weight:900; color:var(--vr-cyan);
  text-shadow:0 0 60px var(--vr-cyan); animation:vrCountPulse 1s ease-out; }
@keyframes vrCountPulse { 0%{ transform:scale(1.5); opacity:0; } 100%{ transform:scale(1); opacity:1; } }


.vr-sub-screen { position:absolute; inset:0; z-index:30; display:none; flex-direction:column; align-items:center; justify-content:flex-start;
  padding:calc(40px + env(safe-area-inset-top)) 24px 40px;
  background: radial-gradient(ellipse at 50% 20%, rgba(0,80,120,0.18) 0%, rgba(26,31,56,0.95) 70%); overflow-y:auto; }
.vr-sub-title { font-family:'DM Mono',sans-serif; font-size:24px; font-weight:900; letter-spacing:8px; color:var(--vr-cyan);
  text-shadow:0 0 20px var(--vr-cyan); margin-bottom:32px; margin-top:8px; }
.vr-setting-row { width:100%; max-width:360px; display:flex; align-items:center; justify-content:space-between;
  border-bottom:1px solid rgba(143,184,232,0.1); padding:14px 0; gap:16px; }
.vr-setting-label { font-size:12px; letter-spacing:3px; color:rgba(255,255,255,0.6); }
.vr-setting-val { font-family:'DM Mono',sans-serif; font-size:14px; color:var(--vr-cyan); }
.vr-root input[type=range] { -webkit-appearance:none; width:130px; height:4px; background:rgba(143,184,232,0.2); border-radius:2px; outline:none; }
.vr-root input[type=range]::-webkit-slider-thumb { -webkit-appearance:none; width:16px; height:16px; border-radius:50%;
  background:var(--vr-cyan); box-shadow:0 0 8px var(--vr-cyan); cursor:pointer; }
.vr-root input[type=text] { background:rgba(143,184,232,0.07); border:1px solid rgba(143,184,232,0.3); border-radius:4px;
  color:var(--vr-cyan); padding:8px 12px; font-family:'DM Mono',monospace; font-size:14px; width:160px; outline:none; letter-spacing:2px; }
.vr-root input[type=text]:focus { border-color:var(--vr-cyan); }

.vr-toggle-btn { font-family:'DM Mono',sans-serif; font-size:11px; letter-spacing:3px; padding:8px 18px; border-radius:4px; cursor:pointer;
  border:1px solid rgba(143,184,232,0.4); background:rgba(143,184,232,0.1); color:var(--vr-cyan); transition:background 0.2s; }
.vr-toggle-btn.vr-on { background:rgba(143,184,232,0.25); color:#fff; }
.vr-toggle-btn.vr-off { background:transparent; color:rgba(143,184,232,0.4); }

.vr-hs-table { width:100%; max-width:380px; margin-bottom:24px; }
.vr-hs-row { display:flex; align-items:center; gap:12px; padding:10px 0; border-bottom:1px solid rgba(255,255,255,0.07); }
.vr-hs-rank { font-family:'DM Mono',sans-serif; font-size:18px; font-weight:900; width:36px; text-align:center; }
.vr-hs-rank.vr-gold-rank { color:#ffd700; text-shadow:0 0 10px #ffd700; }
.vr-hs-rank.vr-silver { color:#c0c0c0; text-shadow:0 0 8px #c0c0c0; }
.vr-hs-rank.vr-bronze { color:#cd7f32; text-shadow:0 0 8px #cd7f32; }
.vr-hs-rank.vr-other { color:rgba(255,255,255,0.3); }
.vr-hs-name { flex:1; font-size:13px; letter-spacing:2px; color:rgba(255,255,255,0.7); }
.vr-hs-score { font-family:'DM Mono',sans-serif; font-size:16px; color:var(--vr-cyan); text-shadow:0 0 8px var(--vr-cyan); }
.vr-hs-empty { text-align:center; color:rgba(255,255,255,0.2); font-size:12px; letter-spacing:3px; padding:32px 0; }

.vr-how-row { width:100%; max-width:360px; display:flex; gap:16px; align-items:flex-start; padding:12px 0; border-bottom:1px solid rgba(255,255,255,0.06); }
.vr-how-icon { font-size:24px; min-width:36px; text-align:center; }
.vr-how-text { font-size:12px; line-height:1.7; color:rgba(255,255,255,0.55); letter-spacing:1px; }
.vr-how-key { display:inline-block; background:rgba(143,184,232,0.15); border:1px solid rgba(143,184,232,0.3); border-radius:3px;
  padding:1px 7px; color:var(--vr-cyan); font-size:11px; letter-spacing:2px; }

.vr-root {
  font-family:'Inter','Cairo',system-ui,sans-serif;
  background-color: #EFE9DD;
  background-image: none;
}
.vr-scanlines { display:none; }
.vr-speedlines {
  background:radial-gradient(ellipse at center, transparent 42%, rgba(46,94,168,0.06) 72%, rgba(217,90,61,0.12) 100%);
}
#vr-menuscreen,
#vr-pausescreen,
#vr-gameoverscreen,
.vr-sub-screen {
  background: radial-gradient(circle at 50% 24%, rgba(255,253,248,0.72), rgba(239,233,221,0.88));
  backdrop-filter: blur(8px);
}
.vr-game-logo {
  font-family:'Archivo Black', 'Cairo', system-ui, sans-serif;
  font-size:clamp(38px,8.4vw,60px);
  font-weight:400;
  letter-spacing:0.04em;
  color:#1B1F24;
  text-shadow:0 4px 0 rgba(255,255,255,0.85), 0 10px 24px rgba(47,74,109,0.18);
}
.vr-sub-title,
.vr-go-title,
#vr-pausescreen h2 {
  font-family:'Archivo Black', 'Cairo', system-ui, sans-serif;
  font-weight:400;
  letter-spacing:0.04em;
  color:#1B1F24;
  text-shadow:none;
}
.vr-tagline,
.vr-hud-label,
.vr-speedlabel,
.vr-sub-title {
  color:#5C6066;
  text-shadow:none;
}
.vr-menu-eyebrow {
  background:#2E5EA8;
  color:#FAF8F4;
  padding:5px 14px;
  border-radius:999px;
  font-weight:800;
  box-shadow:0 6px 14px rgba(46,94,168,0.22), inset 0 2px 2px rgba(255,255,255,0.25);
}
.vr-menu-meta span {
  background:linear-gradient(180deg,#FCFBF8 0%,#EDE7DA 100%);
  border:1px solid rgba(255,255,255,0.92);
  color:#1B1F24;
  font-weight:700;
  box-shadow:0 4px 10px rgba(27,31,36,0.08);
}
.vr-best-badge {
  color:#D95A3D;
  font-weight:800;
  text-shadow:none;
}
.vr-hud-val,
.vr-stat-card .vr-sv,
.vr-hs-score,
.vr-setting-val {
  color:#1B1F24;
  text-shadow:none;
}
.vr-neon-btn {
  min-width:248px;
  padding:15px 32px;
  border:none;
  border-radius:999px;
  font-family:'Inter',system-ui,sans-serif;
  font-weight:800;
  letter-spacing:0.08em;
}
.vr-neon-btn-primary {
  color:#FAF8F4;
  background:linear-gradient(180deg,#3D70BF 0%,#2E5EA8 100%);
  box-shadow:0 8px 20px rgba(46,94,168,0.28), inset 0 2px 3px rgba(255,255,255,0.32), inset 0 -4px 6px rgba(15,34,64,0.36);
}
.vr-neon-btn-primary:hover {
  transform:translateY(-2px);
  box-shadow:0 12px 24px rgba(46,94,168,0.32), inset 0 2px 3px rgba(255,255,255,0.38), inset 0 -4px 6px rgba(15,34,64,0.36);
}
.vr-neon-btn-primary:active {
  transform:translateY(2px);
}
.vr-neon-btn-secondary {
  color:#1B1F24;
  background:linear-gradient(180deg,#FCFBF8 0%,#ECE6D9 100%);
  border:1.5px solid rgba(255,255,255,0.9);
  box-shadow:0 5px 12px rgba(27,31,36,0.09), inset 0 2px 2px rgba(255,255,255,0.9), inset 0 -3px 5px rgba(176,165,146,0.22);
}
.vr-neon-btn-secondary:hover {
  color:#2E5EA8;
  transform:translateY(-1px);
}
.vr-stat-card,
.vr-setting-row,
.vr-how-row,
.vr-hs-row {
  border-color:rgba(27,31,36,0.12);
}
.vr-stat-card {
  background:linear-gradient(180deg,#FCFBF8 0%,#EFE9DD 100%);
  border:1.5px solid rgba(255,255,255,0.92);
  border-radius:18px;
  box-shadow:0 8px 18px rgba(27,31,36,0.09), inset 0 2px 3px rgba(255,255,255,0.95), inset 0 -3px 5px rgba(176,165,146,0.18);
}
.vr-stat-card .vr-sl { color:#5C6066; font-weight:700; }
.vr-root input[type=text],
.vr-toggle-btn {
  color:#1B1F24;
  background:#FCFBF8;
  border:1.5px solid rgba(27,31,36,0.16);
  border-radius:12px;
}
.vr-toggle-btn.vr-on { background:#2E5EA8; color:#FAF8F4; border-color:#2E5EA8; }
.vr-toggle-btn.vr-off { background:#EFE9DD; color:#5C6066; }
.vr-root input[type=range] {
  background:rgba(46,94,168,0.22);
}
.vr-root input[type=range]::-webkit-slider-thumb {
  background:#2E5EA8;
  box-shadow:0 2px 6px rgba(46,94,168,0.35);
}
.vr-pausebtn {
  color:#1B1F24;
  background:linear-gradient(180deg,#FCFBF8 0%,#EDE7DA 100%);
  border:1.5px solid rgba(255,255,255,0.92);
  box-shadow:0 6px 14px rgba(27,31,36,0.14);
}
.vr-lane-indicator {
  background:rgba(250,248,244,0.88);
  border:1.5px solid rgba(255,255,255,0.92);
  box-shadow:0 6px 14px rgba(27,31,36,0.12);
}
.vr-lane-dot { background:rgba(47,74,109,0.22); border-color:transparent; }
.vr-lane-dot.vr-active { background:#D95A3D; border-color:#FAF8F4; box-shadow:0 0 0 2px rgba(217,90,61,0.28); }
.vr-countdownnum {
  font-family:'Archivo Black',system-ui,sans-serif;
  color:#2E5EA8;
  text-shadow:0 6px 0 rgba(255,255,255,0.9), 0 12px 26px rgba(46,94,168,0.24);
}
.vr-hint-row,
.vr-how-text,
.vr-setting-label,
.vr-hs-name {
  color:#4A5058;
}
.vr-swipe-word { color:#2F4A6D; font-weight:800; }
.vr-swipe-arrow { color:#D95A3D; }
.vr-how-key {
  background:#E3ECF7;
  border:1px solid rgba(46,94,168,0.28);
  color:#2E5EA8;
  border-radius:8px;
}
.vr-copy-strong { color:#1B1F24; font-weight:800; }
.vr-copy-gold { color:#B37714; font-weight:800; }
.vr-copy-bad { color:#D95A3D; font-weight:800; }
.vr-root button:focus-visible,
.vr-root input:focus-visible { outline:3px solid var(--game-selected, #b8ded9); outline-offset:3px; }
@media (max-width:520px) {
  .vr-hud { padding-inline:10px; }
  .vr-hud-block, .vr-liveshud { min-width:70px; min-height:48px; padding:6px 8px; }
  .vr-hud-val { font-size:18px; }
  .vr-menu-meta { max-width:300px; }
}
@media (prefers-reduced-motion:reduce) {
  .vr-root *, .vr-root *::before, .vr-root *::after { animation-duration:0.01ms !important; animation-iteration-count:1 !important; transition-duration:0.01ms !important; }
}
`,ee=`
<div class="vr-container">
  <canvas id="vr-canvas"></canvas>
  <div class="vr-scanlines"></div>
  <div class="vr-vignette"></div>
  <div class="vr-speedlines" id="vr-speedlines"></div>
  <div class="vr-warningflash" id="vr-warningflash"></div>
  <div class="vr-hitflash" id="vr-hitflash"></div>
  <div class="vr-gemflash" id="vr-gemflash"></div>

  <div class="vr-hud" id="vr-hud" style="display:none">
    <div class="vr-hud-block"><span class="vr-hud-label">Score</span><span class="vr-hud-val" id="vr-scorehud">0</span></div>
    <div class="vr-liveshud" id="vr-liveshud">
      <span class="vr-heart" id="vr-h1">&#9829;</span>
      <span class="vr-heart" id="vr-h2">&#9829;</span>
      <span class="vr-heart" id="vr-h3">&#9829;</span>
    </div>
    <div class="vr-hud-block"><span class="vr-hud-label">Best</span><span class="vr-hud-val" id="vr-besthud">0</span></div>
  </div>

  <div class="vr-speedbar" id="vr-speedbar" style="display:none">
    <span class="vr-speedlabel">SPEED<span class="vr-levellabel" id="vr-levelhud">LV 1</span></span>
    <div class="vr-speedtrack"><div class="vr-speedfill" id="vr-speedfill"></div></div>
  </div>

  <div class="vr-power" id="vr-power">
    <span class="vr-power-label" id="vr-powerlabel">PULSE</span>
    <div class="vr-power-track"><div class="vr-power-fill" id="vr-powerfill"></div></div>
  </div>

  <div class="vr-combodisplay" id="vr-combodisplay"><span class="vr-combotext" id="vr-combotext">COMBO x2</span></div>
  <div class="vr-popup" id="vr-popup"></div>

  <button class="vr-pausebtn" id="vr-pausebtn" type="button">&#10074;&#10074;</button>

  <div class="vr-thumbcontrols" id="vr-thumbcontrols">
    <div class="vr-swipe-hint" id="vr-swipehint" dir="ltr">
      <span class="vr-swipe-arrow" id="vr-btnleft">&#9664;</span>
      <span class="vr-swipe-word">swipe to steer</span>
      <span class="vr-swipe-arrow" id="vr-btnright">&#9654;</span>
    </div>
  </div>

  <div class="vr-lane-indicator" id="vr-laneindicator" dir="ltr" aria-hidden="true">
    <span class="vr-lane-dot" data-lane="0"></span>
    <span class="vr-lane-dot vr-active" data-lane="1"></span>
    <span class="vr-lane-dot" data-lane="2"></span>
  </div>

  <div class="vr-screen" id="vr-menuscreen">
    <div class="vr-menu-eyebrow" id="vr-eyebrow">NAYZAK GAMES &middot; 3D FLIGHT</div>
    <div class="vr-game-logo" id="vr-logo">VOID<br>RUNNER</div>
    <div class="vr-tagline" id="vr-tagline">Dodge Obstacles &amp; Collect Gems at Warp Speed</div>
    <div class="vr-menu-meta"><span id="vr-meta1">3 Lanes</span><span id="vr-meta2">Pulse Cannon</span><span id="vr-meta3">Endless</span></div>
    <div class="vr-best-badge" id="vr-menubest">&#127942; BEST: 0</div>
    <button class="vr-neon-btn vr-neon-btn-primary" id="vr-btnplay" type="button" style="margin-bottom:12px">&#9654; &nbsp;START RUN</button>
    <button class="vr-neon-btn vr-neon-btn-secondary" id="vr-btnscores" type="button" style="margin-bottom:8px">&#127942; &nbsp;HIGH SCORES</button>
    <button class="vr-neon-btn vr-neon-btn-secondary" id="vr-btnsettings" type="button" style="margin-bottom:8px">&#9881; &nbsp;SETTINGS</button>
    <button class="vr-neon-btn vr-neon-btn-secondary" id="vr-btnhow" type="button" style="margin-bottom:8px">? &nbsp;HOW TO PLAY</button>
    <button class="vr-neon-btn vr-neon-btn-secondary" id="vr-btnexit" type="button">&#10005; &nbsp;EXIT</button>
  </div>

  <div class="vr-sub-screen" id="vr-highscorescreen">
    <div class="vr-sub-title">HIGH SCORES</div>
    <div class="vr-hs-table" id="vr-hstable"></div>
    <button class="vr-neon-btn vr-neon-btn-secondary" id="vr-btnclearscores" type="button" style="margin-bottom:12px;font-size:10px;padding:8px 20px;opacity:0.5">CLEAR SCORES</button>
    <button class="vr-neon-btn vr-neon-btn-primary" id="vr-btnhsback" type="button">&#9664; &nbsp;BACK</button>
  </div>

  <div class="vr-sub-screen" id="vr-settingsscreen">
    <div class="vr-sub-title">SETTINGS</div>
    <div class="vr-setting-row">
      <span class="vr-setting-label">PLAYER NAME</span>
      <input type="text" id="vr-nameinput" maxlength="12" placeholder="PILOT" value=""/>
    </div>
    <div class="vr-setting-row">
      <span class="vr-setting-label">MUSIC VOLUME</span>
      <input type="range" id="vr-musicvol" min="0" max="100" value="70"/>
    </div>
    <div class="vr-setting-row">
      <span class="vr-setting-label">SFX VOLUME</span>
      <input type="range" id="vr-sfxvol" min="0" max="100" value="80"/>
    </div>
    <div class="vr-setting-row">
      <span class="vr-setting-label">MUSIC</span>
      <button class="vr-toggle-btn vr-on" id="vr-musictoggle" type="button">ON</button>
    </div>
    <div class="vr-setting-row">
      <span class="vr-setting-label">SOUND FX</span>
      <button class="vr-toggle-btn vr-on" id="vr-sfxtoggle" type="button">ON</button>
    </div>
    <div style="height:32px"></div>
    <button class="vr-neon-btn vr-neon-btn-primary" id="vr-btnsetback" type="button">&#9664; &nbsp;BACK</button>
  </div>

  <div class="vr-sub-screen" id="vr-howscreen">
    <div class="vr-sub-title">HOW TO PLAY</div>
    <div class="vr-how-row"><div class="vr-how-icon">&#128640;</div>
      <div class="vr-how-text">Your ship flies through the void at increasing speed. <b class="vr-copy-strong">Survive as long as possible.</b></div></div>
    <div class="vr-how-row"><div class="vr-how-icon">&#11013;&#65039;&#10145;&#65039;</div>
      <div class="vr-how-text"><b class="vr-copy-strong">Swipe left or right</b> anywhere on the screen to change lane — keep swiping in one drag to cross two lanes. On a keyboard, use <span class="vr-how-key">&#9664; &#9654;</span> or <span class="vr-how-key">A</span> <span class="vr-how-key">D</span>.</div></div>
    <div class="vr-how-row"><div class="vr-how-icon">&#128142;</div>
      <div class="vr-how-text">Collect <b class="vr-copy-gold">golden gems</b> to boost your score. Near misses build your COMBO multiplier for bonus points.</div></div>
    <div class="vr-how-row"><div class="vr-how-icon">&#128165;</div>
      <div class="vr-how-text">Eight gems charge the <b class="vr-copy-gold">PULSE CANNON</b>. Press <span class="vr-how-key">SPACE</span> (or tap the screen on phone) to fire it for seven seconds — bolts destroy any obstacle they hit.</div></div>
    <div class="vr-how-row"><div class="vr-how-icon">&#128308;</div>
      <div class="vr-how-text">Obstacles glow red when they enter your lane. Dodge them or lose a life. You have <b class="vr-copy-bad">3 lives.</b></div></div>
    <div class="vr-how-row"><div class="vr-how-icon">&#9889;</div>
      <div class="vr-how-text">Speed increases every level. The faster you go, the higher your score multiplier.</div></div>
    <div class="vr-how-row"><div class="vr-how-icon">&#9208;</div>
      <div class="vr-how-text">Press <span class="vr-how-key">P</span> or <span class="vr-how-key">ESC</span> to pause anytime.</div></div>
    <div style="height:24px"></div>
    <button class="vr-neon-btn vr-neon-btn-primary" id="vr-btnhowback" type="button">&#9664; &nbsp;BACK</button>
  </div>

  <div class="vr-screen" id="vr-countdownscreen" style="display:none">
    <div class="vr-countdownnum" id="vr-countdownnum">3</div>
  </div>

  <div class="vr-screen" id="vr-pausescreen" style="display:none">
    <h2>PAUSED</h2>
    <div class="vr-pause-btns">
      <button class="vr-neon-btn vr-neon-btn-primary" id="vr-btnresume" type="button">&#9654; &nbsp;RESUME</button>
      <button class="vr-neon-btn vr-neon-btn-secondary" id="vr-btnpausesettings" type="button">&#9881; &nbsp;SETTINGS</button>
      <button class="vr-neon-btn vr-neon-btn-secondary" id="vr-btnpausemenu" type="button">&#9664; &nbsp;MAIN MENU</button>
    </div>
  </div>

  <div class="vr-screen" id="vr-gameoverscreen" style="display:none">
    <div style="font-size:52px;margin-bottom:8px">&#128165;</div>
    <h2 class="vr-go-title" id="vr-gotitle">FLIGHT OVER</h2>
    <p class="vr-go-sub" id="vr-gosub">GREAT RUN — READY FOR ANOTHER FLIGHT?</p>
    <div class="vr-stats-row">
      <div class="vr-stat-card"><span class="vr-sv" id="vr-goscore">0</span><span class="vr-sl">SCORE</span></div>
      <div class="vr-stat-card"><span class="vr-sv" id="vr-golevel">1</span><span class="vr-sl">LEVEL</span></div>
      <div class="vr-stat-card"><span class="vr-sv" id="vr-gogems">0</span><span class="vr-sl">GEMS</span></div>
      <div class="vr-stat-card"><span class="vr-sv" id="vr-gobest">0</span><span class="vr-sl">BEST</span></div>
    </div>
    <div class="vr-new-best-badge" id="vr-newbestbadge" style="display:none">&#9889; NEW RECORD!</div>
    <div class="vr-go-btns">
      <button class="vr-neon-btn vr-neon-btn-primary" id="vr-btnagain" type="button">&#9654; &nbsp;FLY AGAIN</button>
      <button class="vr-neon-btn vr-neon-btn-secondary" id="vr-btngoscores" type="button">&#127942; &nbsp;SCORES</button>
      <button class="vr-neon-btn vr-neon-btn-secondary" id="vr-btngomenu" type="button">&#9664; &nbsp;MAIN MENU</button>
    </div>
  </div>
</div>
`;function d(e,t,{onBack:n,isAppSfxOn:r,isAppMusicOn:a,isAr:o,awardPoints:s}){let c=typeof navigator<`u`&&(navigator.maxTouchPoints>0||`ontouchstart`in window),l=t=>e.querySelector(t);if(o){let e=(e,t)=>{let n=l(`#`+e);n&&(n.textContent=t)};e(`vr-eyebrow`,`نيزك جيمز · طيران ثلاثي الأبعاد`);let t=l(`#vr-logo`);t&&(t.textContent=`عدّاء الفضاء`),e(`vr-tagline`,`تفادَ العقبات واجمع الجواهر بأقصى سرعة`),e(`vr-meta1`,`٣ مسارات`),e(`vr-meta2`,`مدفع النبض`),e(`vr-meta3`,`بلا نهاية`),e(`vr-btnplay`,`▶  ابدأ الطيران`),e(`vr-btnscores`,`🏆  أعلى النتائج`),e(`vr-btnsettings`,`⚙  الإعدادات`),e(`vr-btnhow`,`?  كيف تلعب`),e(`vr-btnexit`,`✕  خروج`),e(`vr-gotitle`,`انتهت الرحلة`),e(`vr-gosub`,`أداء رائع — هل أنت مستعد لمحاولة جديدة؟`),e(`vr-btnagain`,`▶  العب مجدداً`),e(`vr-btngoscores`,`🏆  النتائج`),e(`vr-btngomenu`,`◀  القائمة الرئيسية`),e(`vr-btnresume`,`▶  متابعة`),e(`vr-btnpausesettings`,`⚙  الإعدادات`),e(`vr-btnpausemenu`,`◀  القائمة الرئيسية`)}let u=l(`#vr-canvas`),ee=window.AudioContext||window.webkitAudioContext,d=null;function f(){d||=new ee,d.state===`suspended`&&d.resume()}let p=()=>r?.()!==!1,m=()=>a?.()!==!1;function h(e,t,n,r,i=0){if(!d||!q||!p())return;let a=d.createOscillator(),o=d.createGain();a.connect(o),o.connect(d.destination),a.type=t,a.frequency.setValueAtTime(e,d.currentTime+i),o.gain.setValueAtTime(Math.max(.001,r*J),d.currentTime+i),o.gain.exponentialRampToValueAtTime(.001,d.currentTime+i+n),a.start(d.currentTime+i),a.stop(d.currentTime+i+n+.05)}function te(){if(!d||!q||!p())return;let e=d.createOscillator(),t=d.createGain();e.connect(t),t.connect(d.destination),e.type=`sawtooth`,e.frequency.setValueAtTime(800,d.currentTime),e.frequency.exponentialRampToValueAtTime(200,d.currentTime+.15),t.gain.setValueAtTime(Math.max(.001,.12*J),d.currentTime),t.gain.exponentialRampToValueAtTime(.001,d.currentTime+.15),e.start(),e.stop(d.currentTime+.2)}function ne(){[523,659,784,1047].forEach((e,t)=>h(e,`sine`,.12,.08,t*.05))}function re(){d&&q&&p()&&[60,80,100,120].forEach(e=>{let t=d.createBuffer(1,d.sampleRate*.5,d.sampleRate),n=t.getChannelData(0);for(let e=0;e<n.length;e++)n[e]=(Math.random()*2-1)*(1-e/n.length);let r=d.createBufferSource(),i=d.createGain(),a=d.createBiquadFilter();r.buffer=t,a.type=`lowpass`,a.frequency.value=e*30,r.connect(a),a.connect(i),i.connect(d.destination),i.gain.setValueAtTime(Math.max(.001,.3*J),d.currentTime),i.gain.exponentialRampToValueAtTime(.001,d.currentTime+.6),r.start()})}function ie(){[400,500,600,800,1e3].forEach((e,t)=>h(e,`square`,.1,.06,t*.08))}function ae(){h(120,`sawtooth`,.3,.15),h(80,`square`,.4,.1,.05)}function g(){q&&d&&h(440,`sine`,.08,.06*J)}function oe(){q&&h(880,`square`,.05,.035*J)}function se(){q&&(h(220,`sawtooth`,.1,.07*J),h(140,`square`,.12,.05*J,.02))}function ce(){q&&[660,880,1320].forEach((e,t)=>h(e,`triangle`,.12,.07*J,t*.06))}let le=!1,ue=null,_=null,de=[[220,261.63,329.63],[174.61,220,261.63],[130.81,164.81,196],[196,246.94,293.66]],fe=[[440,523,659,523,440,392,440,523],[349,440,523,440,349,330,349,440],[262,330,392,330,262,247,262,330],[392,494,587,494,392,370,392,494]],pe=60/128,me=pe*4;function he(e,t){let n=e.createOscillator(),r=e.createGain();n.connect(r),r.connect(_),n.frequency.setValueAtTime(180,t),n.frequency.exponentialRampToValueAtTime(40,t+.08),r.gain.setValueAtTime(.55,t),r.gain.exponentialRampToValueAtTime(.001,t+.18),n.start(t),n.stop(t+.2)}function ge(e,t){let n=e.createBuffer(1,e.sampleRate*.12,e.sampleRate),r=n.getChannelData(0);for(let e=0;e<r.length;e++)r[e]=Math.random()*2-1;let i=e.createBufferSource(),a=e.createBiquadFilter(),o=e.createGain();i.buffer=n,a.type=`bandpass`,a.frequency.value=2400,a.Q.value=.8,i.connect(a),a.connect(o),o.connect(_),o.gain.setValueAtTime(.22,t),o.gain.exponentialRampToValueAtTime(.001,t+.14),i.start(t)}function _e(e,t,n=!1){let r=e.createBuffer(1,e.sampleRate*(n?.18:.04),e.sampleRate),i=r.getChannelData(0);for(let e=0;e<i.length;e++)i[e]=Math.random()*2-1;let a=e.createBufferSource(),o=e.createBiquadFilter(),s=e.createGain();a.buffer=r,o.type=`highpass`,o.frequency.value=9e3,a.connect(o),o.connect(s),s.connect(_),s.gain.setValueAtTime(n?.1:.07,t),s.gain.exponentialRampToValueAtTime(.001,t+(n?.18:.04)),a.start(t)}function ve(e,t,n,r){let i=e.createOscillator(),a=e.createGain(),o=e.createBiquadFilter();i.type=`sawtooth`,i.frequency.value=t/2,o.type=`lowpass`,o.frequency.value=600,o.Q.value=3,i.connect(o),o.connect(a),a.connect(_),a.gain.setValueAtTime(.18,n),a.gain.setValueAtTime(.14,n+r*.7),a.gain.exponentialRampToValueAtTime(.001,n+r),i.start(n),i.stop(n+r+.05)}function ye(e,t,n,r){let i=e.createOscillator(),a=e.createGain();i.type=`square`,i.frequency.value=t,i.connect(a),a.connect(_),a.gain.setValueAtTime(.06,n),a.gain.exponentialRampToValueAtTime(.001,n+r*.9),i.start(n),i.stop(n+r)}function be(e,t,n,r){t.forEach(t=>{let i=e.createOscillator(),a=e.createGain();i.type=`sine`,i.frequency.value=t,i.connect(a),a.connect(_),a.gain.setValueAtTime(0,n),a.gain.linearRampToValueAtTime(.04,n+.3),a.gain.setValueAtTime(.04,n+r-.3),a.gain.linearRampToValueAtTime(0,n+r),i.start(n),i.stop(n+r+.1)})}function xe(e,t,n){if(!le)return;let r=de[n%de.length],i=fe[n%fe.length];be(e,r,t,me),ve(e,r[0],t,me/2),ve(e,r[0],t+me/2,me/2);for(let n=0;n<4;n++){let r=t+n*pe;(n===0||n===2)&&he(e,r),(n===1||n===3)&&ge(e,r),_e(e,r,!1),_e(e,r+pe/2,n===1)}i.forEach((n,r)=>{ye(e,n,t+r*pe/2,pe/2*.85)}),ue=setTimeout(()=>{xe(e,t+me,n+1)},1775)}let v=null,Se=null,Ce=null;function we(){if(!d||v||!q||!p())return;let e=d.createOscillator(),t=d.createGain();e.type=`sawtooth`,e.frequency.value=60,t.gain.value=.018*J,e.connect(t),t.connect(d.destination),e.start(),v={osc1:e,gain:t}}function Te(e){if(!v)return;let t=60+e*80;v.osc1.frequency.setTargetAtTime(t,d.currentTime,.4),v.gain.gain.setTargetAtTime((.018+e*.012)*J,d.currentTime,.4)}function Ee(){d&&!le&&K&&m()&&(le=!0,_=d.createGain(),_.gain.value=un*.55,_.connect(d.destination),xe(d,d.currentTime+.05,0))}function De(){le=!1,clearTimeout(ue);let e=_;if(_=null,e&&d){try{e.gain.setTargetAtTime(0,d.currentTime,.2)}catch{}clearTimeout(Se),Se=setTimeout(()=>{try{e.disconnect()}catch{}},500)}}function Oe(){let e=v;if(v=null,e){if(d)try{e.gain.gain.setTargetAtTime(0,d.currentTime,.15)}catch{}clearTimeout(Ce),Ce=setTimeout(()=>{try{e.osc1.stop()}catch{}},400)}}let y={skyTop:`#C5DFEE`,skyMid:`#EBE7DD`,skyLow:`#E7D8C3`,fog:15394007,ambient:16775146,keyLight:16774364,warmAccent:14244413,coolAccent:3038888,floor:14800838,laneLine:10069426,arch:15723232,gem:14917931,hull:3038888,hullEmissive:1453652,stripe:16447214,glass:16447214,glassEmissive:5143736,nacelle:14244413,thrust:16447214,invincible:14917931,hazardBurst:14244413,cssGold:`#D95A3D`},ke=Number.isFinite(navigator.hardwareConcurrency)&&navigator.hardwareConcurrency<=4,Ae=window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches??!1,b=new t.WebGLRenderer({canvas:u,antialias:!(c||ke),powerPreference:`high-performance`}),je=c||ke?1:1.35,x=Math.min(window.devicePixelRatio||1,je);b.setPixelRatio(x),e.dataset.renderScale=x.toFixed(2),b.shadowMap.enabled=!1,b.setSize(window.innerWidth,window.innerHeight);let S=new t.Scene;function Me(){let e=document.createElement(`canvas`);e.width=2,e.height=256;let n=e.getContext(`2d`),r=n.createLinearGradient(0,0,0,256),i=`#${y.floor.toString(16).padStart(6,`0`)}`;return r.addColorStop(0,y.skyTop),r.addColorStop(.4,y.skyMid),r.addColorStop(.54,y.skyLow),r.addColorStop(.7,i),r.addColorStop(1,i),n.fillStyle=r,n.fillRect(0,0,2,256),new t.CanvasTexture(e)}S.background=Me(),S.fog=new t.FogExp2(y.fog,.019);let C=new t.PerspectiveCamera(70,window.innerWidth/window.innerHeight,.1,300);C.position.set(0,2.8,9),C.lookAt(0,.5,0);let Ne=C.position.z-6;function Pe(){let e=C.aspect,t=2*Math.atan(11/(2*Ne)),n=2*Math.atan(Math.tan(t/2)/e)*(180/Math.PI);n=Math.max(70,Math.min(100,n)),C.fov=n,C.updateProjectionMatrix()}Pe();function Fe(){C.aspect=window.innerWidth/window.innerHeight,Pe(),b.setSize(window.innerWidth,window.innerHeight)}window.addEventListener(`resize`,Fe);function w(e){let n={roughness:.85,metalness:.04,...e};if(!c)return new t.MeshStandardMaterial(n);let{roughness:r,metalness:i,...a}=n;return new t.MeshLambertMaterial(a)}let Ie=new t.HemisphereLight(16776696,13812652,1.35);S.add(Ie);let Le=new t.AmbientLight(y.ambient,1.05);S.add(Le);let Re=new t.DirectionalLight(y.keyLight,1.15);Re.position.set(6,14,9),S.add(Re);let ze=new t.PointLight(y.warmAccent,.9,28);ze.position.set(-6,3,2),S.add(ze);let Be=new t.Color(y.warmAccent),Ve=new t.Color(y.coolAccent),T=new t.PointLight(y.coolAccent,.75,10);S.add(T);let He=new t.Group,Ue=new t.MeshLambertMaterial({color:16447472}),We=new t.SphereGeometry(1,10,8),Ge=c||ke?26:42;for(let e=0;e<Ge;e++){let e=(Math.random()-.5)*140,n=6+Math.random()*24,r=-Math.random()*220-12;for(let i=0;i<3;i++){let a=new t.Mesh(We,Ue),o=1.6+Math.random()*2.2;a.scale.set(o*1.25,o*.72,o*.95),a.position.set(e+(i-1)*o*.95,n+(i===1?.55:0),r),He.add(a)}}let Ke=He;S.add(Ke);let qe=new t.Group,Je=new t.Mesh(new t.IcosahedronGeometry(10,1),new t.MeshBasicMaterial({color:11631183,transparent:!0,opacity:.34,fog:!1,depthWrite:!1}));Je.position.set(-24,15,-128);let Ye=new t.Mesh(new t.IcosahedronGeometry(5.5,1),new t.MeshBasicMaterial({color:9418984,transparent:!0,opacity:.22,fog:!1,depthWrite:!1}));Ye.position.set(22,7,-102);let Xe=new t.Mesh(new t.TorusGeometry(11.8,.14,5,48),new t.MeshBasicMaterial({color:y.warmAccent,transparent:!0,opacity:.36,fog:!1,depthWrite:!1}));Xe.position.copy(Je.position),Xe.rotation.x=Math.PI*.32,qe.add(Je,Ye,Xe),Je.visible=!1,Ye.visible=!1,Xe.visible=!1,S.add(qe);let Ze=6.5,E=c||ke?20:26,Qe=new Float32Array(E);for(let e=0;e<E;e++)Qe[e]=-e*5;let D=new t.Group;S.add(D);let $e=new t.PlaneGeometry(9,5,8,1);$e.rotateX(-Math.PI/2);let et=w({color:y.floor,roughness:.92,metalness:.02,emissive:0}),tt=new t.InstancedMesh($e,et,E);D.add(tt);let nt=new t.BoxGeometry(.06,.03,5),rt=new t.MeshLambertMaterial({color:y.laneLine,transparent:!0,opacity:.5}),it=new t.InstancedMesh(nt,rt,E*9);D.add(it);let at=new t.BoxGeometry(.18,.14,5),ot=w({color:14244413}),st=w({color:6198386}),ct=new t.InstancedMesh(at,ot,E),lt=new t.InstancedMesh(at,st,E);D.add(ct,lt);let ut=w({color:16777215,roughness:.85}),dt=new t.CylinderGeometry(.18,.22,Ze,10),O=new t.InstancedMesh(dt,ut,E*2);D.add(O);let ft=new t.BoxGeometry(9.35,.28,.28),pt=new t.InstancedMesh(ft,ut,E);D.add(pt);let mt=new t.Matrix4,ht=new t.Vector3,gt=new t.Quaternion,_t=new t.Vector3(1,1,1);function k(e,t,n,r,i){ht.set(n,r,i),mt.compose(ht,gt,_t),e.setMatrixAt(t,mt)}function vt(){for(let e=0;e<E;e++){let n=Qe[e];k(tt,e,0,-1.1,n);for(let t=0;t<9;t++)k(it,e*9+t,t-4,-1.09,n);k(ct,e,-9/2,-1.05,n),k(lt,e,9/2,-1.05,n);let r=n-5/2;k(O,e*2,-9/2,Ze/2-1.1,r),k(O,e*2+1,9/2,Ze/2-1.1,r),k(pt,e,0,5.4,r);let i=new t.Color(e%6==0?y.warmAccent:y.arch);O.setColorAt(e*2,i),O.setColorAt(e*2+1,i),pt.setColorAt(e,i)}tt.instanceMatrix.needsUpdate=!0,it.instanceMatrix.needsUpdate=!0,ct.instanceMatrix.needsUpdate=!0,lt.instanceMatrix.needsUpdate=!0,O.instanceMatrix.needsUpdate=!0,pt.instanceMatrix.needsUpdate=!0,O.instanceColor.needsUpdate=!0,pt.instanceColor.needsUpdate=!0}vt(),tt.instanceMatrix.setUsage(t.StaticDrawUsage),it.instanceMatrix.setUsage(t.StaticDrawUsage),ct.instanceMatrix.setUsage(t.StaticDrawUsage),lt.instanceMatrix.setUsage(t.StaticDrawUsage),O.instanceMatrix.setUsage(t.StaticDrawUsage),pt.instanceMatrix.setUsage(t.StaticDrawUsage);function yt(){let e=new t.Group,n=1.35,r=[new t.Vector2(.02,1.05),new t.Vector2(.28,.85),new t.Vector2(.36,.35),new t.Vector2(.33,-.35),new t.Vector2(.2,-.88),new t.Vector2(.08,-1.12)],i=new t.LatheGeometry(r,18);i.rotateX(Math.PI/2),i.rotateY(Math.PI);let a=new t.Mesh(i,w({color:y.hull,roughness:.82,metalness:.04}));a.scale.setScalar(n),e.add(a);let o=new t.Mesh(new t.SphereGeometry(.26*n,16,12),w({color:14244413,roughness:.8}));o.scale.set(1,1,1.25),o.position.set(0,0,-.96*n),e.add(o);let s=new t.Group;s.position.set(0,0,-1.26*n);let c=w({color:14917931,roughness:.74}),l=new t.Mesh(new t.SphereGeometry(.11*n,12,10),w({color:16447214}));s.add(l);let u=new t.Mesh(new t.BoxGeometry(.12*n,.92*n,.05*n),c),ee=new t.Mesh(new t.BoxGeometry(.92*n,.12*n,.05*n),c);s.add(u,ee),e.add(s);let d=w({color:y.stripe,roughness:.84}),f=new t.Mesh(new t.BoxGeometry(2.55*n,.14*n,.68*n),d);f.position.set(0,.06*n,-.14*n),e.add(f);let p=new t.Mesh(new t.BoxGeometry(2.35*n,.13*n,.56*n),d);p.position.set(0,.62*n,-.22*n),e.add(p);let m=new t.Mesh(new t.BoxGeometry(.75*n,.15*n,.58*n),w({color:14244413,roughness:.82}));m.position.set(0,.625*n,-.22*n),e.add(m);let h=new t.CylinderGeometry(.045*n,.045*n,.54*n,8),te=w({color:14917931});for(let r of[-.72*n,.72*n]){let i=new t.Mesh(h,te);i.position.set(r,.34*n,-.18*n),e.add(i)}for(let r of[-1,1]){let i=new t.Mesh(new t.SphereGeometry(.17*n,12,10),w({color:14244413,roughness:.84}));i.scale.set(1.1,.55,1.9),i.position.set(r*1.28*n,.06*n,-.14*n),e.add(i)}let ne=new t.Mesh(new t.BoxGeometry(.95*n,.09*n,.36*n),w({color:6198386,roughness:.85}));ne.position.set(0,.08*n,.88*n),e.add(ne);let re=new t.Mesh(new t.BoxGeometry(.1*n,.52*n,.4*n),w({color:14244413,roughness:.84}));re.position.set(0,.32*n,.88*n),e.add(re);let ie=new t.Mesh(new t.SphereGeometry(.24*n,14,12),w({color:5143736,emissive:3038888,emissiveIntensity:.15,roughness:.35}));ie.scale.set(.85,.75,1.35),ie.position.set(0,.24*n,-.02*n),e.add(ie);let ae=[];for(let r of[-1,1]){let i=new t.Mesh(new t.SphereGeometry(.11*n,8,8),new t.MeshBasicMaterial({color:16447472,transparent:!0,opacity:.65,depthWrite:!1}));i.scale.set(1,.85,1.8),i.position.set(r*.24*n,.02*n,1.18*n),e.add(i),ae.push(i)}let g=new t.Mesh(new t.CircleGeometry(1.15*n,20),new t.MeshBasicMaterial({color:11773326,transparent:!0,opacity:.38,depthWrite:!1}));g.rotation.x=-Math.PI/2,g.position.y=-.82*n,e.add(g);let oe=new t.Mesh(new t.SphereGeometry(.16*n,10,8),w({color:y.coolAccent,emissive:y.coolAccent,emissiveIntensity:.5,transparent:!0,opacity:.9}));return oe.position.set(0,.16*n,1.05*n),e.add(oe),e.userData.cockpit=ie,e.userData.glow=oe,e.userData.thrusters=ae,e.userData.propeller=s,e}let bt=.36,A=yt();A.scale.setScalar(.72);let xt=A.userData.cockpit,St=A.userData.glow,Ct=A.userData.thrusters,wt=A.userData.propeller;A.position.set(0,bt,6),A.frustumCulled=!1,A.traverse(e=>{e.frustumCulled=!1}),S.add(A);let Tt=[],j=[],Et=[w({color:14244413,roughness:.85,metalness:.04}),w({color:3038888,roughness:.85,metalness:.04}),w({color:9198206,roughness:.85,metalness:.04})],Dt=[new t.BoxGeometry(1.25,1.25,1.25),new t.CylinderGeometry(.62,.74,1.35,14),new t.SphereGeometry(.76,14,12),new t.IcosahedronGeometry(.75,1),new t.TorusGeometry(.62,.24,10,18)];function Ot(){if(Tt.length>0){let e=Tt.pop();return e.group.visible=!0,e}let e=Math.floor(Math.random()*Dt.length),n=Math.floor(Math.random()*Et.length),r=new t.Mesh(Dt[e],Et[n]),i=w({color:Et[n].color,emissive:Et[n].color,emissiveIntensity:3,transparent:!0,opacity:.8}),a=new t.Mesh(new t.TorusGeometry(1,.04,4,20),i);a.name=`ring`;let o=new t.Group;return o.add(r),o.add(a),S.add(o),{group:o,mesh:r,ring:a}}function kt(e){e.group.visible=!1,S.remove(e.group),Tt.push(e)}for(let e=0;e<20;e++)kt(Ot());let At=[],M=[],jt=w({color:y.gem,emissive:13008144,emissiveIntensity:.35,roughness:.55,metalness:.08}),Mt=new t.CylinderGeometry(.42,.42,.14,16);Mt.rotateX(Math.PI/2);function Nt(){if(At.length>0){let e=At.pop();return e.visible=!0,S.add(e),e}let e=new t.Mesh(Mt,jt);return S.add(e),e}function Pt(e){e.visible=!1,S.remove(e),At.push(e)}let Ft=c||ke?{spark:40,gem:24}:{spark:56,gem:32},It=new t.SphereGeometry(.12,4,4),Lt=new t.OctahedronGeometry(.06),N=[],Rt={spark:[],gem:[]};function zt(e){let n=new t.Mesh(e===`gem`?Lt:It,new t.MeshBasicMaterial({color:e===`gem`?y.gem:y.hazardBurst,transparent:!0,opacity:1,depthWrite:!1}));return n.visible=!1,n.frustumCulled=!1,S.add(n),n}for(let e=0;e<Ft.spark;e++)Rt.spark.push(zt(`spark`));for(let e=0;e<Ft.gem;e++)Rt.gem.push(zt(`gem`));function Bt(e){let t=Rt[e];if(t.length)return t.pop();for(let t=0;t<N.length;t++)if(N[t].kind===e){let e=N[t].mesh;return N.splice(t,1),e}return null}function Vt(e,t,n,r,i,a,o,s,c){let l=Bt(e);l&&(l.position.set(t,n,r),l.scale.setScalar(c),l.material.opacity=1,l.visible=!0,N.push({kind:e,mesh:l,vx:i,vy:a,vz:o,life:1,decay:s}))}function Ht(e,t,n){for(let r=0;r<18;r++){let r=Math.random()*Math.PI*2,i=Math.random()*Math.PI,a=Math.random()*.35+.1;Vt(`spark`,e,t,n,Math.sin(i)*Math.cos(r)*a,Math.sin(i)*Math.sin(r)*a,Math.cos(i)*a,.025+Math.random()*.02,.65+Math.random()*1.15)}}function Ut(e,t,n){for(let r=0;r<10;r++){let r=Math.random()*Math.PI*2;Vt(`gem`,e,t,n,Math.cos(r)*.18,.15+Math.random()*.1,Math.sin(r)*.18,.04,1)}}function Wt(e){for(let t=N.length-1;t>=0;t--){let n=N[t];n.mesh.position.x+=n.vx*e,n.mesh.position.y+=n.vy*e,n.mesh.position.z+=n.vz*e,n.vy-=.008*e,n.life-=n.decay*e,n.life<=0?(n.mesh.visible=!1,Rt[n.kind].push(n.mesh),N.splice(t,1)):(n.mesh.material.opacity=Math.max(0,n.life),n.mesh.scale.setScalar(n.life))}}let P={};function Gt(e,t,n=700){let r=l(`#vr-popup`);r.textContent=e,r.style.color=t,r.style.opacity=`1`,r.style.transform=`translateX(-50%) scale(1)`,clearTimeout(P.popup),P.popup=setTimeout(()=>{r.style.opacity=`0`,r.style.transform=`translateX(-50%) scale(0.8)`},n)}function Kt(e,t=150){let n=l(`#${e}`);n.style.opacity=`1`;let r=`flash-${e}`;clearTimeout(P[r]),P[r]=setTimeout(()=>{n.style.opacity=`0`},t)}let qt=7e3,Jt=new t.SphereGeometry(.24,10,8),Yt=w({color:3038888,emissive:1983096,emissiveIntensity:.35}),Xt=[],Zt=[];for(let e=0;e<16;e++){let e=new t.Mesh(Jt,Yt);e.visible=!1,e.frustumCulled=!1,S.add(e),Xt.push(e)}let F=0,I=0,Qt=0;function $t(e){let t=Xt.pop();t&&(t.position.set(e,bt,A.position.z-1.6),t.visible=!0,Zt.push(t))}function en(e){let t=Zt[e];t.visible=!1,Zt.splice(e,1),Xt.push(t)}function tn(){for(let e=Zt.length-1;e>=0;e--)en(e)}function nn(e){let t=Math.round(e===`firing`?I/qt*100:F/8*100);t!==R.power&&(L.powerFill.style.width=`${t}%`,R.power=t),e!==R.powerState&&(L.power.classList.toggle(`vr-ready`,e===`ready`),L.power.classList.toggle(`vr-firing`,e===`firing`),L.powerLabel.textContent=e===`firing`?`FIRING`:e===`ready`?c?`TAP TO FIRE`:`SPACE TO FIRE`:`PULSE`,R.powerState=e)}function rn(){B===`playing`&&(I>0||F<8||(I=qt,Qt=0,nn(`firing`),Gt(`PULSE CANNON`,y.cssGold,900),ce()))}let L={score:l(`#vr-scorehud`),level:l(`#vr-levelhud`),speedFill:l(`#vr-speedfill`),speedLines:l(`#vr-speedlines`),warnFlash:l(`#vr-warningflash`),combo:l(`#vr-combodisplay`),comboText:l(`#vr-combotext`),power:l(`#vr-power`),powerFill:l(`#vr-powerfill`),powerLabel:l(`#vr-powerlabel`)},R={speedPct:-1,score:-1,lines:-1,warn:-1,power:-1,powerState:``},z=[-3.2,0,3.2],B=`menu`,V=0,H=parseInt(localStorage.getItem(`vrBest`)||`0`,10),an=3,U=1,on=0,W=0,sn=.32,cn=0,G=0,ln=0,K=!0,q=!0,un=.7,J=.8,dn=localStorage.getItem(`vrName`)||`PILOT`;function fn(){try{return JSON.parse(localStorage.getItem(`vrScores`)||`[]`)}catch{return[]}}function pn(e,t,n,r){let i=fn();i.push({name:e.toUpperCase().slice(0,10),score:t,level:n,gems:r,date:new Date().toLocaleDateString()}),i.sort((e,t)=>t.score-e.score),i.splice(5),localStorage.setItem(`vrScores`,JSON.stringify(i))}function mn(){window.confirm(`Clear all high scores?`)&&(localStorage.removeItem(`vrScores`),hn(),g())}function hn(){let e=fn(),t=l(`#vr-hstable`);if(!t)return;if(!e.length){t.replaceChildren();let e=document.createElement(`div`);e.className=`vr-hs-empty`,e.textContent=`NO SCORES YET — BE THE FIRST PILOT!`,t.appendChild(e);return}let n=[`vr-gold-rank`,`vr-silver`,`vr-bronze`,`vr-other`,`vr-other`],r=[`1ST`,`2ND`,`3RD`,`4TH`,`5TH`],i=document.createDocumentFragment();e.forEach((e,t)=>{let a=document.createElement(`div`);a.className=`vr-hs-row`;let o=document.createElement(`div`);o.className=`vr-hs-rank ${n[t]||`vr-other`}`,o.textContent=r[t]||`${t+1}`;let s=document.createElement(`div`);s.className=`vr-hs-name`,s.textContent=String(e.name??`PILOT`);let c=document.createElement(`div`);c.style.cssText=`font-size:10px;color:rgba(255,255,255,0.25);letter-spacing:1px`,c.textContent=`LV${Number(e.level)||1}`;let l=document.createElement(`div`);l.className=`vr-hs-score`,l.textContent=String(Number(e.score)||0),a.append(o,s,c,l),i.appendChild(a)}),t.replaceChildren(i)}let gn=[`vr-menuscreen`,`vr-highscorescreen`,`vr-settingsscreen`,`vr-howscreen`,`vr-countdownscreen`,`vr-pausescreen`,`vr-gameoverscreen`];function Y(e){g(),gn.forEach(e=>{let t=l(`#${e}`);t&&(t.style.display=`none`)});let t=l(`#${e}`);t&&(t.style.display=`flex`),e===`vr-highscorescreen`&&hn(),e===`vr-settingsscreen`&&(l(`#vr-nameinput`).value=dn,l(`#vr-musicvol`).value=Math.round(un*100),l(`#vr-sfxvol`).value=Math.round(J*100),l(`#vr-musictoggle`).textContent=K?`ON`:`OFF`,l(`#vr-musictoggle`).className=`vr-toggle-btn `+(K?`vr-on`:`vr-off`),l(`#vr-sfxtoggle`).textContent=q?`ON`:`OFF`,l(`#vr-sfxtoggle`).className=`vr-toggle-btn `+(q?`vr-on`:`vr-off`))}function _n(){dn=l(`#vr-nameinput`).value||`PILOT`,localStorage.setItem(`vrName`,dn)}function vn(e){un=e/100,_&&_.gain.setTargetAtTime(un*.55,d.currentTime,.1)}function yn(e){J=e/100}function bn(){K=!K,l(`#vr-musictoggle`).textContent=K?`ON`:`OFF`,l(`#vr-musictoggle`).className=`vr-toggle-btn `+(K?`vr-on`:`vr-off`),K?B===`playing`&&(f(),Ee()):De()}function xn(){q=!q,l(`#vr-sfxtoggle`).textContent=q?`ON`:`OFF`,l(`#vr-sfxtoggle`).className=`vr-toggle-btn `+(q?`vr-on`:`vr-off`)}function Sn(){g(),n?.()}let Cn=!1,wn=0,X=0,Z=0,Tn=0,Q=0,En=0,Dn=0,On=0,kn=1,An=0,jn=1,$={left:!1,right:!1};l(`#vr-besthud`).textContent=H,l(`#vr-menubest`).textContent=`\u{1F3C6} BEST: ${H}`,H>0&&(l(`#vr-menubest`).style.opacity=`1`);function Mn(e){if(e.target?.matches?.(`input, textarea, select`))return;if((e.key===`ArrowLeft`||e.key===`a`||e.key===`A`)&&($.left=!0),(e.key===`ArrowRight`||e.key===`d`||e.key===`D`)&&($.right=!0),e.key!==`p`&&e.key!==`P`&&e.key!==`Escape`||B!==`playing`&&B!==`paused`||vr(),e.key===` `&&B===`playing`){e.preventDefault(),rn();return}let t=B===`menu`&&l(`#vr-menuscreen`)?.style.display!==`none`,n=B===`gameover`&&l(`#vr-gameoverscreen`)?.style.display!==`none`;(e.key===` `||e.key===`Enter`)&&(t||n)&&(e.preventDefault(),gr())}function Nn(e){(e.key===`ArrowLeft`||e.key===`a`||e.key===`A`)&&($.left=!1),(e.key===`ArrowRight`||e.key===`d`||e.key===`D`)&&($.right=!1)}function Pn(){$.left=!1,$.right=!1}document.addEventListener(`keydown`,Mn),document.addEventListener(`keyup`,Nn),window.addEventListener(`blur`,Pn);let Fn=1,In=!1,Ln=Array.from(e.querySelectorAll(`.vr-lane-dot`));function Rn(){Ln.forEach((e,t)=>e.classList.toggle(`vr-active`,t===Fn))}function zn(e){if(In)return;let t=Fn+(e===`left`?-1:1);t<0||t>=z.length||(Fn=t,cn=z[Fn],Rn(),In=!0,q&&d&&h(e===`left`?300:340,`sine`,.04,.03*J),Vn(e))}let Bn={};function Vn(e){let t=l(e===`left`?`#vr-btnleft`:`#vr-btnright`);t&&(t.classList.add(`vr-pressed`),clearTimeout(Bn[e]),Bn[e]=setTimeout(()=>t.classList.remove(`vr-pressed`),140))}let Hn=()=>Math.max(44,(u.clientWidth||window.innerWidth)*.07),Un=null,Wn=0,Gn=0,Kn=!1,qn=0,Jn=0,Yn=0,Xn=!1;function Zn(){Xn||(Xn=!0,l(`#vr-swipehint`)?.classList.add(`vr-faded`))}function Qn(e){if(f(),B===`playing`&&Un===null){Un=e.pointerId,Wn=e.clientX,Gn=e.clientY,qn=e.clientX,Jn=e.clientY,Yn=performance.now(),Kn=!1;try{u.setPointerCapture(e.pointerId)}catch{}}}function $n(e){if(e.pointerId!==Un||B!==`playing`)return;let t=e.clientX-Wn,n=Hn();Math.abs(t)<n||Math.abs(e.clientY-Gn)>Math.abs(t)*1.2||(zn(t<0?`left`:`right`),Kn=!0,Zn(),Wn=e.clientX,Gn=e.clientY)}function er(e){if(e.pointerId!==Un)return;try{u.releasePointerCapture(e.pointerId)}catch{}if(Un=null,e.type!==`pointerup`)return;let t=Math.hypot(e.clientX-qn,e.clientY-Jn);!Kn&&t<16&&performance.now()-Yn<320&&rn()}u.addEventListener(`pointerdown`,Qn),u.addEventListener(`pointermove`,$n),u.addEventListener(`pointerup`,er),u.addEventListener(`pointercancel`,er);function tr(e=Math.floor(Math.random()*z.length),n=-90){let r=Ot(),i=z[e],a=bt+(Math.random()-.5)*.8;r.group.position.set(i,a,n),r.group.visible=!0,S.add(r.group),r.mesh.rotation.set(Math.random()*Math.PI,Math.random()*Math.PI,0),r.ring.rotation.x=Math.random(),r.rotSpd=new t.Vector3((Math.random()-.5)*.06,(Math.random()-.5)*.06,(Math.random()-.5)*.04),r.lane=e,r.warned=!1,j.push(r)}function nr(e=Math.floor(Math.random()*z.length),t=-95){let n=Nt();n.position.set(z[e],bt+(Math.random()-.5)*.7,t),n.rotation.set(0,0,0),M.push(n)}function rr(){let e=Math.max(0,kn-1),t=Math.min(z.length-1,kn+1),n=e+Math.floor(Math.random()*(t-e+1));return kn=n,n}function ir(){let e=rr(),t=[0,1,2].filter(t=>t!==e);Math.random()<.14+W*.46?(tr(t[0]),tr(t[1])):tr(t[Math.floor(Math.random()*t.length)]),Math.random()<.76&&nr(e,-94)}function ar(){for(let e=1;e<=3;e++)l(`#vr-h${e}`).classList.toggle(`vr-dead`,e>an)}let or=0,sr=null,cr=0,lr=0;function ur(t){if(B!==`playing`||t>=50||x<=.85||(cr+=t,lr++,lr<180))return;let n=cr/lr;cr=0,lr=0,n<=21||(x=Math.max(.85,x-.15),b.setPixelRatio(x),b.setSize(window.innerWidth,window.innerHeight),e.dataset.renderScale=x.toFixed(2))}function dr(e){sr=requestAnimationFrame(dr);let t=Math.min(Math.max(e-or,0),50),n=t/16.667;if(or=e,Q+=n/60,ur(t),Ke.rotation.y+=8e-5*n,Ae||(qe.rotation.y=Math.sin(Q*.08)*.035,Xe.rotation.z+=15e-5*n),B===`playing`&&(An=(An+sn*n)%5,D.position.z=An),B===`menu`||B===`gameover`){wt&&(wt.rotation.z+=.38*n),A.position.y=bt+Math.sin(Q*1.4)*.12,A.rotation.z=Math.sin(Q*.9)*.08,A.rotation.y=Math.sin(Q*.4)*.16,C.position.x=Math.sin(Q*.25)*1.1,C.lookAt(0,.5,0),T.position.copy(A.position),Wt(n),b.render(S,C);return}if(B===`paused`||B===`countdown`){wt&&B===`countdown`&&(wt.rotation.z+=.52*n),b.render(S,C);return}wt&&(wt.rotation.z+=(.55+W*.35)*n),En+=n/60,$.left&&zn(`left`),$.right&&zn(`right`);let r=n/60,i=1-Math.exp(-16*r),a=G;G+=i*(cn-G),G=Math.max(-3.2,Math.min(3.2,G)),In&&Math.abs(G-cn)<.12&&(In=!1);let o=-(r>0?(G-a)/r:0)*.01;ln+=(o-ln)*i*1.2,A.position.x=G,A.position.y=bt+Math.sin(Q*2)*.04,A.rotation.z=Math.max(-.45,Math.min(.45,ln)),A.rotation.y=ln*.12,St.material.emissiveIntensity=3.2+Math.sin(Q*25)*.8;for(let e=0;e<Ct.length;e++){let t=Ct[e];t.scale.z=.85+Math.sin(Q*22+e*1.7)*.22,t.material.opacity=.7+Math.sin(Q*19+e)*.15}if(T.position.copy(A.position),T.position.z+=1,Cn){wn-=n;let e=.5+.5*Math.sin(wn*.4);xt.material.emissive.setHex(y.invincible),xt.material.emissiveIntensity=2+e*3,St.material.emissive.setHex(y.invincible),St.material.emissiveIntensity=4+e*4,T.color.setHex(y.invincible),T.intensity=4+e*3,wn<=0&&(Cn=!1,xt.material.emissive.setHex(y.glassEmissive),xt.material.emissiveIntensity=.15,St.material.emissive.setHex(y.coolAccent),St.material.emissiveIntensity=.5,T.color.setHex(y.coolAccent),T.intensity=.75)}sn=Math.min(.85,.32+En*.006),W=(sn-.32)/.53,V=Math.floor(En*15+on*8+Dn),U=Math.min(10,Math.floor(W*9)+1),U!==jn&&(ie(),L.level.textContent=`LV ${U}`,jn=U);let s=Math.round(W*100);s!==R.speedPct&&(L.speedFill.style.width=`${s}%`,R.speedPct=s),V!==R.score&&(L.score.textContent=V,R.score=V);let c=W>.5?Math.round((W-.5)*80)/100:0;c!==R.lines&&(L.speedLines.style.opacity=String(c),R.lines=c);let l=Math.sin(Q*.4);ze.position.x=l*5.5;let u=.5+.5*Math.cos(Q*.3);ze.color.setRGB(Be.r+(Ve.r-Be.r)*u,Be.g+(Ve.g-Be.g)*u,Be.b+(Ve.b-Be.b)*u),ze.intensity=2.2+Math.sin(Q*2)*.55,Tn>0&&(Tn-=n,Tn<=0&&(Z=0,L.combo.style.opacity=`0`));let ee=Math.max(48,82-U*3.2);On-=n,On<=0&&(ir(),On=ee);let d=!1;for(let e=j.length-1;e>=0;e--){let t=j[e];if(t.group.position.z+=(sn+.28)*n,t.mesh.rotation.x+=t.rotSpd.x*n,t.mesh.rotation.y+=t.rotSpd.y*n,t.ring.rotation.z+=.04*n,t.group.position.z>-30&&t.group.position.z<-8){let e=.4+Math.sin(Q*12)*.3;t.ring.material.emissiveIntensity=2+e*3,Math.abs(t.group.position.x-G)<1.5&&(d=!0)}else t.ring.material.emissiveIntensity=1;if(t.group.position.z>14)kt(t),j.splice(e,1);else if(!Cn&&t.group.position.z>4&&t.group.position.z<9){let n=Math.abs(t.group.position.x-A.position.x),r=Math.abs(t.group.position.y-A.position.y);if(n<.78&&r<.72){if(Ht(t.group.position.x,t.group.position.y,t.group.position.z),kt(t),j.splice(e,1),an--,ar(),ae(),Kt(`vr-hitflash`,200),X=20,Z=0,L.combo.style.opacity=`0`,Cn=!0,wn=100,an<=0){_r();return}continue}n<1.8&&r<1.8&&!t.warned&&(t.warned=!0,te(),Z++,Tn=120,Z>=2&&(L.comboText.textContent=`COMBO x${Z}`,L.combo.style.opacity=`1`,Dn+=Z*5))}}let f=d?Math.round((.4+Math.sin(Q*15)*.3)*20)/20:0;f!==R.warn&&(L.warnFlash.style.opacity=String(f),R.warn=f);let p=1e3/60*n;I>0&&(I=Math.max(0,I-p),Qt-=p,Qt<=0&&(Qt=130,$t(G),oe()),nn(I>0?`firing`:`idle`),I===0&&(F=0));for(let e=Zt.length-1;e>=0;e--){let t=Zt[e],r=t.position.z;if(t.position.z-=1.15*n,t.position.z<-96){en(e);continue}let i=!1;for(let e=j.length-1;e>=0;e--){let n=j[e],a=n.group.position.z;if(!(a>r+1.1||a<t.position.z-1.1)&&!(Math.abs(n.group.position.x-t.position.x)>1.25)){Ht(n.group.position.x,n.group.position.y,n.group.position.z),kt(n),j.splice(e,1),Dn+=20,se(),i=!0;break}}i&&en(e)}for(let e=M.length-1;e>=0;e--){let t=M[e];if(t.position.z+=(sn+.15)*n,t.rotation.y+=.06*n,t.rotation.x+=.04*n,t.position.z>14)Pt(t),M.splice(e,1);else if(t.position.z>4&&t.position.z<9){let n=Math.abs(t.position.x-A.position.x),r=Math.abs(t.position.y-A.position.y);if(n<.9&&r<.86){ne(),Ut(t.position.x,t.position.y,t.position.z),Kt(`vr-gemflash`,120),on++,I===0&&F<8&&(F++,nn(F>=8?`ready`:`idle`),F===8&&(ce(),Gt(`PULSE READY`,y.cssGold,900)));let n=25*Math.max(1,Math.floor(Z/2)+1);Dn+=n,Gt(`+${n}`,y.cssGold,600),Pt(t),M.splice(e,1)}}}Wt(n);let m=G*.45;C.position.x+=(m-C.position.x)*.08*n,C.position.y+=(2.8-C.position.y)*.04*n,X>0&&(C.position.x+=Math.sin(Q*60)*(X*.018),C.position.y+=Math.cos(Q*55)*(X*.012),X-=n*1.8,X<0&&(X=0)),C.position.z=9,C.lookAt(G*.5,.8,0),Te(W),b.render(S,C)}function fr(){j.forEach(e=>kt(e)),j.length=0,M.forEach(e=>Pt(e)),M.length=0,tn(),N.forEach(e=>{e.mesh.visible=!1,Rt[e.kind].push(e.mesh)}),N.length=0}let pr=null,mr=`vr-menuscreen`,hr=`vr-menuscreen`;function gr(){clearTimeout(P.gameover),clearTimeout(pr),f(),g(),gn.forEach(e=>{let t=l(`#${e}`);t&&(t.style.display=`none`)}),l(`#vr-countdownscreen`).style.display=`flex`,l(`#vr-hud`).style.display=`none`,l(`#vr-speedbar`).style.display=`none`,l(`#vr-power`).style.display=`none`,l(`#vr-pausebtn`).style.display=`none`,l(`#vr-thumbcontrols`).style.display=`none`,l(`#vr-laneindicator`).style.display=`none`,fr(),V=0,an=3,on=0,U=1,jn=1,F=0,I=0,Qt=0,R.power=-1,R.powerState=``,nn(`idle`),l(`#vr-levelhud`).textContent=`LV 1`,En=0,Dn=0,sn=.32,W=0,An=0,D.position.z=0,cn=0,G=0,ln=0,Fn=1,In=!1,Rn(),Cn=!1,A.visible=!0,Z=0,Tn=0,X=0,On=82,kn=1,ar(),L.combo.style.opacity=`0`,l(`#vr-warningflash`).style.opacity=`0`,l(`#vr-speedlines`).style.opacity=`0`,B=`countdown`;let e=3,t=l(`#vr-countdownnum`);function n(){t.textContent=e>0?String(e):`GO!`,t.style.animation=`none`,t.offsetHeight,t.style.animation=`vrCountPulse 0.9s ease-out`,e>0?h(440,`square`,.1,.1):h(880,`square`,.15,.15),e--,pr=setTimeout(e>=0?n:()=>{l(`#vr-countdownscreen`).style.display=`none`,l(`#vr-hud`).style.display=`flex`,l(`#vr-speedbar`).style.display=`flex`,l(`#vr-power`).style.display=`flex`,l(`#vr-pausebtn`).style.display=`flex`,l(`#vr-laneindicator`).style.display=`flex`,c&&(l(`#vr-thumbcontrols`).style.display=`block`,Xn=!1,l(`#vr-swipehint`)?.classList.remove(`vr-faded`)),B=`playing`,we(),Ee()},950)}n()}function _r(){B=`gameover`,re(),Oe(),De(),Ht(A.position.x,A.position.y,A.position.z),Ht(A.position.x,A.position.y,A.position.z),A.visible=!1,X=35;let e=V>H;e&&(H=V,localStorage.setItem(`vrBest`,String(H)),l(`#vr-besthud`).textContent=H,l(`#vr-menubest`).textContent=`\u{1F3C6} BEST: ${H}`),pn(dn,V,U,on),V>=150&&s?.(Math.min(20,Math.max(1,Math.floor(V/150)))),l(`#vr-goscore`).textContent=V,l(`#vr-golevel`).textContent=U,l(`#vr-gogems`).textContent=on,l(`#vr-gobest`).textContent=H,l(`#vr-newbestbadge`).style.display=e?`block`:`none`,P.gameover=setTimeout(()=>{l(`#vr-thumbcontrols`).style.display=`none`,l(`#vr-laneindicator`).style.display=`none`,l(`#vr-pausebtn`).style.display=`none`,l(`#vr-hud`).style.display=`none`,l(`#vr-speedbar`).style.display=`none`,l(`#vr-power`).style.display=`none`,l(`#vr-gameoverscreen`).style.display=`flex`},600)}function vr(){B===`playing`?(B=`paused`,$.left=!1,$.right=!1,g(),Oe(),De(),l(`#vr-pausescreen`).style.display=`flex`,l(`#vr-pausebtn`).textContent=`▶`):B===`paused`&&(B=`playing`,g(),f(),we(),Ee(),l(`#vr-pausescreen`).style.display=`none`,l(`#vr-pausebtn`).textContent=`⏸️`)}function yr(){clearTimeout(P.gameover),clearTimeout(pr),B=`menu`,$.left=!1,$.right=!1,Oe(),De(),fr(),A.visible=!0,l(`#vr-hud`).style.display=`none`,l(`#vr-speedbar`).style.display=`none`,l(`#vr-power`).style.display=`none`,l(`#vr-pausebtn`).style.display=`none`,l(`#vr-thumbcontrols`).style.display=`none`,l(`#vr-laneindicator`).style.display=`none`,l(`#vr-warningflash`).style.opacity=`0`,l(`#vr-speedlines`).style.opacity=`0`,l(`#vr-menubest`).style.opacity=H>0?`1`:`0`,l(`#vr-menubest`).textContent=`\u{1F3C6} BEST: ${H}`,Y(`vr-menuscreen`)}let br=[[`#vr-btnplay`,`click`,gr],[`#vr-btnscores`,`click`,()=>{hr=`vr-menuscreen`,Y(`vr-highscorescreen`)}],[`#vr-btnsettings`,`click`,()=>{mr=`vr-menuscreen`,Y(`vr-settingsscreen`)}],[`#vr-btnhow`,`click`,()=>Y(`vr-howscreen`)],[`#vr-btnexit`,`click`,Sn],[`#vr-btnclearscores`,`click`,mn],[`#vr-btnhsback`,`click`,()=>Y(hr)],[`#vr-btnsetback`,`click`,()=>Y(mr)],[`#vr-btnhowback`,`click`,()=>Y(`vr-menuscreen`)],[`#vr-btnresume`,`click`,vr],[`#vr-btnpausesettings`,`click`,()=>{mr=`vr-pausescreen`,Y(`vr-settingsscreen`)}],[`#vr-btnpausemenu`,`click`,yr],[`#vr-btnagain`,`click`,gr],[`#vr-btngoscores`,`click`,()=>{hr=`vr-gameoverscreen`,Y(`vr-highscorescreen`)}],[`#vr-btngomenu`,`click`,yr],[`#vr-pausebtn`,`click`,vr]];return br.forEach(([e,t,n])=>l(e)?.addEventListener(t,n)),l(`#vr-nameinput`)?.addEventListener(`input`,_n),l(`#vr-musicvol`)?.addEventListener(`input`,e=>vn(e.target.value)),l(`#vr-sfxvol`)?.addEventListener(`input`,e=>yn(e.target.value)),l(`#vr-musictoggle`)?.addEventListener(`click`,bn),l(`#vr-sfxtoggle`)?.addEventListener(`click`,xn),or=performance.now(),sr=requestAnimationFrame(dr),{syncAppAudio(){m()?K&&B===`playing`&&Ee():De(),p()||Oe()},dispose(){if(cancelAnimationFrame(sr),window.removeEventListener(`resize`,Fe),window.removeEventListener(`blur`,Pn),document.removeEventListener(`keydown`,Mn),document.removeEventListener(`keyup`,Nn),u.removeEventListener(`pointerdown`,Qn),u.removeEventListener(`pointermove`,$n),u.removeEventListener(`pointerup`,er),u.removeEventListener(`pointercancel`,er),br.forEach(([e,t,n])=>l(e)?.removeEventListener(t,n)),Object.values(P).forEach(e=>clearTimeout(e)),Object.values(Bn).forEach(e=>clearTimeout(e)),clearTimeout(ue),clearTimeout(Se),clearTimeout(Ce),clearTimeout(pr),De(),Oe(),d)try{d.close()}catch{}S.background?.dispose?.(),S.traverse(e=>{e.geometry&&e.geometry.dispose(),e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.dispose()):e.material.dispose())}),Tt!==void 0&&Tt.forEach(e=>{e.geometry?.dispose?.()}),At!==void 0&&At.forEach(e=>{e.geometry?.dispose?.()}),b.dispose(),i(b)}}}function f({onBack:t}){let n=(0,a.useRef)(null),r=(0,a.useRef)(t);r.current=t;let{sfxEnabled:i,currentLang:s,awardPoints:c}=e(),f=s===`ar`,p=(0,a.useRef)(null),m=(0,a.useRef)(i);return m.current=i,(0,a.useEffect)(()=>{let e=n.current;if(!e)return;let t=!1;return e.innerHTML=ee,l().then(n=>{!t&&e.isConnected&&(p.current=d(e,n,{onBack:()=>r.current?.(),isAppSfxOn:()=>m.current,isAppMusicOn:()=>!0,isAr:f,awardPoints:c}))}).catch(()=>{if(t)return;e.textContent=``;let n=document.createElement(`div`);n.style.cssText=`position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;text-align:center;padding:24px;color:#FFFFFF;background:#243D80;font-family:sans-serif`;let i=document.createElement(`div`);i.textContent=f?`يتطلب اتصالاً بالإنترنت لتحميل عدّاء الفضاء.`:`Requires an internet connection to load Void Runner.`;let a=document.createElement(`button`);a.type=`button`,a.textContent=f?`رجوع`:`BACK`,a.style.cssText=`padding:12px 26px;border-radius:999px;border:2px solid #A8ECFF;background:#1986EE;color:#fff;font-weight:700;cursor:pointer`,a.addEventListener(`click`,()=>r.current?.()),n.appendChild(i),n.appendChild(a),e.appendChild(n)}),()=>{t=!0,p.current?.dispose(),p.current=null,e.innerHTML=``}},[]),(0,a.useEffect)(()=>{p.current?.syncAppAudio?.()},[i]),(0,o.jsxs)(o.Fragment,{children:[(0,o.jsx)(`style`,{children:u}),(0,o.jsx)(`div`,{className:`vr-root mode-void`,ref:n})]})}export{f as default};