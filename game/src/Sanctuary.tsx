import type { NightResolution } from './nightEvents';
import { StatusMeter } from './StatusMeter';
import { rollNightEvent, resolveNightEvent, applyNightHealth } from './nightEvents';
import { WorldTree } from './WorldTree';
import { treeStages } from './treeState';
import type { TreeStage } from './treeState';
import { items } from './inventory';
import type { Inventory, ItemId } from './inventory';
import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import './Sanctuary.css';
import { createDayRecords, formatLogMessages } from './gameLog';
import type { GameLogEntry } from './gameLog';

type IconName = 'coin' | 'bag' | 'sword' | 'moon' | 'scroll' | 'leaf' | 'watering-can';

function Icon({ name }: { name: IconName }) {
  return <svg viewBox="0 0 32 32" className="sanctuary-icon" aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
      {name === 'coin' && <><circle cx="16" cy="16" r="12" /><circle cx="16" cy="16" r="9" strokeWidth=".6" /><path d="M20 12a6 6 0 1 0 0 8v-4h-5" /></>}
      {name === 'bag' && <><path d="m11 4 3 2 3-2 4 1-3 7c12 8 11 17-2 17S2 20 14 12Z" /><path d="M11 12h10M12 15l-4 4M19 15l5 3M16 17v7" /></>}
      {name === 'sword' && <><path d="m14 18 1-9L26 3l-3 12-8 5M15 10l7-3M7 16l10 9M10 20l-6 7 2 2 7-6M10 19 22 7" /></>}
      {name === 'moon' && <><path d="M23 23A12 12 0 0 1 12 3a12 12 0 1 0 11 20Z" /><path d="m24 4 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" strokeWidth=".8" /></>}
      {name === 'scroll' && <><path d="M8 7h16v19H8ZM8 7C3 7 3 2 8 2h16c5 0 5 5 0 5M8 26c-5 0-5 5 0 5h16c5 0 5-5 0-5" /><path d="M12 12h8M12 17h8M12 22h5" /></>}
      {name === 'leaf' && <><path d="M16 28V13M16 19C6 20 4 12 5 7c8 0 12 5 11 12ZM16 13C16 6 22 3 28 4c0 6-5 11-12 9Z" /></>}
      {name === 'watering-can' && <>
        <path d="M8 13h13l2 14H6ZM10 13V9a5 5 0 0 1 10 0v4M8 16C0 13 0 24 7 23M21 18l5-8 4 2-7 12M25 9l6 4M10 17v6M18 17v6" />
        <path d="m28 18 1 2m-4 1 1 2m4 0 1 2" strokeWidth="1" />
      </>}
    </g>
  </svg>;
}

