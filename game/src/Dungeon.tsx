import { StatusMeter } from './StatusMeter';
import { CombatHands } from './CombatHands';
import { monsterStats } from './combat';
import type { CombatAction } from './combat';
import { DungeonMonster } from './DungeonMonster';
import { DungeonScenery } from './DungeonScenery';
import { roomDescriptions } from './dungeonState';
import { useEffect, useRef, useState } from 'react';
import type { DungeonRoom } from './dungeonState';
import './Dungeon.css';

function DungeonIcon({ kind }: { kind: 'boot' | 'bag'  }) {
  return <svg viewBox="0 0 32 32" className="sanctuary-icon" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    {kind === 'boot' && <><path d="M4 5h11l3 10 5 3c5 0 7 4 7 8v2H4ZM4 24h26M16 9h-6v4h7M18 15l-3 3M21 17l-3 3M24 18l-3 3" /></>}
    {kind === 'bag' && <><path d="m11 4 3 2 3-2 4 1-3 7c12 8 11 17-2 17S2 20 14 12Z" /><path d="M11 12h10M12 15l-4 4M19 15l5 3M16 17v7" /></>}
  </g></svg>;
}

export function Dungeon({ room, onAdvance, onExit, onBackpack, stamina, onResource, notice, noticeId, onCombat, onNotice }: {
  onCombat: (action: CombatAction) => void; onNotice: (text: string) => void; noticeId: number; notice: string; stamina: number; onResource: () => string;
  room: DungeonRoom; onAdvance: () => void; onExit: () => void; onBackpack: () => void;
}) {
  const combat = room.combat;
  const [battleView, setBattleView] = useState<'explore' | 'entering' | 'active' | 'leaving'>(combat ? 'active' : 'explore');
  const [attackingEnemy, setAttackingEnemy] = useState<number | null>(null);
  const attackFinished = useRef(true);
  const [exitAfterZoom, setExitAfterZoom] = useState(false);
  const combatVisible = !!combat && (battleView === 'active' || battleView === 'leaving');
  const cameraZoomed = !!combat && battleView !== 'leaving';
  function leaveDungeon() {
    if (!combat) { onExit(); return; }
    setExitAfterZoom(true);
    setBattleView('leaving');
  }
  function completeCameraTransition() {
    if (battleView === 'entering') setBattleView('active');
    else if (battleView === 'leaving') {
      setBattleView('explore');
      if (exitAfterZoom) onExit();
      else onCombat({ type: 'finish' });
    }
  }
  useEffect(() => {
    if (battleView !== 'entering' && battleView !== 'leaving') return;
    // Reduced motion has no transitionend; the timeout also covers interrupted transitions.
    const timer = window.setTimeout(() => {
      if (battleView === 'entering') setBattleView('active');
      else {
        setBattleView('explore');
        if (exitAfterZoom) onExit();
        else onCombat({ type: 'finish' });
      }
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 900);
    return () => window.clearTimeout(timer);
  }, [battleView, exitAfterZoom, onExit, onCombat]);
  useEffect(() => {
    if (stamina > 0 || battleView === 'leaving') return;
    const timer = window.setTimeout(() => {
      if (combat) { setExitAfterZoom(true); setBattleView('leaving'); }
      else onExit();
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [stamina, battleView, combat, onExit]);
  useEffect(() => {
    if (combat?.hit !== undefined || attackingEnemy !== null || battleView !== 'active' || (combat?.phase !== 'enemy' && combat?.phase !== 'victory')) return;
    const timer = window.setTimeout(() => {
      if (combat.phase === 'victory') setBattleView('leaving');
      else {
        const index = room.monsters.findIndex((kind, i) => kind && i >= combat.nextEnemy && combat.health[i] > 0);
        if (index < 0) onCombat({ type: 'enemy' });
        else { attackFinished.current = false; setAttackingEnemy(index); }
      }
    }, 850);
    return () => window.clearTimeout(timer);
  }, [combat, battleView, onCombat, attackingEnemy, room.monsters]);
  function finishEnemyAttack() {
    if (attackFinished.current || battleView !== 'active') return;
    attackFinished.current = true;
    setAttackingEnemy(null);
    onCombat({ type: 'enemy' });
  }
  useEffect(() => {
    if (attackingEnemy === null || battleView !== 'active') return;
    const timer = window.setTimeout(() => {
      if (attackFinished.current) return;
      attackFinished.current = true;
      setAttackingEnemy(null);
      onCombat({ type: 'enemy' });
    }, 1100);
    return () => window.clearTimeout(timer);
  }, [attackingEnemy, battleView, onCombat]);
  useEffect(() => {
    if (combat?.hit === undefined || battleView !== 'active') return;
    const timer = window.setTimeout(() => onCombat({ type: 'hit-finished' }), 500);
    return () => window.clearTimeout(timer);
  }, [combat?.hit, battleView, onCombat]);
  const [moving, setMoving] = useState<number | null>(null);
  useEffect(() => {
    if (moving === null) return;
    const timer = window.setTimeout(() => { onAdvance(); setMoving(null); }, 650);
    return () => window.clearTimeout(timer);
  }, [moving, onAdvance]);
  const navigationLocked = moving !== null || stamina <= 0 || battleView === 'entering' || battleView === 'leaving' || (!!combat && combat.phase !== 'player' && combat.phase !== 'target');
  const positions = room.paths === 1 ? [720] : room.paths === 2 ? [460, 980] : [320, 720, 1120];
  function choose(index: number) {
    if (moving !== null || stamina <= 0 || combat) return;
    if (room.monsters.some(Boolean)) { onNotice('몬스터 때문에 지나갈 수 없다'); return; }
    setMoving(index);
  }
  function selectMonster(index: number) {
    if (moving !== null || stamina <= 0) return;
    if (!combat) { setExitAfterZoom(false); setBattleView('entering'); onCombat({ type: 'enter' }); }
    else if (battleView === 'active' && combat.phase === 'target') onCombat({ type: 'target', index });
  }
  const battleCount = room.monsters.length;
  const zoom = !combat ? 1 : battleCount === 1 ? 1.8 : battleCount === 2 ? 1.4 : 1.15;
  return <main className={'dungeon-screen' + (moving !== null ? ' is-travelling' : '') + (combatVisible ? ' in-combat' : '')}>
    <svg key={room.floor} className="dungeon-landscape" viewBox="0 0 1440 900" preserveAspectRatio="none" aria-label="바위와 석조 폐허 사이로 갈림길이 이어지는 동굴">
      <defs>
        <linearGradient id="cave-wall" x2="0" y2="1"><stop stopColor="#292c2a"/><stop offset=".55" stopColor={['#615d50', '#5a5a50', '#665b4e'][room.variant]}/><stop offset="1" stopColor="#8a7b61"/></linearGradient>
        <linearGradient id="cave-floor" x2="0" y2="1"><stop stopColor="#82765e"/><stop offset="1" stopColor="#302e27"/></linearGradient>
        <radialGradient id="tunnel-dark"><stop stopColor="#080f10"/><stop offset=".7" stopColor="#141c1b"/><stop offset="1" stopColor="#393c33"/></radialGradient>
        <linearGradient id="arch-stone" x2="1" y2="1"><stop stopColor="#aaa084"/><stop offset=".5" stopColor="#777565"/><stop offset="1" stopColor="#494d43"/></linearGradient>
        <radialGradient id="crystal-glow"><stop stopColor="#a8dfcc" stopOpacity=".35"/><stop offset="1" stopColor="#8bccb9" stopOpacity="0"/></radialGradient>
        <pattern id="cave-grain" width="47" height="37" patternUnits="userSpaceOnUse"><path d="m5 8 8-2m19 19 6-3M12 32l4-2" stroke="#e4d9b4" strokeOpacity=".055"/><circle cx="28" cy="8" r="1" fill="#000" opacity=".12"/></pattern>
      </defs>
      <g className="dungeon-camera" onTransitionEnd={event => { if (event.target === event.currentTarget && event.propertyName === 'transform') completeCameraTransition(); }} style={{ transform: cameraZoomed ? 'matrix(' + zoom + ', 0, 0, ' + zoom + ', ' + (720 - 720 * zoom) + ', ' + (440 - 650 * zoom) + ')' : 'matrix(1, 0, 0, 1, 0, 0)' }}>
      <rect width="1440" height="900" fill="url(#cave-wall)"/>
      <path d="M0 0h1440v184l-92-51-72 33-81-58-119 49-110-54-113 59-144-46-122 32-111-61-102 51-109-35-133 73L0 192Z" fill="#292c29"/>
      <path d="m0 146 112 39 44-28 77 41 67-60 135 45 127-31 83 23 101-35 156 46 142-41 114 50 152-34 130 40" fill="none" stroke="#9c9277" strokeOpacity=".17" strokeWidth="4"/>
      {[100,245,561,828,1053,1310].map((x,i)=><path key={x} d={'M'+x+' 78l'+(40+i%2*19)+' 5-23 '+(95+i%3*24)+'Z'} fill={i%2?'#41443b':'#353b34'} stroke="#5c6050" strokeOpacity=".3"/>)}
      <path d="M0 150 105 234 71 355 131 479 100 614 0 693ZM1440 140l-102 88 37 141-73 109 45 143 93 72Z" fill="#45483e"/>
      <path d="M0 640Q350 543 720 579q390-41 720 61v260H0Z" fill="url(#cave-floor)"/>
      {positions.map((x,index) => {
        const arch = 'M'+(x-116)+' 581V426Q'+(x-112)+' 300 '+x+' 291Q'+(x+112)+' 300 '+(x+116)+' 426V581';
        const angle = room.paths === 3 ? (index - 1) * 7 : 0;
        // Keep the inner pillar foot level with the central doorway after skewing.
        const doorwayDrop = 116 * Math.tan(Math.abs(angle) * Math.PI / 180);
        return <g key={x} transform={'translate('+x+' '+doorwayDrop+') skewY('+angle+') translate('+(-x)+' 0)'} className={'dungeon-path' + (moving === index ? ' chosen-path' : '')} role="button" tabIndex={moving === null && stamina > 0 && !combat ? 0 : -1} aria-label={(index + 1) + '번째 갈림길로 이동'} aria-disabled={moving !== null || stamina <= 0 || !!combat} onClick={() => choose(index)} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choose(index); } }}>
        <path d={'M'+(x-103)+' 581H'+(x+103)+'L'+(x+366)+' 1300H'+(x-366)+'Z'} pointerEvents="none" fill="#b2a080" opacity=".12"/>
        <g className="dungeon-door-art">
        <path d={arch + 'Z'} fill="url(#tunnel-dark)"/>
        <path d={arch} fill="none" stroke="url(#arch-stone)" strokeWidth="26"/>
        {[-1,1].map(side=><g key={side}>{[432,481,531].map(y=><path key={y} d={'M'+(x+side*102)+' '+y+'h'+side*29} stroke="#3a4036" strokeWidth="3"/>)}</g>)}
        <path d={'M'+(x-97)+' 363l-22-14M'+(x-60)+' 312l-12-23M'+x+' 306v-29M'+(x+60)+' 312l12-23M'+(x+97)+' 363l22-14'} stroke="#42473d" strokeWidth="3"/>
        <path d={'M'+(x-129)+' 581H'+(x+129)} fill="none" stroke="#b3a585" strokeWidth="3" opacity=".6"/>
        <path d={'M'+(x-132)+' 423q-16 30-5 63m4-34-13-6m14 25 11-7'} pointerEvents="none" fill="none" stroke="#56684a" strokeWidth="6"/>
        </g>
      </g>; })}
      <g pointerEvents="none">
        {[180,680,1245].map((x,i)=><g key={x} transform={'translate('+x+' '+(235+i%2*30)+')'}><ellipse rx="100" ry="82" fill="url(#crystal-glow)"/><path d="m-9 0 6-22 13 6 3 20-9 8Z" fill="#9bbfb0" stroke="#c8dfc8" strokeWidth="1"/><path d="m-3-22 1 25 12-19" fill="none" stroke="#e4e8c6" opacity=".5"/></g>)}
        <path d="M0 713 96 662 184 693 205 758 103 792 0 766ZM1440 692l-112-40-69 60 27 61 154 20Z" fill="#575a4d" stroke="#777866" strokeWidth="2"/>
        <path d="m96 662 18 66 91 30-102 34 11-64L0 713m1328-61 24 68 88 24m-88-24-66 53" fill="none" stroke="#373e35" strokeWidth="2"/>
        <path d="m210 662 81-17 50 23-7 34-85 19-39-26Z" fill="#7c7b68"/><path d="m210 662 39 22 92-16m-92 16v37" fill="none" stroke="#4f5749" strokeWidth="2"/>
        <path d="m1113 673 65-14 42 20-5 30-68 17-34-20Z" fill="#777561"/><path d="m1113 673 34 22 73-16m-73 16v31" fill="none" stroke="#505444" strokeWidth="2"/>
        {[160,378,1020,1260].map((x,i)=><g key={x} transform={'translate('+x+' '+(730+i%2*49)+')'}><path d="M0 0q-5-28-18-33M0 0q9-29 22-38M0 0q-2-18 2-28" fill="none" stroke="#677650" strokeWidth="2"/><path d="M-7-18q-22-1-17-14 17 0 17 14M9-22q20-1 20-13-17-1-20 13" fill="#586b48"/></g>)}
        <path d="m490 752 82-13 32 12m230 32 49 11 62-14m-304 46 33-5m-304-36 35-5" fill="none" stroke="#b09c76" strokeOpacity=".2" strokeWidth="2"/>
        <rect width="1440" height="900" fill="url(#cave-grain)"/>
      </g>
      <DungeonScenery room={room}/>
      {room.monsters.map((kind, index) => kind && <g key={index}
        transform={'translate(' + (720 + (index - (room.monsters.length - 1) / 2) * 185) + ' 710)'}
        className="dungeon-monster-target" role="button" tabIndex={moving === null && stamina > 0 && (!combat || (battleView === 'active' && combat.phase === 'target')) ? 0 : -1}
        aria-label={({ slime: '슬라임', skeleton: '스켈레톤', bat: '흡혈 박쥐' })[kind] + (combat?.phase === 'target' ? ' 공격 대상 선택' : ' 전투 시작')}
        aria-disabled={moving !== null || stamina <= 0 || (!!combat && (battleView !== 'active' || combat.phase !== 'target'))}
        onClick={() => { selectMonster(index); }}
        onKeyDown={event => { if ((event.key === 'Enter' || event.key === ' ') && moving === null && stamina > 0) { event.preventDefault(); selectMonster(index); } }}>
        <g className={'monster-visual' + (combat?.hit === index ? ' monster-hit' + (combat.health[index] === 0 ? ' monster-dying' : '') : '')}
          onAnimationEnd={event => { if (event.target === event.currentTarget && (event.animationName === 'monster-hit-recoil' || event.animationName === 'monster-hit-death')) onCombat({ type: 'hit-finished' }); }}>
          <DungeonMonster kind={kind} index={index} attacking={attackingEnemy === index} onAttackEnd={finishEnemyAttack}/>
        </g>
        {combatVisible && combat && <g pointerEvents="none" aria-hidden="true"><rect x="-45" y="-202" width="90" height="6" rx="3" fill="#261b18"/><rect x="-45" y="-202" width={90 * combat.health[index] / monsterStats[kind].health} height="6" rx="3" fill="#bf6753"/><text x="0" y="-212" textAnchor="middle" fill="#eee1bf" fontSize="12">{monsterStats[kind].name}</text></g>}
      </g>)}
      {((room.kind === 'herbs') || room.kind === 'spring' || room.kind === 'recovery') && <g className="dungeon-resource" role="button" tabIndex={moving === null && stamina > 0 ? 0 : -1}
        aria-label={room.kind === 'herbs' ? '약초 5개 채집' : room.kind === 'spring' ? '샘물 채집' : '회복 온천에서 휴식'}
        aria-disabled={moving !== null || stamina <= 0}
        onClick={() => { if (moving === null && stamina > 0) onResource(); }}
        onKeyDown={event => { if ((event.key === 'Enter' || event.key === ' ') && moving === null && stamina > 0) { event.preventDefault(); onResource(); } }}>
        <ellipse cx="720" cy="680" rx="215" ry={room.kind === 'herbs' ? 85 : 60} fill="transparent"/>
      </g>}
      </g>
    </svg>
    <div className="dungeon-shade" aria-hidden="true"/>
    <header className="dungeon-hud">
      <div className="dungeon-floor-info" aria-live="polite"><h1 className="dungeon-floor">던전 · {room.floor}층</h1><p className="dungeon-room-description">{roomDescriptions[room.kind]}</p></div>
      <section className="dungeon-health" aria-label="주인공 체력">
        <span id="dungeon-health-label">현재 체력</span>
        <StatusMeter value={stamina} label="현재 체력" />
      </section>
    </header>
    <div className="dungeon-resource-status" role="status">
      {notice ? <span key={noticeId} className="dungeon-notice">{notice}</span> : combatVisible && battleView === 'active' && (combat?.phase === 'player' || combat?.phase === 'target') ? <span>{combat.phase === 'target' ? '공격 대상을 선택하세요' : '행동을 선택하세요'}</span> : null}
    </div>
    {combatVisible && combat && <>
      <section className="combat-feedback" aria-live="polite"><strong>{combat.result}</strong></section>
      <CombatHands phase={battleView === 'active' ? combat.phase : 'victory'} guarding={combat.guard} onAttack={() => onCombat({ type: 'attack' })} onDefend={() => onCombat({ type: 'defend' })} onCancel={() => onCombat({ type: 'cancel' })}/>
    </>}
    <nav className="sanctuary-nav dungeon-nav" aria-label="던전 행동">
      <button className="story-button destination-button" disabled={navigationLocked} onClick={leaveDungeon}><DungeonIcon kind="boot"/><span>탈출</span></button>
      <button className="story-button destination-button" disabled={navigationLocked} onClick={onBackpack}><DungeonIcon kind="bag"/><span>배낭</span></button>
    </nav>
    {moving !== null && <div className="dungeon-travel" aria-label="다음 층으로 이동 중" role="status"/>}
  </main>;
}
