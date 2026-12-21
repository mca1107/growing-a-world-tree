import { useEffect, useRef, useState } from 'react';
import { items } from './inventory';
import type { Inventory, ItemId } from './inventory';
import { shopStock, shopSales, tradeProblem } from './shopTrade';
import type { TradeSide } from './shopTrade';
import './Backpack.css';
import './Shop.css';

export function Shop({ inventory, gold, onClose, onTrade }: {
  inventory: Inventory; gold: number; onClose: () => void;
  onTrade: (side: TradeSide, id: ItemId, quantity: number) => number | null;
}) {
  const [change, setChange] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current !== null) clearTimeout(timer.current);
  }, []);
  function trade(side: TradeSide, id: ItemId, quantity: number) {
    const amount = onTrade(side, id, quantity);
    if (amount === null) return false;
    setChange(current => (current ?? 0) + amount);
    // Additional trades update the amount without restarting the display window.
    if (timer.current === null) {
      timer.current = setTimeout(() => {
        setChange(null);
        timer.current = null;
      }, 1600);
    }
    return true;
  }
  return <main className="backpack-screen shop-screen">
    <div className="backpack-frame" aria-hidden="true" />
    <div className="backpack-inner shop-inner">
      <header className="backpack-header">
        <div><p className="backpack-kicker">물품 구매 및 전리품 판매</p><h1>상점</h1></div>
        <button className="story-button backpack-close" onClick={onClose}>
          <svg className="button-emblem" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21V11M12 15C5 16 3 11 3 7c6 0 9 3 9 8ZM12 11c0-5 3-8 9-8 0 5-3 9-9 8ZM6 21h12" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span>상점 나가기</span>
        </button>
      </header>
      <div className="shop-columns">
        {(['buy', 'sell'] as const).map(side => <section className="shop-section" key={side} aria-labelledby={'shop-' + side}>
          <h2 id={'shop-' + side}>{side === 'buy' ? '구매' : '판매'}</h2>
          <div className="shop-list" tabIndex={0} role="region" aria-label={side === 'buy' ? '구매 목록' : '판매 목록'}>
            {(side === 'buy' ? shopStock : shopSales).map(entry => {
              return <ShopRow key={entry.id} entry={entry} side={side} inventory={inventory} gold={gold} onTrade={trade} />;
            })}
          </div>
        </section>)}
      </div>
      <footer className="shop-wallet"><span>현재 소지금</span><strong aria-live="polite">{gold}G</strong>
        <span className="shop-changes" aria-live="polite">{change !== null && <span className={'gold-change ' + (change >= 0 ? 'gold-gain' : 'gold-spend')}>{change > 0 ? '+' : ''}{change}G</span>}</span>
      </footer>
    </div>
  </main>;
}

function ShopRow({ entry, side, inventory, gold, onTrade }: {
  entry: { id: ItemId; price: number }; side: TradeSide; inventory: Inventory; gold: number;
  onTrade: (side: TradeSide, id: ItemId, quantity: number) => boolean;
}) {
  const [quantity, setQuantity] = useState(1);
  const input = useRef<HTMLInputElement>(null);
  const item = items.find(value => value.id === entry.id)!;
  const action = side === 'buy' ? '구매' : '판매';
  const problem = tradeProblem(inventory, gold, side, item.id, quantity);
  useEffect(() => {
    const element = input.current;
    if (!element) return;
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      if (event.deltaY) setQuantity(current => Math.max(1, Math.min(99, current + (event.deltaY < 0 ? 1 : -1))));
    };
    element.addEventListener('wheel', wheel, { passive: false });
    return () => element.removeEventListener('wheel', wheel);
  }, []);
  return <article className="shop-item">
    <img src={item.image} alt="" />
    <div className="shop-item-copy">
      <strong>{item.name}{inventory[item.id] > 0 && <span> · {inventory[item.id]}개 보유중</span>}</strong>
      <span className="shop-description">{item.description}</span>
      <div className="shop-trade-controls">
        <input ref={input} className="craft-quantity" type="number" min="1" max="99" step="1" value={quantity} aria-label={item.name + ' ' + action + ' 수량'} onChange={event => setQuantity(Math.max(1, Math.min(99, Math.floor(Number(event.target.value) || 1))))} />
        <button className="craft-button shop-trade-button" disabled={!!problem} aria-label={item.name + ' ' + action} onClick={() => { if (onTrade(side, item.id, quantity)) setQuantity(1); }}>
          <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" strokeWidth="1.5" /><circle cx="16" cy="16" r="10" fill="none" stroke="currentColor" strokeWidth=".7" /><path d="M21 12a7 7 0 1 0 0 8v-4h-6" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
        </button>
      </div>
      <span className="shop-reason" role="status">{problem || '\u00a0'}</span>
    </div>
    <span className="shop-price" aria-label={(side === 'buy' ? '지출 ' : '수입 ') + quantity * entry.price + '골드'}>{side === 'buy' ? '-' : '+'}{quantity * entry.price}G</span>
  </article>;
}
