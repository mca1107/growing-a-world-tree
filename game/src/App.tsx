import { resolveCombat } from './combat';
import type { TreeStage } from './treeState';
import { consumeHealingPotion } from './inventory';
import { defeatDungeonMonster, enterDungeonRoom, interactWithDungeonResource } from './dungeonActions';
import { Dungeon } from './Dungeon';
import { createDungeonRoom } from './dungeonState';
import { Shop } from './Shop';
import { tradeItem } from './shopTrade';
import { useEffect, useState } from 'react';
import type { ButtonHTMLAttributes } from 'react';
import './App.css';
import { Sanctuary } from './Sanctuary';
import type { GameLogEntry } from './gameLog';
import { Backpack } from './Backpack';
import { createInitialInventory, craftItems, craftProblem, items } from './inventory';

type Screen = 'start' | 'intro' | 'game' | 'backpack' | 'shop' | 'dungeon' | 'end';
const history = [
  '태초에 이 세계에는 세계수의 가호 아래 인간, 수인, 엘프, 드워프와 같은 다양한 종족이 살고 있었다.',
  '그들은 서로를 돕고 문화를 교류하며 평화롭게 살아갔다.',
  '그러나 여느 생물이 그러하듯 그들은 탐욕을 이기지 못하고 세상을 전쟁의 불꽃으로 물들이기 시작했다.',
  '땅이 황폐해지고 강은 붉게 물든지 오래이던 어느 날, 그들은 문득 이 싸움이 부질없다는 것을 깨달았다.',
  '살아남은 자들은 뒤늦게 전쟁을 멈추고 망가진 자연을 복구하기 시작했다.',
  '하지만 전쟁에 휘말려 죽어가는 세계수는 복구할 수 없었고, 그들은 현재의 세계수가 완전히 소멸하기 전에 새로운 세계수를 키워내야 한다는 결론을 내렸다.',
  '그래서 그들은 전쟁 이전부터 대대로 세계수를 관리하던 종족인 엘프에게 세계수의 씨앗을 맡기기로 결정했다.',
  '살아남은 당신에게 그들이 물었다. "당신의 이름은 무엇입니까?"',
];

type Icon = 'star' | 'quill' | 'sprout';

function Emblem({ icon = 'star' }: { icon?: Icon }) {
  return <svg className="button-emblem" viewBox="0 0 24 24" aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
      {icon === 'quill' ? <>
        <path d="M4 21 15 8M7 17C5 12 10 4 21 3c0 9-5 15-11 14M10 14h6M13 10h6" />
        <path d="M3 22h7" />
      </> : icon === 'sprout' ? <>
        <path d="M12 21V11M12 15C5 16 3 11 3 7c6 0 9 3 9 8ZM12 11c0-5 3-8 9-8 0 5-3 9-9 8ZM6 21h12" />
      </> : <path d="M12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9Z" />}
    </g>
  </svg>;
}

function Flourish() {
  return <svg className="paper-flourish" viewBox="0 0 240 32" aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth=".9" strokeLinecap="round" strokeLinejoin="round">
      <path d="m4 16 8-8 8 8-8 8Zm4 0 4-4 4 4-4 4ZM220 16l8-8 8 8-8 8Zm4 0 4-4 4 4-4 4Z" />
      {[-1, 1].map(side => <g key={side} transform={'translate(120 16) scale(' + side + ' 1)'}>
        <path d="M0-2C14-13 25-1 47-2H100M0 2C14 13 25 1 47 2H100" />
        <path d="M0-7C10-11 14 0 0 7M0 7C10 11 14 0 0-7M0-4 8 0 0 4M0-10 5-6M0 10 5 6" />
      </g>)}
    </g>
  </svg>;
}

function WorldTreeSeal() {
  return <svg className="world-tree-seal" viewBox="0 0 64 64" aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="32" cy="32" r="28" strokeWidth=".8" />
      <circle cx="32" cy="32" r="24" strokeWidth=".5" strokeDasharray="1 3" />
      <path d="M32 46V17M32 35 20 26M32 35 44 26M32 27 25 20M32 27 39 20M32 42 24 49M32 42 40 49M32 46v7M24 49h-6M40 49h6" strokeWidth="1.8" />
      <path d="M32 18c-5-5-3-9 0-12 3 3 5 7 0 12ZM25 23c-6 1-10-3-10-7 5-1 10 1 10 7ZM39 23c6 1 10-3 10-7-5-1-10 1-10 7ZM22 31c-7 2-12-2-13-7 6-2 12 0 13 7ZM42 31c7 2 12-2 13-7-6-2-12 0-13 7Z" strokeWidth="1.2" />
      <path d="m7 37 2 2-2 2-2-2Zm50 0 2 2-2 2-2-2Z" strokeWidth=".8" />
    </g>
  </svg>;
}

