import './StatusMeter.css';

export function StatusMeter({ value, label, rainbow = false }: { value: number; label: string; rainbow?: boolean }) {
  const amount = Math.max(0, Math.min(100, value));
  return <div className="status-meter" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={amount}>
    <div className="status-meter-track" aria-hidden="true">
      <div className="status-meter-segments status-meter-empty">{Array.from({ length: 10 }, (_, index) => <span key={index} />)}</div>
      <div className="status-meter-segments status-meter-fill" style={{ clipPath: 'inset(0 ' + (100 - amount) + '% 0 0 round 2px)', opacity: amount === 0 ? 0 : 1 }}>
        {Array.from({ length: 10 }, (_, index) => <span key={index} style={{ backgroundColor: rainbow ? 'hsl(' + (index * 120 / 9) + ' 55% 48%)' : '#c84949' }} />)}
      </div>
    </div>
  </div>;
}

