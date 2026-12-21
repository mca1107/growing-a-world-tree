import { ITEM_LIMIT } from './inventory';
import type { Inventory, ItemId } from './inventory';
export type TradeSide = 'buy' | 'sell';
export const shopStock: { id: ItemId; price: number }[] = [
  { id: 'glass-bottle', price: 10 },
  { id: 'healing-potion', price: 25 },
  { id: 'temporary-item', price: 40 },
];
export const shopSales: { id: ItemId; price: number }[] = [
  { id: 'slime', price: 5 },
  { id: 'bone-dust', price: 8 },
  { id: 'bat-wing', price: 15 },
];
export function tradeProblem(inventory: Inventory, gold: number, side: TradeSide, id: ItemId, quantity = 1): string {
  const entry = (side === 'buy' ? shopStock : shopSales).find(item => item.id === id);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) return '수량은 1~99개로 선택해주세요.';
  if (!entry) return '거래할 수 없는 아이템입니다.';
  if (side === 'buy' && inventory[id] + quantity > ITEM_LIMIT) return '아이템은 99개까지 소지할 수 있습니다.';
  if (side === 'buy' && gold < entry.price * quantity) return '소지금이 부족합니다.';
  if (side === 'sell' && inventory[id] < 1) return '판매할 아이템이 없습니다.';
  if (side === 'sell' && inventory[id] < quantity) return '판매할 아이템 수량이 부족합니다.';
  return '';
}
export function tradeItem(inventory: Inventory, gold: number, side: TradeSide, id: ItemId, quantity = 1) {
  if (tradeProblem(inventory, gold, side, id, quantity)) return null;
  const entry = (side === 'buy' ? shopStock : shopSales).find(item => item.id === id)!;
  const delta = (side === 'buy' ? -entry.price : entry.price) * quantity;
  return { inventory: { ...inventory, [id]: inventory[id] + (side === 'buy' ? quantity : -quantity) }, gold: gold + delta, delta };
}