function StoryButton({ children, icon, className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { icon?: Icon }) {
  return <button className={'story-button ' + className} {...props}><Emblem icon={icon} /><span>{children}</span></button>;
}

function App() {
  const [screen, setScreen] = useState<Screen>('start');
  const [dungeonNotice, updateDungeonNotice] = useState({ text: '', id: 0 });
  function setDungeonNotice(text: string) {
    updateDungeonNotice(current => ({ text, id: current.id + 1 }));
  }
  useEffect(() => {
    if (!dungeonNotice.text) return;
    const timer = window.setTimeout(() => updateDungeonNotice(current => current.id === dungeonNotice.id ? { ...current, text: '' } : current), 3000);
    return () => window.clearTimeout(timer);
  }, [dungeonNotice]);
  const [dungeonRoom, setDungeonRoom] = useState(createDungeonRoom);
  const [backpackReturn, setBackpackReturn] = useState<'game' | 'dungeon'>('game');
  const [canResume, setCanResume] = useState(false);
  const [unrolling, setUnrolling] = useState(false);
  const [line, setLine] = useState(0);
  const [lineComplete, setLineComplete] = useState(false);
  const [instantThrough, setInstantThrough] = useState(-1);
  const [nameInput, setNameInput] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [day, setDay] = useState(1);
  const [treeHealth, setTreeHealth] = useState(20);
  const [treeStage, setTreeStage] = useState<TreeStage>('씨앗');
  const [logs, setLogs] = useState<GameLogEntry[]>([]);
  const [fatigued, setFatigued] = useState(false);
  const [stamina, setStamina] = useState(100);
  const [gold, setGold] = useState(0);
  const [inventory, setInventory] = useState(createInitialInventory);
  const [dayActions, setDayActions] = useState<string[]>([]);
  const [endReason, setEndReason] = useState<'complete' | 'quit' | 'tree-dead'>('complete');
  const [entering, setEntering] = useState(false);
  const lines = [...history,
    '"' + playerName + ', 당신에게 부탁하고 싶은 것이 있습니다."',
    '"지금의 세계수가 완전히 소멸하기까지 남은 100일 동안 이 세계수의 씨앗을 건강하게 길러주십시오."',
    '"기나긴 전쟁이 끝나고 남은 엘프는 당신뿐입니다. 당신이 아니면 이 세계는 멸망하고 말 겁니다."',
  ];
  const naming = line === history.length - 1;
  const lastLine = line === lines.length - 1;
  const currentText = lines[line];

  useEffect(() => {
    if (!unrolling || screen !== 'start') return;
    const timer = window.setTimeout(() => setScreen(canResume ? 'game' : 'intro'), 2900);
    return () => window.clearTimeout(timer);
  }, [unrolling, screen, canResume]);

  useEffect(() => {
    if (screen !== 'intro' || entering) return;
    if (!lineComplete) {
      const timer = window.setTimeout(() => setLineComplete(true), 700);
      return () => window.clearTimeout(timer);
    }
    if (naming || lastLine) return;
    const timer = window.setTimeout(() => {
      setLine(current => current + 1);
      setLineComplete(false);
    }, Math.max(850, (currentText.length * (35 / 1.5) + 1600 / 1.5) * .85 - 700));
    return () => window.clearTimeout(timer);
  }, [screen, line, naming, lastLine, entering, currentText, lineComplete]);

  useEffect(() => {
    if (!entering) return;
    const timer = window.setTimeout(() => {
      setDay(1); setTreeStage('씨앗'); setTreeHealth(20);
      setLogs([]);
      setInventory(createInitialInventory());
    setGold(100); setFatigued(false);
    setStamina(100);
    setDayActions([]);
      setScreen('game');
      setEntering(false);
    }, 1100);
    return () => window.clearTimeout(timer);
  }, [entering]);

  function returnToStart() {
    setFatigued(false);
    setDungeonRoom(createDungeonRoom());
    setBackpackReturn('game');
    setDay(1); setTreeStage('씨앗'); setTreeHealth(20);
    setEndReason('complete');
    setCanResume(false);
    setScreen('start');
    setUnrolling(false);
    setLine(0);
    setLineComplete(false);
    setInstantThrough(-1);
    setNameInput('');
    setPlayerName('');
    setEntering(false);
    setLogs([]);
    setInventory(createInitialInventory());
    setGold(0);
    setStamina(100);
    setDayActions([]);
  }

  if (screen === 'start') return (
    <main className={'title-scene' + (unrolling ? ' is-unrolling' : '')}>
      <div className="ambient ambient-one" aria-hidden="true" />
      <div className="ambient ambient-two" aria-hidden="true" />
      <p className="title-eyebrow">판타지 육성 시뮬레이션 게임</p>
      <div className="scroll">
        <div className="scroll-paper" aria-hidden="true">
          <Flourish />
          <p>메마른 땅 위에<br />다시, 생명을.</p>
          <Flourish />
        </div>
        <div className="scroll-roller scroll-top"><h1>세계수 키우기</h1></div>
        <button className="scroll-roller scroll-bottom" disabled={unrolling}
          onClick={() => setUnrolling(true)} aria-label={canResume ? "두루마리를 펼쳐 이야기를 이어가세요" : "두루마리를 펼쳐 이야기를 시작하세요"}>
          <span className="scroll-seal" aria-hidden="true"><WorldTreeSeal /></span>
          <span className="scroll-invitation">{canResume ? "두루마리를 펼쳐 이야기를 이어가세요" : "두루마리를 펼쳐 이야기를 시작하세요"}</span>
        </button>
      </div>
      {canResume && !unrolling && <StoryButton icon="quill" onClick={returnToStart}>새로운 이야기 시작하기</StoryButton>}
      <div className="title-curtain" aria-hidden="true" />
    </main>
  );

  if (screen === 'intro') return (
    <main className={'intro-scene' + (entering ? ' is-leaving' : '')} onClick={event => {
      if (entering || (event.target as Element).closest('button, input, form, label')) return;
      const targetLine = playerName ? lines.length - 1 : history.length - 1;
      setInstantThrough(targetLine);
      setLine(targetLine);
      setLineComplete(true);
    }}>
      <div className="intro-content">
        <div className="story-stage" aria-label="세계수 이야기">
          {lines.map((text, index) => (
            <div className="story-line-slot" key={index}>
              <p className="story-line story-line-reserve" aria-hidden="true">
                {index === history.length ? '"' + '가'.repeat(20) + ', 당신에게 부탁하고 싶은 것이 있습니다."' : text}
              </p>
              <p className={'story-line story-line-visible' + (index > line ? ' is-pending' : '') + (index <= instantThrough ? ' is-instant' : '')}
                aria-hidden={index > line}>
                {text}
              </p>
              {index === history.length - 1 && naming && lineComplete && (
                <form className="name-form story-name-form" onSubmit={event => {
                  event.preventDefault();
                  const name = nameInput.trim();
                  if (!name) return;
                  setPlayerName(name);
                  setLine(current => current + 1);
                  setLineComplete(false);
                }}>
                  <label htmlFor="player-name">당신의 이름은?</label>
                  <input id="player-name" value={nameInput} maxLength={20}
                    onChange={event => setNameInput(event.target.value)}
                    autoFocus autoComplete="off" required />
                  {nameInput.trim() && <StoryButton icon="quill" type="submit">이름을 전한다</StoryButton>}
                </form>
              )}
            </div>
          ))}
        </div>
        <div className="story-controls" key={'controls-' + line}>
          <div className="story-controls-reserve" aria-hidden="true">
            <StoryButton icon="sprout" tabIndex={-1} disabled>세계수의 씨앗을 받아든다</StoryButton>
          </div>
          {lastLine && lineComplete ? (
            <StoryButton icon="sprout" disabled={entering} onClick={() => setEntering(true)}>
              세계수의 씨앗을 받아든다
            </StoryButton>
          ) : null}
        </div>
      </div>
    </main>
  );

  if (screen === 'dungeon') return <Dungeon room={dungeonRoom} stamina={stamina} notice={dungeonNotice.text} noticeId={dungeonNotice.id} onNotice={setDungeonNotice} onCombat={action => {
    const result = resolveCombat(dungeonRoom, stamina, action);
    if (!result) return;
    let nextRoom = result.room;
    if (result.killed !== undefined) {
      const loot = defeatDungeonMonster(nextRoom, inventory, result.killed);
      if (loot) { nextRoom = loot.room; setInventory(loot.inventory); setDungeonNotice(loot.message); }
    }
    setDungeonRoom(nextRoom); setStamina(result.stamina);
    if (result.stamina === 0) setDungeonNotice('도망쳐야 한다');
  }} onResource={() => {
    const result = interactWithDungeonResource(dungeonRoom, inventory, stamina);
    setDungeonRoom(result.room); setInventory(result.inventory); setStamina(result.stamina);
    setDungeonNotice(result.message);
    return result.message;
  }}
    onAdvance={() => {
      if (stamina < 1) return;
      if (dungeonRoom.monsters.some(Boolean)) { setDungeonNotice('몬스터 때문에 지나갈 수 없다'); return; }
      const nextRoom = createDungeonRoom(dungeonRoom.floor + 1);
      const result = enterDungeonRoom(nextRoom, stamina, true);
      setStamina(result.stamina); setDungeonNotice(result.message); setDungeonRoom(nextRoom);
    }}
    onExit={() => { if (stamina <= 0) setFatigued(true); setScreen('game'); }}
    onBackpack={() => { setBackpackReturn('dungeon'); setScreen('backpack'); }} />;

  if (screen === 'shop') return <Shop inventory={inventory} gold={gold} onClose={() => setScreen('game')} onTrade={(side, id, quantity) => {
    const result = tradeItem(inventory, gold, side, id, quantity);
    if (!result) return null;
    setInventory(result.inventory);
    setGold(result.gold);
    return result.delta;
  }} />;

  if (screen === 'backpack') return <Backpack inventory={inventory} stamina={stamina} onUsePotion={id => {
    const result = consumeHealingPotion(inventory, stamina, id);
    if (!result) return;
    setInventory(result.inventory); setStamina(result.stamina);
  }} onClose={() => setScreen(backpackReturn)} onCraft={(recipe, quantity) => {
    if (craftProblem(inventory, recipe, quantity)) return false;
    setInventory(current => craftItems(current, recipe, quantity));
    return true;
  }} />;

  if (screen === 'game') return <Sanctuary treeHealth={treeHealth} onTreeHealth={setTreeHealth} fatigued={fatigued} treeStage={treeStage} onTreeStage={setTreeStage} stamina={stamina} onOpenDungeon={() => { const room = createDungeonRoom(); const result = enterDungeonRoom(room, stamina, false); setDungeonRoom(room); setStamina(result.stamina); setDungeonNotice(result.message); setScreen('dungeon'); }} onExit={() => { setCanResume(true); setUnrolling(false); setScreen('start'); }} gold={gold} onOpenShop={() => setScreen('shop')} playerName={playerName} day={day} inventory={inventory} logs={dayActions.length ? [...logs, { day, period: '낮', messages: dayActions }] : logs} onInteract={(label, item) => {
    if (item && inventory[item] < 1) return;
    if (item) setInventory(current => ({ ...current, [item]: Math.max(0, current[item] - 1) }));
    setDayActions(current => [...current, item ? '세계수에 ' + items.find(entry => entry.id === item)!.name + ' 1개를 사용했다.' : '세계수와 ' + label + '을 했다.']);
  }} onOpenBackpack={() => { setBackpackReturn('game'); setScreen('backpack'); }} onSleep={(records, health) => {
    setTreeHealth(health);
    setStamina(fatigued ? 80 : 100);
    setFatigued(false);
    setLogs(previous => previous.some(entry => entry.day === day && entry.period === '밤')
      ? previous : [...previous, ...records.map(record => record.period === '낮' && dayActions.length ? { ...record, messages: [...dayActions] } : record)]);
    setDayActions([]);
    if (health <= 0) { setEndReason('tree-dead'); setScreen('end'); return; }
    if (day < 100) {
      const nextDay = day + 1;
      setDay(nextDay);
      if ((nextDay - 1) % 10 === 0) setGold(current => current + 100);
    }
    else { setEndReason('complete'); setScreen('end'); }
  }} />;

  return (
    <main className="app">
      <section className="game-box">
        <p className="chapter-label">세계수 키우기</p>
        <h1>세계수의 성역</h1>
          <div className="screen">
            <h2>게임 종료</h2>
            <p>{playerName}, {endReason === 'tree-dead' ? '세계수가 죽고 말았습니다. 세계수의 가호가 사라지고 세계는 멸망했습니다.' : endReason === 'complete' ? '100일간의 육성이 끝났습니다!' : day + '일차에 게임을 종료했습니다.'}</p>
            <div className="button-group">
              <StoryButton icon="quill" onClick={returnToStart}>이야기를 다시 시작한다</StoryButton>
            </div>
          </div>
      </section>
    </main>
  );
}

export default App;
