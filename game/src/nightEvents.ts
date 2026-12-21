export type EventOutcome = { healthDelta: number; result: string };
export type EventOption = { text: string; outcomes: readonly EventOutcome[] };
export type NightEvent = { id: string; type: 'normal' | 'choice'; text: string; outcome?: EventOutcome; options?: readonly EventOption[] };
export type NightResolution = { healthDelta: number; logs: string[] };

export const normalEvents: readonly NightEvent[] = [
  { id: 'hail', type: 'normal', text: '밤 사이에 굵직한 우박이 내렸다', outcome: { healthDelta: -5, result: '세계수의 건강 상태가 조금 감소했다.' } },
  { id: 'wind', type: 'normal', text: '밤새 강한 바람이 불었다', outcome: { healthDelta: -5, result: '세계수의 건강 상태가 조금 감소했다.' } },
  { id: 'moonlight', type: 'normal', text: '밤 동안 강한 마력이 담긴 달빛을 받았다', outcome: { healthDelta: 10, result: '세계수의 건강 상태가 증가했다.' } },
  { id: 'blessing', type: 'normal', text: '신관을 모셔와 축복을 부탁했다', outcome: { healthDelta: 10, result: '세계수의 건강 상태가 증가했다.' } },
];
export const choiceEvents: readonly NightEvent[] = [{
  id: 'merchant', type: 'choice', text: '수상한 떠돌이 상인에게 웬 물약을 얻었다. 듣기로는 식물을 위한 영양제라던데...\n세계수에 사용할까?',
  options: [
    { text: '상인을 믿어보자.\n사용한다.', outcomes: [
      { healthDelta: 10, result: '상인이 거짓말은 하지 않은 모양이다. 세계수가 조금 건강해졌다.' },
      { healthDelta: -10, result: '아무래도 그 상인은 사기꾼이었던 모양이다. 세계수가 조금 허약해졌다.' },
    ] },
    { text: '아무리 생각해도 수상하다.\n사용하지 않는다.', outcomes: [{ healthDelta: 0, result: '' }] },
  ],
}];

export function rollNightEvent(random: () => number = Math.random): NightEvent | null {
  if (random() >= 0.5) return null;
  const pool = random() < 0.6 ? normalEvents : choiceEvents;
  return pool[Math.floor(random() * pool.length)];
}
export function resolveNightEvent(event: NightEvent | null, optionIndex?: number, random: () => number = Math.random): NightResolution {
  if (!event) return { healthDelta: 0, logs: [] };
  const text = event.text.replace(/\n/g, ' ');
  if (event.type === 'normal') return { healthDelta: event.outcome!.healthDelta, logs: [text + '. ' + event.outcome!.result] };
  const option = event.options?.[optionIndex ?? -1];
  if (!option) throw new Error('선택 이벤트의 선택지가 필요합니다.');
  const outcome = option.outcomes[Math.floor(random() * option.outcomes.length)];
  return { healthDelta: outcome.healthDelta, logs: [text + ' — ' + option.text.replace(/\n/g, ' '), ...(outcome.result ? [outcome.result] : [])] };
}
export function applyNightHealth(health: number, delta: number): number {
  return Math.max(0, Math.min(100, health + delta));
}