function SanctuaryLandscape({ stage, target, blocked, expanded, onTreeClick }: { stage: TreeStage; target: RefObject<SVGGElement | null>; blocked: boolean; expanded: boolean; onTreeClick: () => void }) {
  return <svg className="sanctuary-landscape" viewBox="0 0 1440 960" preserveAspectRatio="xMidYMid slice" role="group" aria-label={'세계수의 성역 · ' + stage + ' 형태의 세계수'}>
    <defs>
      <linearGradient id="open-sky" x2="0" y2="1"><stop stopColor="#344d63" /><stop offset=".38" stopColor="#7faaa8" /><stop offset=".68" stopColor="#d5d1ae" /><stop offset="1" stopColor="#698b77" /></linearGradient>
      <radialGradient id="dawn-light"><stop stopColor="#f2e6b8" stopOpacity=".58" /><stop offset="1" stopColor="#e9dfaf" stopOpacity="0" /></radialGradient>
      <radialGradient id="sun-halo"><stop stopColor="#fff3c7" stopOpacity=".42" /><stop offset=".35" stopColor="#f8e5aa" stopOpacity=".14" /><stop offset="1" stopColor="#f8e5aa" stopOpacity="0" /></radialGradient>
      <linearGradient id="open-ground" x2=".2" y2="1"><stop stopColor="#6b8452" /><stop offset=".3" stopColor="#405e3d" /><stop offset="1" stopColor="#142f27" /></linearGradient>
      <linearGradient id="stone-face" x2="1" y2=".3"><stop stopColor="#b2b59a" /><stop offset=".35" stopColor="#8d9a7c" /><stop offset="1" stopColor="#5a715d" /></linearGradient>
      <linearGradient id="stone-side" x2="1" y2="1"><stop stopColor="#5f7561" /><stop offset="1" stopColor="#354e43" /></linearGradient>
      <linearGradient id="altar-rim" x2="0" y2="1"><stop stopColor="#8c9b7c" /><stop offset=".4" stopColor="#536d54" /><stop offset="1" stopColor="#29483a" /></linearGradient>
      <radialGradient id="altar-earth"><stop stopColor="#6c6747" /><stop offset=".75" stopColor="#424b32" /><stop offset="1" stopColor="#2b4230" /></radialGradient>
      <linearGradient id="leaf-upper" x1=".1" y1="0" x2=".9" y2="1"><stop stopColor="#e0ebaa" /><stop offset=".3" stopColor="#b8d776" /><stop offset=".72" stopColor="#729c4c" /><stop offset="1" stopColor="#3f713d" /></linearGradient>
      <linearGradient id="leaf-lower" x2="1" y2="1"><stop stopColor="#aeca6c" /><stop offset="1" stopColor="#497a42" /></linearGradient>
      <linearGradient id="sprout-stem" x2="1" y2="0"><stop stopColor="#54733a" /><stop offset=".45" stopColor="#c0da84" /><stop offset="1" stopColor="#719d4f" /></linearGradient>
      <radialGradient id="sprout-aura"><stop stopColor="#d6eaa3" stopOpacity=".25" /><stop offset="1" stopColor="#d6eaa3" stopOpacity="0" /></radialGradient>
      <filter id="cloud-soft" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="11" /></filter>
      <filter id="soil-texture" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".13" numOctaves="3" seed="12" /><feColorMatrix type="saturate" values="0" /><feComponentTransfer><feFuncA type="linear" slope=".09" /></feComponentTransfer><feBlend in="SourceGraphic" mode="soft-light" /></filter>
      <g id="distant-fir"><path d="M0 0-19 30h9l-19 29h16l-23 32h32v22h8V91h32L13 59h16L10 30h9Z" /></g>
      <g id="grass-tuft" fill="none" stroke="currentColor" strokeLinecap="round"><path d="M0 0q-1-17-8-23M0 0q3-24 10-29M0 0q-9-10-15-11M0 0q11-13 18-14M0 0v-20" /></g>
      <g id="pillar">
        <path d="M-53 0h106v-22H-53Z" fill="url(#stone-face)" stroke="#435d48" />
        <path d="m53 0 20-10v-21l-20 9Z" fill="url(#stone-side)" />
        <path d="m-53-22 20-10H73L53-22Z" fill="#a6ae8b" />
        <path d="M-37-22v-181l12-5 19 4 12-8 31 9v181Z" fill="url(#stone-face)" stroke="#637c62" />
        <path d="m37-22 16-10v-177l-16 6Z" fill="url(#stone-side)" />
        <path d="M-43-58h86v13h-86ZM-43-182h86v12h-86Z" fill="#95a384" stroke="#6f8568" strokeWidth=".6" />
        <path d="m-24-200 3 69-5 19 7 25M23-153l-8 19 4 22M-7-58l-7 13 5 14" fill="none" stroke="#425c48" opacity=".55" />
        <path d="M-8-154v49m16-49v49m-22-32 14-9 14 9-14 10Z" fill="none" stroke="#d5d8ac" strokeWidth="1" opacity=".6" />
        <path d="M-34-27q18-21 8-61t12-49M-30-23q-8-27-2-44" fill="none" stroke="#416b3d" strokeWidth="3" />
        <g fill="#61854a"><ellipse cx="-28" cy="-60" rx="8" ry="3" transform="rotate(-30 -28 -60)" /><ellipse cx="-25" cy="-86" rx="7" ry="3" transform="rotate(30 -25 -86)" /><ellipse cx="-24" cy="-106" rx="7" ry="3" transform="rotate(-32 -24 -106)" /></g>
        <path d="M-55-4q16-12 29-3t31-1m22-11 15-2" fill="none" stroke="#79925a" strokeWidth="4" opacity=".8" />
      </g>
    </defs>
    <rect width="1440" height="960" fill="url(#open-sky)" />
    <ellipse cx="780" cy="330" rx="510" ry="330" fill="url(#dawn-light)" />
    <circle cx="886" cy="173" r="100" fill="url(#sun-halo)" />
    <circle cx="886" cy="173" r="25" fill="#fff1bd" opacity=".92" />
    <circle cx="886" cy="173" r="22" fill="#fff6d6" opacity=".55" />
    <g fill="#e9ead7" opacity=".28" filter="url(#cloud-soft)">
      <path d="M265 247q40-31 105-12 48-34 111-5 92-22 128 6-144 30-344 11Z" />
      <path d="M823 316q71-31 133-8 51-23 112-2 89-10 142 8-157 21-387 2Z" />
      <path d="M581 132q46-11 77 1t106 0q-72 21-183-1Z" />
    </g>
    <g fill="none" stroke="#d2e0cf" strokeWidth="1" opacity=".3"><path d="m568 182 6-2 5 3m22 18 6-3 6 2" /></g>
    <path d="m0 491 88-42 84 28 110-101 100 62 67-29 94 70 87-28 104 25 134-116 71 59 62-21 117 96 99-35 123 24 180 28V960H-80V500Z" fill="#779c91" opacity=".65" />
    <path d="m0 512 146-55 125 52 132-64 100 69 171-27 116 47 147-85 98 38 137-16 168 72 180-25V960H-80V540Z" fill="#5f8879" opacity=".8" />
    <path d="M0 578q187-93 359-22t355-8q170-68 350-15t376 11v145H0Z" fill="#456f5c" />
    <g fill="#3b6652" opacity=".9">
      {[{ x: 62, ground: 552 }, { x: 119, ground: 538 }, { x: 173, ground: 534 }, { x: 232, ground: 535 }, { x: 302, ground: 544 },
        { x: 1124, ground: 548 }, { x: 1190, ground: 558 }, { x: 1255, ground: 562 }, { x: 1312, ground: 562 }, { x: 1380, ground: 555 }].map(({ x, ground }, index) => {
        const scale = .38 + (index % 3) * .075;
        // 나무 뿌리(원본 y=113)를 각 지점의 능선 바로 안쪽에 고정한다.
        return <use key={x} href="#distant-fir" transform={'translate(' + x + ' ' + (ground + 3 - 113 * scale) + ') scale(' + scale + ')'} />;
      })}
    </g>
    <path d="M0 646q240-76 492-47 215-18 424-6 284-26 524 53v314H0Z" fill="url(#open-ground)" />
    <path d="M0 646q240-76 492-47 215-18 424-6 284-26 524 53v314H0Z" fill="#526e43" opacity=".4" filter="url(#soil-texture)" />
    <path d="M612 960q125-155 103-270h36q-6 125 176 270Z" fill="#b3ad7d" opacity=".12" />
    {[{ x: 240, y: 635, scale: 1, shadowDirection: 1 }, { x: 1200, y: 633, scale: .93, shadowDirection: -1 }].map(pillar => (
      <g key={pillar.x} transform={'translate(' + pillar.x + ' ' + pillar.y + ') scale(' + pillar.scale + ')'}>
        <path d="M-51-1 53-1 8 32-117 26Z" transform={'scale(' + pillar.shadowDirection + ' 1)'} fill="#173c2d" opacity=".25" />
        <ellipse cx="8" cy="0" rx="65" ry="5" fill="#173326" opacity=".5" />
        <use href="#pillar" />
      </g>
    ))}
    <g fill="url(#stone-face)" stroke="#587052" strokeWidth="1">
      <path d="m150 668 65-8 30 17-62 10Z" /><path d="m150 668 33 19v17l-33-14Z" fill="url(#stone-side)" /><path d="m183 687 62-10v16l-62 11Z" fill="#607759" />
      <path d="m1199 675 49-16 50 12-48 17Z" /><path d="m1199 675 51 13v18l-51-12Z" fill="url(#stone-side)" /><path d="m1250 688 48-17v17l-48 18Z" fill="#5b7255" />
    </g>
    <ellipse cx="720" cy="724" rx="220" ry="38" fill="#284832" opacity=".5" />
    <path d="M520 681q200-90 400 0v31q-200 98-400 0Z" fill="url(#altar-rim)" stroke="#48664c" />
    <ellipse cx="720" cy="681" rx="200" ry="60" fill="#89967a" stroke="#a4ad87" strokeWidth="1" />
    <ellipse cx="720" cy="679" rx="188" ry="52" fill="#627e5a" stroke="#bbc49a" strokeOpacity=".4" />
    <ellipse cx="720" cy="678" rx="160" ry="41" fill="#4d6c4b" stroke="#a1b184" strokeOpacity=".5" />
    <ellipse cx="720" cy="674" rx="136" ry="34" fill="url(#altar-earth)" />
    <ellipse cx="720" cy="674" rx="132" ry="31" fill="#65704b" opacity=".35" filter="url(#soil-texture)" />
    <g fill="none" stroke="#b2bd8d" strokeWidth="1" opacity=".5">
      <path d="m534 682 17 5m38-46 10 8m117-18v10m109 2-9 8m77 28-15 5m-60 35-5-10m-112 20 1-10m-86-19 8-7" />
      <path d="m566 705 15 18-6 8m278-76-12 16 11 8m-180-51-10 13 7 7" opacity=".6" />
    </g>
    <g fill="#849b5e"><ellipse cx="562" cy="691" rx="20" ry="5" /><ellipse cx="858" cy="698" rx="24" ry="5" /><ellipse cx="611" cy="637" rx="17" ry="3" /></g>
    <g fill="#b2b693" opacity=".55">{[0, 1, 2, 3, 4, 5, 6, 7].map(i => <ellipse key={i} cx={637 + i * 24} cy={671 + (i % 3) * 8} rx={2 + i % 2} ry="1.3" />)}</g>
    <ellipse cx="720" cy="624" rx="145" ry="115" fill="url(#sprout-aura)" />
    <g ref={target} className="tree-target" role="button" tabIndex={blocked ? -1 : 0} aria-label="세계수와 상호작용" aria-expanded={expanded} aria-disabled={blocked} onClick={() => { if (!blocked) onTreeClick(); }} onKeyDown={event => { if (event.key === 'Escape' && expanded) { event.preventDefault(); event.stopPropagation(); onTreeClick(); return; } if (!blocked && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); onTreeClick(); } }}><WorldTree stage={stage}/></g>
    <g color="#7b9558" opacity=".75">
      {[130, 218, 388, 468, 985, 1063, 1233, 1360].map((x, index) => <use key={x} href="#grass-tuft" transform={'translate(' + x + ' ' + (721 + (index % 3) * 31) + ') scale(' + (.65 + index % 3 * .2) + ')'} />)}
    </g>
    <g color="#6a874b" opacity=".85"><use href="#grass-tuft" transform="translate(540 725) scale(.55)" /><use href="#grass-tuft" transform="translate(900 727) scale(.65)" /></g>
    <g fill="#c0c599" opacity=".5"><ellipse cx="429" cy="757" rx="8" ry="3" /><ellipse cx="1049" cy="738" rx="11" ry="3" /><ellipse cx="574" cy="815" rx="13" ry="4" /><ellipse cx="989" cy="867" rx="15" ry="4" /></g>
    <path d="M0 852q118-59 230 21t241 87H0ZM1440 850q-141-33-235 37t-180 73h415Z" fill="#163a2b" opacity=".5" />
  </svg>;
}

