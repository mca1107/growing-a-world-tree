export const ITEM_LIMIT = 99;
export const INVENTORY_SLOTS = 20;
export type ItemId = 'slime' | 'bone-dust' | 'bat-wing' | 'fertilizer' | 'supplement' | 'fertilizer-mid' | 'supplement-mid' | 'fertilizer-high' | 'supplement-high' | 'glass-bottle' | 'healing-potion' | 'healing-potion-high' | 'temporary-item' | 'herb' | 'spring-water';
export type Inventory = Record<ItemId, number>;

export const items: { id: ItemId; name: string; image: string; description: string }[] = [
  { id: 'slime', name: '점액', image: '/items/slime.svg', description: '슬라임에게서 얻은 점액. 아이템 제작에 사용하거나 상점에 판매할 수 있다.' },
  { id: 'bone-dust', name: '뼛가루', image: '/items/bone-dust.svg', description: '스켈레톤에게서 얻은 뼛가루. 아이템 제작에 사용하거나 상점에 판매할 수 있다.' },
  { id: 'bat-wing', name: '박쥐 날개', image: '/items/bat-wing.svg', description: '흡혈 박쥐에게서 얻은 날개. 아이템 제작에 사용하거나 상점에 판매할 수 있다.' },
  { id: 'fertilizer', name: '하급 비료', image: '/items/fertilizer.svg', description: '세계수의 성장을 돕기 위해 만든 비료.' },
  { id: 'supplement', name: '하급 영양제', image: '/items/supplement.svg', description: '세계수의 건강을 돌보기 위해 만든 영양제.' },
  { id: 'fertilizer-mid', name: '중급 비료', image: '/items/fertilizer-mid.svg', description: '세계수의 성장을 돕는 재료를 정성껏 배합한 비료.' },
  { id: 'supplement-mid', name: '중급 영양제', image: '/items/supplement-mid.svg', description: '세계수의 건강을 위해 재료를 농축한 영양제.' },
  { id: 'fertilizer-high', name: '상급 비료', image: '/items/fertilizer-high.svg', description: '세계수의 성장을 위해 귀한 재료를 정제한 비료.' },
  { id: 'supplement-high', name: '상급 영양제', image: '/items/supplement-high.svg', description: '세계수의 건강을 위해 정성으로 완성한 영양제.' },
  { id: 'glass-bottle', name: '유리병', image: '/items/glass-bottle.svg', description: '샘물을 담거나 제작 재료로 쓰는 깨끗한 유리병.' },
  { id: 'healing-potion', name: '초급 회복약', image: '/items/healing-potion.svg', description: '체력을 20% 회복하는 붉은 물약. 체력은 100%를 넘지 않는다.' },
  { id: 'healing-potion-high', name: '고급 회복약', image: '/items/healing-potion-high.svg', description: '체력을 40% 회복하는 농축 회복약. 체력은 100%를 넘지 않는다.' },
  { id: 'temporary-item', name: '임시 아이템', image: '/items/temporary-item.svg', description: '아직 쓰임새가 밝혀지지 않은 신비로운 결정.' },
  { id: 'herb', name: '약초', image: '/items/herb.svg', description: '던전의 자생지에서 채집한 약초. 아이템 제작에 쓰인다.' },
  { id: 'spring-water', name: '샘물', image: '/items/spring-water.svg', description: '마법의 샘에서 유리병에 담은 물. 아이템 제작에 쓰인다.' },
];

export function addItem(inventory: Inventory, id: ItemId, amount: number): Inventory {
  if (!Number.isFinite(amount) || amount <= 0) return inventory;
  return { ...inventory, [id]: Math.min(ITEM_LIMIT, inventory[id] + Math.floor(amount)) };
}

