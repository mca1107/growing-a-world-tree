import { ITEM_LIMIT } from './inventory';
import type { Inventory, ItemId } from './inventory';
import type { DungeonRoom } from './dungeonState';
export function interactWithDungeonResource(room: DungeonRoom, inventory: Inventory, stamina: number) {
  const fail = (message: string) => ({ room, inventory, stamina, message });
  if (room.kind === 'recovery') {
    if (room.recovered) return fail('이 온천의 물은 이제 효과가 사라진 것 같다');
    if (stamina >= 100) return fail('');
    return { room: { ...room, recovered: true }, inventory, stamina: Math.min(100, stamina + 10), message: '회복 온천으로 체력 10%를 회복했다' };
  }
  if (room.kind === 'herbs') {
    if (room.gathered) return fail('이 층의 약초는 전부 채집했다');
    if (inventory.herb + 5 > ITEM_LIMIT) return fail('');
    return { room: { ...room, gathered: true }, inventory: { ...inventory, herb: inventory.herb + 5 }, stamina, message: '약초를 5개 채집했다' };
  }
  if (room.kind === 'spring') {
    if (room.springUses >= 5) return fail('이 샘의 물은 바닥났다');
    if (inventory['glass-bottle'] < 1) return fail('샘물을 담으려면 유리병이 필요하다');
    if (inventory['spring-water'] >= ITEM_LIMIT) return fail('');
    return { room: { ...room, springUses: room.springUses + 1 }, inventory: { ...inventory, 'glass-bottle': inventory['glass-bottle'] - 1, 'spring-water': inventory['spring-water'] + 1 }, stamina, message: '샘물을 1병 얻었다' };
  }
  return fail('');
}

// Movement is paid first; an exhausted explorer cannot take additional gas damage.
export function enterDungeonRoom(room: DungeonRoom, stamina: number, moving: boolean) {
  const afterMove = Math.max(0, stamina - (moving ? 1 : 0));
  if (afterMove === 0) return { stamina: 0, message: '피곤해서 더는 탐사할 수 없다' };
  if (room.kind !== 'trap') return { stamina: afterMove, message: '' };
  const afterGas = Math.max(0, afterMove - 5);
  return { stamina: afterGas, message: afterGas === 0 ? '머리가 어지럽다' : '독가스로 인해 피해를 입었다' };
}

export function defeatDungeonMonster(room: DungeonRoom, inventory: Inventory, index: number, random = Math.random) {
  const kind = room.monsters[index];
  if (room.kind !== 'monster' || !kind) return null;
  const loot: Record<NonNullable<typeof kind>, { id: ItemId; name: string; min: number; max: number }> = {
    slime: { id: 'slime', name: '점액', min: 2, max: 4 },
    skeleton: { id: 'bone-dust', name: '뼛가루', min: 1, max: 4 },
    bat: { id: 'bat-wing', name: '박쥐 날개', min: 2, max: 3 },
  };
  const drop = loot[kind];
  const rolled = drop.min + Math.floor(random() * (drop.max - drop.min + 1));
  const gained = Math.min(rolled, ITEM_LIMIT - inventory[drop.id]);
  return {
    room: { ...room, monsters: room.monsters.map((monster, slot) => slot === index ? null : monster) },
    inventory: { ...inventory, [drop.id]: inventory[drop.id] + gained },
    message: drop.name + (kind === 'slime' ? '을 ' : '를 ') + gained + '개 획득했다',
  };
}