function LogScroll({ logs, onDismiss }: { logs: readonly GameLogEntry[]; onDismiss: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    content.current?.focus();
    return () => element?.close();
  }, []);

  useEffect(() => {
    if (!closing) return;
    const timer = window.setTimeout(onDismiss, 480);
    return () => window.clearTimeout(timer);
  }, [closing, onDismiss]);

  return <dialog ref={dialog} className={'log-dialog' + (closing ? ' is-closing' : '')} aria-labelledby="log-title"
    onCancel={event => { event.preventDefault(); setClosing(true); }}>
    <div className="log-scroll">
      <header className="log-roll log-roll-top"><h2 id="log-title">세계수 성장 기록</h2></header>
      <div ref={content} className="log-content" tabIndex={0} role="region" aria-label="세계수 성장 기록 내용">
        {logs.map(entry => <article className="log-entry" key={entry.day + '-' + entry.period}>
          <h3>{entry.day}일째 {entry.period}</h3>
          {formatLogMessages(entry.messages).map((message, index) => <p key={index}>{message}</p>)}
        </article>)}
        <p className="log-end-mark" aria-hidden="true">...</p>
      </div>
      <button className="log-roll log-roll-bottom" onClick={() => setClosing(true)} disabled={closing} aria-label="두루마리를 말아 로그 닫기">
        두루마리를 말아 닫으세요
      </button>
    </div>
  </dialog>;
}