export function createInitialInventory(): Inventory {
  const inventory: Inventory = { slime: 0, 'bone-dust': 0, 'bat-wing': 0, fertilizer: 0, supplement: 0, 'fertilizer-mid': 0, 'supplement-mid': 0, 'fertilizer-high': 0, 'supplement-high': 0, 'glass-bottle': 0, 'healing-potion': 0, 'healing-potion-high': 0, 'temporary-item': 0, herb: 0, 'spring-water': 0 };
  return inventory;
}

export type Recipe = { output: ItemId; ingredients: { id: ItemId; amount: number }[] };
export const recipes: Recipe[] = [
  { output: 'healing-potion', ingredients: [{ id: 'glass-bottle', amount: 1 }, { id: 'spring-water', amount: 1 }, { id: 'herb', amount: 1 }] },
  { output: 'healing-potion-high', ingredients: [{ id: 'glass-bottle', amount: 1 }, { id: 'spring-water', amount: 2 }, { id: 'herb', amount: 3 }] },
  { output: 'fertilizer', ingredients: [{ id: 'slime', amount: 2 }, { id: 'bone-dust', amount: 3 }, { id: 'glass-bottle', amount: 1 }] },
  { output: 'supplement', ingredients: [{ id: 'slime', amount: 1 }, { id: 'bat-wing', amount: 3 }, { id: 'glass-bottle', amount: 1 }] },
  { output: 'fertilizer-mid', ingredients: [{ id: 'slime', amount: 3 }, { id: 'bone-dust', amount: 4 }, { id: 'bat-wing', amount: 2 }, { id: 'glass-bottle', amount: 1 }, { id: 'spring-water', amount: 1 }] },
  { output: 'supplement-mid', ingredients: [{ id: 'slime', amount: 2 }, { id: 'bone-dust', amount: 2 }, { id: 'bat-wing', amount: 5 }, { id: 'glass-bottle', amount: 1 }, { id: 'herb', amount: 1 }] },
  { output: 'fertilizer-high', ingredients: [{ id: 'slime', amount: 4 }, { id: 'bone-dust', amount: 6 }, { id: 'bat-wing', amount: 4 }, { id: 'glass-bottle', amount: 1 }, { id: 'spring-water', amount: 1 }, { id: 'herb', amount: 1 }] },
  { output: 'supplement-high', ingredients: [{ id: 'slime', amount: 3 }, { id: 'bone-dust', amount: 4 }, { id: 'bat-wing', amount: 8 }, { id: 'glass-bottle', amount: 1 }, { id: 'spring-water', amount: 1 }, { id: 'herb', amount: 1 }] },
];
for (const recipe of recipes) recipe.ingredients.sort((a, b) => Number(b.id === 'glass-bottle') - Number(a.id === 'glass-bottle'));
export function craftProblem(inventory: Inventory, recipe: Recipe, quantity: number): string {
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > ITEM_LIMIT) return '수량은 1~99개로 선택해주세요.';
  if (inventory[recipe.output] + quantity > ITEM_LIMIT) return '아이템은 99개까지 소지할 수 있습니다.';
  if (recipe.ingredients.some(part => inventory[part.id] < part.amount * quantity)) return '제작에 필요한 재료가 부족합니다.';
  return '';
}
export function craftItems(inventory: Inventory, recipe: Recipe, quantity: number): Inventory {
  if (craftProblem(inventory, recipe, quantity)) return inventory;
  const next = { ...inventory, [recipe.output]: inventory[recipe.output] + quantity };
  for (const part of recipe.ingredients) next[part.id] -= part.amount * quantity;
  return next;
}

export function consumeHealingPotion(inventory: Inventory, stamina: number, id: ItemId = 'healing-potion') {
  if ((id !== 'healing-potion' && id !== 'healing-potion-high') || inventory[id] < 1 || stamina >= 100) return null;
  return { inventory: { ...inventory, [id]: inventory[id] - 1 }, stamina: Math.min(100, stamina + (id === 'healing-potion-high' ? 40 : 20)) };
}
