import type { DungeonRoom, MonsterKind } from './dungeonState';
export const monsterStats: Record<MonsterKind, { name: string; health: number; attack: number }> = {
  slime: { name: '슬라임', health: 20, attack: 4 }, skeleton: { name: '스켈레톤', health: 30, attack: 6 }, bat: { name: '흡혈 박쥐', health: 15, attack: 5 },
};
export const initialEquipment = {
  weapon: { name: '녹슨 검', attack: 10, chances: [0.1, 0.7, 0.2] as const },
  shield: { name: '낡은 방패', chances: [0.1, 0.7, 0.2] as const },
};
export type CombatState = { phase: 'player' | 'target' | 'enemy' | 'victory' | 'defeat'; health: number[]; hit?: number; nextEnemy: number; guard: boolean; result: string; detail: string };
export type CombatAction = { type: 'enter' | 'attack' | 'defend' | 'cancel' | 'enemy' | 'finish' | 'hit-finished' } | { type: 'target'; index: number };
export function rollCombatResult(chances: readonly [number, number, number], random: () => number) {
  const roll = random();
  return roll < chances[0] ? 0 : roll < chances[0] + chances[1] ? 1 : 2;
}
export function resolveCombat(room: DungeonRoom, stamina: number, action: CombatAction, random = Math.random): { room: DungeonRoom; stamina: number; killed?: number } | null {
  if (stamina <= 0) return null;
  const alive = room.monsters.some(Boolean);
  if (action.type === 'enter') {
    if (room.kind !== 'monster' || !alive || room.combat) return null;
    return { room: { ...room, combat: { phase: 'player', health: room.monsters.map(kind => kind ? monsterStats[kind].health : 0), nextEnemy: 0, guard: false, result: '', detail: '행동을 선택하세요' } }, stamina };
  }
  const state = room.combat;
  if (!state) return null;
  if (state.hit !== undefined) {
    if (action.type !== 'hit-finished') return null;
    const index = state.hit;
    return { room: { ...room, combat: { ...state, hit: undefined } }, stamina, killed: state.health[index] === 0 ? index : undefined };
  }
  if (action.type === 'finish' && state.phase === 'victory') return { room: { ...room, combat: undefined }, stamina };
  const combat = { ...state, health: [...state.health] };
  const result = { room: { ...room, combat }, stamina, killed: undefined as number | undefined };
  if (action.type === 'attack' && combat.phase === 'player') { combat.phase = 'target'; combat.result = ''; combat.detail = '공격 대상을 선택하세요'; return result; }
  if (action.type === 'cancel' && combat.phase === 'target') { combat.phase = 'player'; combat.detail = '행동을 선택하세요'; return result; }
  if (action.type === 'defend' && combat.phase === 'player') {
    combat.guard = true; combat.phase = 'enemy'; combat.nextEnemy = 0; combat.result = ''; combat.detail = ''; return result;
  }
  if (action.type === 'target' && combat.phase === 'target') {
    const kind = room.monsters[action.index];
    if (!kind || !(combat.health[action.index] > 0)) return null;
    const outcome = rollCombatResult(initialEquipment.weapon.chances, random);
    const damage = initialEquipment.weapon.attack * [0.5, 1, 1.5][outcome];
    combat.health[action.index] = Math.max(0, combat.health[action.index] - damage);
    combat.result = ['공격 실패', '공격 성공', '공격 대성공'][outcome];
    combat.detail = '';
    combat.hit = action.index;
    combat.phase = combat.health.some(hp => hp > 0) ? 'enemy' : 'victory'; combat.nextEnemy = 0;
    return result;
  }
  if (action.type === 'enemy' && combat.phase === 'enemy') {
    const index = room.monsters.findIndex((kind, i) => i >= combat.nextEnemy && kind !== null && combat.health[i] > 0);
    if (index < 0) { combat.phase = combat.health.some(hp => hp > 0) ? 'player' : 'victory'; combat.guard = false; combat.detail = combat.phase === 'player' ? '행동을 선택하세요' : '몬스터를 모두 쓰러뜨렸다'; return result; }
    const kind = room.monsters[index]!;
    const attack = monsterStats[kind].attack;
    let damage = attack;
    if (combat.guard) {
      const outcome = rollCombatResult(initialEquipment.shield.chances, random);
      damage = outcome === 0 ? attack * 0.5 : 0;
      combat.result = ['방어 실패', '방어 성공', '방어 대성공'][outcome];
      if (outcome === 2) {
        combat.health[index] = Math.max(0, combat.health[index] - attack * 0.5);
        combat.hit = index;
      }
      combat.detail = '';
      combat.guard = false;
    } else { combat.result = ''; combat.detail = ''; }
    result.stamina = Math.max(0, stamina - damage);
    combat.nextEnemy = index + 1;
    if (result.stamina === 0) { combat.phase = 'defeat'; combat.result = ''; combat.detail = '도망쳐야 한다'; }
    else if (!combat.health.some(hp => hp > 0)) combat.phase = 'victory';
    return result;
  }
  return null;
}
