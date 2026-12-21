import type { CombatState } from './combat';
export type MonsterKind = 'slime' | 'skeleton' | 'bat';
const monsterKinds: MonsterKind[] = ['slime', 'skeleton', 'bat'];
export type DungeonRoomKind = 'empty' | 'monster' | 'spring' | 'herbs' | 'trap' | 'recovery';
export type DungeonRoom = { floor: number; combat?: CombatState; monsters: (MonsterKind | null)[]; paths: number; variant: number; kind: DungeonRoomKind; gathered: boolean; springUses: number; recovered: boolean };
export const roomDescriptions: Record<DungeonRoomKind, string> = {
  empty: '아무것도 없는 층이다',
  monster: '몬스터가 출몰하는 층이다',
  spring: '마법의 샘이 있는 층이다',
  herbs: '약초가 자라는 층이다',
  trap: '독가스가 새어 나오는 층이다',
  recovery: '회복 온천이 있는 층이다',
};
export function dungeonRoomChances(floor: number) {
  const shift = Math.min(20, Math.max(0, Math.floor((floor - 1) / 2)));
  return { empty: 20 - shift, monster: 20 + shift, gathering: 20, trap: 20 + shift, recovery: 20 - shift };
}
export function createDungeonRoom(floor = 1, random = Math.random): DungeonRoom {
  const chances = dungeonRoomChances(floor);
  const roll = random() * 100;
  const monsterEnd = chances.empty + chances.monster;
  const gatheringEnd = monsterEnd + chances.gathering;
  const kind: DungeonRoomKind = roll < chances.empty ? 'empty' : roll < monsterEnd ? 'monster'
    : roll < gatheringEnd ? (random() < .5 ? 'spring' : 'herbs')
    : roll < gatheringEnd + chances.trap ? 'trap' : 'recovery';
  const monsters = kind === 'monster' ? Array.from({ length: Math.min(5, 1 + Math.floor((floor - 1) / 5)) }, () => monsterKinds[Math.floor(random() * 3)]) : [];
  return { floor, kind, monsters, gathered: false, springUses: 0, recovered: false, paths: 1 + Math.floor(random() * 3), variant: Math.floor(random() * 3) };
}