function Nightfall({ onMidnight, onComplete, messages = [] }: {
  onMidnight: (result: NightResolution) => void;
  onComplete: () => void;
  messages?: readonly string[];
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [phase, setPhase] = useState<'dusk' | 'black' | 'dawn'>('dusk');
  const [nightEvent] = useState(() => rollNightEvent());
  const [choicesReady, setChoicesReady] = useState(false);
  const [choice, setChoice] = useState<number | null>(null);
  const [resolution, setResolution] = useState<NightResolution | null>(null);
  const awaitingChoice = nightEvent?.type === 'choice' && choice === null;

  useEffect(() => {
    if (phase !== 'black' || nightEvent?.type !== 'choice' || choicesReady) return;
    const timer = window.setTimeout(() => setChoicesReady(true), 750);
    return () => window.clearTimeout(timer);
  }, [phase, nightEvent, choicesReady]);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  useEffect(() => {
    if (phase === 'black' && awaitingChoice) return;
    const timer = window.setTimeout(() => {
      if (phase === 'dusk') setPhase('black');
      else if (phase === 'black') {
        setPhase('dawn');
        onMidnight(resolution ?? resolveNightEvent(nightEvent));
      } else onComplete();
    }, phase === 'black' ? (nightEvent?.type === 'choice' && choice !== null ? 350 : Math.max(nightEvent ? 2200 : 1200, messages.length * 2200)) : 700);
    return () => window.clearTimeout(timer);
  }, [phase, onMidnight, onComplete, messages.length, nightEvent, choice, awaitingChoice, resolution]);

  return <dialog ref={dialog} className={'night-transition night-' + phase} aria-label="밤이 지나가고 있습니다"
    onCancel={event => event.preventDefault()}>
    <div className="night-messages" aria-live="polite">
      {phase !== 'dusk' && messages.map((message, index) => <p key={index}>{message}</p>)}
      {phase !== 'dusk' && nightEvent && <p className="night-event-text">{nightEvent.text}</p>}
      {phase !== 'dusk' && nightEvent?.type === 'choice' && <div className="night-choices" style={{ visibility: choicesReady ? 'visible' : 'hidden' }} aria-hidden={!choicesReady} inert={!choicesReady}>{nightEvent.options!.map((option, index) => <button key={index} className="story-button" aria-disabled={choice !== null || phase !== 'black'} onClick={() => { if (!choicesReady || choice !== null || phase !== 'black') return; setChoice(index); setResolution(resolveNightEvent(nightEvent, index)); }}><Icon name="leaf" /><span>{option.text}</span></button>)}</div>}
    </div>
  </dialog>;
}

export function Sanctuary({ fatigued, playerName, day, logs, onSleep, onOpenBackpack, inventory, onInteract, gold, onOpenShop, onExit, onOpenDungeon, stamina, treeStage, onTreeStage, treeHealth, onTreeHealth }: {
  treeHealth: number; onTreeHealth: (health: number) => void;
  fatigued: boolean; treeStage: TreeStage; onTreeStage: (stage: TreeStage) => void;
  onExit: () => void;
  gold: number;
  onOpenShop: () => void;
  onOpenDungeon: () => void;
  stamina: number;
  inventory: Inventory;
  onInteract: (label: string, item?: ItemId) => void;
  playerName: string;
  day: number;
  logs: readonly GameLogEntry[];
  onSleep: (records: GameLogEntry[], health: number) => void;
  onOpenBackpack: () => void;
}) {
  const [fatigueOpen, setFatigueOpen] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [sleeping, setSleeping] = useState(false);
  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.repeat || event.defaultPrevented || logOpen || sleeping || exitOpen) return;
      event.preventDefault();
      setExitOpen(true);
    }
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [logOpen, sleeping, exitOpen]);
  // 초기 화면 개발용 값. 실제 성장·건강 및 경제 규칙은 추후 연결한다.
  const tree = { stage: treeStage, health: treeHealth };
  const player = { stamina, gold };

  return <main className="sanctuary">
    <TreeActions stage={treeStage} inventory={inventory} onInteract={onInteract} blocked={sleeping || logOpen || exitOpen} />
    <div className="sanctuary-vignette" aria-hidden="true" />
    <div className="sanctuary-frame" aria-hidden="true" />
    <div className="sanctuary-hud">
      <div className="tree-hud-group">
        <section className="status-panel tree-status" aria-label="세계수 상태">
          <p className="status-heading"><Icon name="leaf" />세계수</p>
          <dl>
            <div className="status-meter-row"><dt>건강 상태</dt><dd><StatusMeter value={tree.health} label="세계수 건강 상태" rainbow /></dd></div>
            <div><dt>성장 단계</dt><dd>{tree.stage}</dd></div>
            <div><dt>현재 날짜</dt><dd>{day}일째</dd></div>
          </dl>
        </section>
        <div className="sanctuary-utilities">
          <button className="sanctuary-symbol log-toggle" onClick={() => setLogOpen(true)} aria-label="로그 열기" aria-haspopup="dialog" aria-expanded={logOpen}>
            <svg viewBox="0 0 32 36" aria-hidden="true"><g fill="#203329" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"><path d="M6 6h20v24H6Z" /><rect x="3" y="2" width="26" height="5" rx="2.5" /><rect x="3" y="29" width="26" height="5" rx="2.5" /></g><path d="M11 12h10M11 18h10M11 24h7" fill="none" stroke="currentColor" strokeWidth="1.3" /></svg>
          </button>
        </div>
      </div>
      <div className="player-hud-group">
        <section className="status-panel player-status" aria-label="주인공 상태">
          {fatigued && <div className="fatigue-status">
            <button className="fatigue-icon" aria-label="피곤함 상태 설명" aria-expanded={fatigueOpen} onMouseEnter={() => setFatigueOpen(true)} onMouseLeave={() => setFatigueOpen(false)} onFocus={() => setFatigueOpen(true)} onBlur={() => setFatigueOpen(false)}><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M12 3h8v8h9v6l-10-2-5 4-11-3v-5h9Z"/><path d="m3 20 11 3 6-4 9 2v2h-9v7h-8v-7H3Z"/></svg></button>
            {fatigueOpen && <div className="fatigue-description" role="status"><strong>피곤함</strong><p>던전에서 간신히 탈출했다. 오늘 밤엔 피곤해서 제대로 쉬지 못할 것 같다.</p></div>}
          </div>}
          <p className="status-heading">{playerName}<Icon name="watering-can" /></p>
          <dl>
            <div className="status-meter-row"><dt>현재 체력</dt><dd><StatusMeter value={player.stamina} label="현재 체력" /></dd></div>
            <div><dt>소지 골드</dt><dd>{player.gold}G</dd></div>
          </dl>
        </section>
        <button className="story-button sleep-button" disabled={sleeping} onClick={() => setSleeping(true)}><Icon name="moon" /><span>취침한다</span></button>
      </div>
    </div>
    <aside className="tree-debug" aria-label="세계수 형태 테스트">
      <span>형태 테스트</span><div>{treeStages.map(stage => <button key={stage} aria-pressed={treeStage === stage} disabled={sleeping || logOpen || exitOpen} onClick={() => onTreeStage(stage)}>{stage}</button>)}</div>
    <span className="health-debug-label">건강 테스트 · {treeHealth}%</span><div>{[-10, -1, 1, 10].map(change => <button key={change} disabled={sleeping || logOpen || exitOpen || (change < 0 ? treeHealth === 0 : treeHealth === 100)} onClick={() => onTreeHealth(Math.max(0, Math.min(100, treeHealth + change)))}>{change > 0 ? "+" : ""}{change}%</button>)}</div>
    </aside>
    <nav className="sanctuary-nav" aria-label="행동 선택">
      <button className="story-button destination-button" onClick={onOpenShop}><Icon name="coin" /><span>상점</span></button>
      <button className="story-button destination-button" onClick={onOpenBackpack}><Icon name="bag" /><span>배낭</span></button>
      <button className="story-button destination-button" onClick={onOpenDungeon}><Icon name="sword" /><span>던전</span></button>
    </nav>
    {exitOpen && <ExitConfirmation onCancel={() => setExitOpen(false)} onConfirm={onExit} />}
    {logOpen && <LogScroll logs={logs} onDismiss={() => setLogOpen(false)} />}
    {sleeping && <Nightfall onMidnight={result => { const health = applyNightHealth(tree.health, result.healthDelta); onSleep(createDayRecords(day, { ...tree, health }, [], result.logs), health); }} onComplete={() => setSleeping(false)} />}
  </main>;
}

