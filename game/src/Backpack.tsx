import { useEffect, useRef, useState } from 'react';
import { INVENTORY_SLOTS, ITEM_LIMIT, items, recipes, craftProblem } from './inventory';
import type { Inventory, ItemId, Recipe } from './inventory';
import './Backpack.css';

function SproutIcon() {
  return <svg className="button-emblem" viewBox="0 0 24 24" aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21V11M12 15C5 16 3 11 3 7c6 0 9 3 9 8ZM12 11c0-5 3-8 9-8 0 5-3 9-9 8ZM6 21h12" />
    </g>
  </svg>;
}

export function Backpack({ inventory, onClose, onCraft, stamina, onUsePotion }: { stamina: number; onUsePotion: (id: ItemId) => void; inventory: Inventory; onClose: () => void; onCraft: (recipe: Recipe, quantity: number) => boolean }) {
  const [selected, setSelected] = useState<ItemId | null>(null);
  const [spread, setSpread] = useState(0);
  const owned = items.filter(item => inventory[item.id] > 0);
  const selectedItem = items.find(item => item.id === selected);

  return <main className="backpack-screen">
    <div className="backpack-frame" aria-hidden="true" />
    <div className="backpack-inner">
      <header className="backpack-header">
        <div><p className="backpack-kicker">소지한 아이템 확인 및 새로운 물품 제작</p><h1>배낭</h1></div>
        <button className="story-button backpack-close" onClick={onClose}><SproutIcon /><span>배낭 닫기</span></button>
      </header>
      <div className="backpack-layout">
        <section className="backpack-storage" aria-label="소지 아이템">
          <div className="inventory-grid">
            {Array.from({ length: INVENTORY_SLOTS }, (_, index) => {
              const item = owned[index];
              return item ? <div className="inventory-slot-wrap" key={item.id}><button className={'item-slot' + (selected === item.id ? ' is-selected' : '')}
                key={item.id} aria-label={item.name + ' ' + inventory[item.id] + '개'} aria-pressed={selected === item.id}
                onClick={() => setSelected(item.id)}>
                <img src={item.image} alt="" draggable={false} />
                <span className="item-quantity">{inventory[item.id]}</span>
              </button>
                {selected === item.id && (item.id === 'healing-potion' || item.id === 'healing-potion-high') && <button className="story-button item-use-button" disabled={stamina >= 100} onClick={() => onUsePotion(item.id)}>사용</button>}
              </div> : <div className="item-slot empty-slot" key={'empty-' + index} aria-label="빈 아이템 칸" />;
            })}
          </div>
          <div className="item-inspection" aria-live="polite">
            {selectedItem ? <><h2>{selectedItem.name}<span>{inventory[selectedItem.id]} / {ITEM_LIMIT}</span></h2><p>{selectedItem.description}</p></>
              : null}
          </div>
        </section>
        <section className="recipe-book" aria-label="제작 도감">
          {recipes.map((recipe, index) => <RecipePage key={recipe.output} recipe={recipe} inventory={inventory} page={index + 1} active={Math.floor(index / 2) === spread} onCraft={onCraft}
            canTurn={index % 2 === 0 ? spread > 0 : (spread + 1) * 2 < recipes.length}
            onTurn={() => setSpread(current => current + (index % 2 === 0 ? -1 : 1))} />)}
        </section>
      </div>
    </div>
  </main>;
}

function RecipePage({ recipe, inventory, page, onCraft, canTurn, onTurn, active }: { active: boolean; recipe: Recipe; inventory: Inventory; page: number; onCraft: (recipe: Recipe, quantity: number) => boolean; canTurn: boolean; onTurn: () => void }) {
  const [quantity, setQuantity] = useState(1);
  const input = useRef<HTMLInputElement>(null);
  const item = items.find(entry => entry.id === recipe.output)!;
  const problem = craftProblem(inventory, recipe, quantity);
  useEffect(() => {
    const element = input.current;
    if (!element) return;
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      if (!event.deltaY) return;
      setQuantity(value => Math.max(1, Math.min(99, value + (event.deltaY < 0 ? 1 : -1))));
      
    };
    element.addEventListener('wheel', wheel, { passive: false });
    return () => element.removeEventListener('wheel', wheel);
  }, []);
  return <article className={"recipe-page" + (page % 2 === 0 ? " recipe-page-right" : "")} aria-hidden={!active} inert={!active} style={{ visibility: active ? "visible" : "hidden" }}>
    <div className="recipe-content">
    <h2>{item.name}</h2>
    <div className="recipe-rule" aria-hidden="true">✧</div>
    <p className="recipe-description">{item.description}</p>
    <div className="recipe-controls">
      <img className="recipe-output" src={item.image} alt={item.name} />
      <input ref={input} className="craft-quantity" type="number" min="1" max="99" step="1" value={quantity} aria-label={item.name + ' 제작 수량'} onChange={event => { setQuantity(Math.max(1, Math.min(99, Math.floor(Number(event.target.value) || 1))));  }} />
      <button className="craft-button" disabled={!!problem} aria-label={item.name + ' 제작'} onClick={() => { if (onCraft(recipe, quantity)) setQuantity(1); }}>
        <svg viewBox="0 0 32 32" aria-hidden="true"><g transform="rotate(38 16 16)" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"><path d="M14 12h4v15a2 2 0 0 1-4 0Z" fill="currentColor" fillOpacity=".22" /><path d="M6 5h19v8H6Z" fill="currentColor" fillOpacity=".12" /><path d="M9 5v8M22 5v8" fill="none" /></g></svg>
      </button>
    </div>
    <p className="ingredients-label">필요한 재료</p>
    <div className="recipe-ingredients">
      {recipe.ingredients.map(part => {
        const ingredient = items.find(entry => entry.id === part.id)!;
        const needed = part.amount * quantity;
        return <div className={'recipe-ingredient' + (inventory[part.id] < needed ? ' insufficient' : '')} key={part.id}>
          <img src={ingredient.image} alt={ingredient.name} /><span>{needed}</span><small>{ingredient.name}</small>
        </div>;
      })}
    </div>
    <p className="craft-notice" role="status">{problem}</p>
    </div>
    <span className="recipe-page-number" aria-label={page + '쪽'}>{page}</span>
    <button className="page-fold" disabled={!canTurn} onClick={onTurn} aria-label={page % 2 ? '이전 페이지' : '다음 페이지'} />
  </article>;
}