function TreeActions({ inventory, onInteract, blocked, stage }: { stage: TreeStage; inventory: Inventory; onInteract: (label: string, item?: ItemId) => void; blocked: boolean }) {
  const [menu, setMenu] = useState<'main' | 'fertilizer' | 'supplement' | null>(null);
  const [effect, setEffect] = useState<{ kind: string; label: string } | null>(null);
  const target = useRef<SVGGElement>(null);
  useEffect(() => {
    if (!effect) return;
    const timer = window.setTimeout(() => setEffect(null), 1700);
    return () => window.clearTimeout(timer);
  }, [effect]);
  function close() { setMenu(null); target.current?.focus(); }
  function interact(kind: string, label: string, item?: ItemId) {
    if (effect || (item && inventory[item] < 1)) return;
    onInteract(label, item);
    setMenu(null);
    setEffect({ kind, label });
    target.current?.focus();
  }
  const choices = menu && menu !== 'main' ? items.filter(item => item.id.startsWith(menu)) : [];
  return <>
    <SanctuaryLandscape stage={stage} target={target} blocked={blocked || !!effect} expanded={!!menu && !blocked} onTreeClick={() => setMenu(menu ? null : 'main')}/>
    {menu && !blocked && <button className="tree-menu-dismiss" aria-label="세계수 선택지 닫기" onClick={close} />}
    <div className="tree-interaction" onKeyDown={event => { if (event.key === 'Escape' && menu) { event.preventDefault(); event.stopPropagation(); close(); } }}>
      {menu && !blocked && <div className="tree-choices" role="group" aria-label="세계수 상호작용 선택">
        {menu === 'main' ? <>
          <button className="tree-choice choice-0" onClick={() => setMenu('fertilizer')}>비료 사용</button>
          <button className="tree-choice choice-1" onClick={() => setMenu('supplement')}>영양제 사용</button>
          {[1, 2].map((n, i) => <button key={n} className={'tree-choice choice-' + (i + 2)} onClick={() => interact('daily-' + n, '상호작용' + n)}>상호작용{n}</button>)}
        </> : <div className="tree-item-choices">
          {choices.map(item => <button key={item.id} className="tree-choice" disabled={inventory[item.id] < 1} onClick={() => interact(menu, item.name + ' 사용', item.id)}>{item.name} · {inventory[item.id]}개</button>)}
          <button className="tree-choice" onClick={() => setMenu('main')}>돌아가기</button>
        </div>}
      </div>}
      {effect && <div className={'tree-effect effect-' + effect.kind} role="status" aria-label={effect.label + ' 진행 중'}>
        {[0,1,2,3,4,5,6,7].map(n => <i key={n} style={{ '--particle': n } as React.CSSProperties}>{effect.kind === 'daily-1' ? '♡' : effect.kind === 'daily-2' ? '♪' : effect.kind === 'daily-3' ? '✦' : effect.kind === 'supplement' ? '♦' : '●'}</i>)}
      </div>}
    </div>
  </>;
}

function ExitConfirmation({ onCancel, onConfirm }: { onCancel: () => void; onConfirm: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    element?.focus({ preventScroll: true });
    return () => element?.close();
  }, []);
  return <dialog className="exit-confirmation" ref={dialog} tabIndex={-1} aria-labelledby="exit-question" onCancel={event => { event.preventDefault(); onCancel(); }}>
    <p id="exit-question">현재 진행중인 이야기를 멈추고 나가시겠습니까?</p>
    <div className="exit-confirmation-actions">
      <button className="story-button" aria-label="나가기 확인" onClick={onConfirm}><svg viewBox="0 0 28 28" aria-hidden="true"><path d="m5 14 6 6L23 7" /></svg></button>
      <button className="story-button" aria-label="취소" onClick={onCancel}><svg viewBox="0 0 28 28" aria-hidden="true"><path d="m7 7 14 14M21 7 7 21" /></svg></button>
    </div>
  </dialog>;
}
