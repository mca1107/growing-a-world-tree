export type GameLogEntry = {
  day: number;
  period: '낮' | '밤';
  messages: readonly string[];
};

export const dailyRemarks = [
  '오늘은 날이 좋았다.',
  '오늘은 주변의 잡초를 정리했다.',
] as const;

export function createDayRecords(
  day: number,
  tree: { stage: string; health: number },
  dayActions: readonly string[] = [],
  nightResults: readonly string[] = [],
): GameLogEntry[] {
  const daytime = dayActions.length
    ? [...dayActions]
    : [dailyRemarks[Math.floor(Math.random() * dailyRemarks.length)]];

  return [
    { day, period: '낮', messages: daytime.map(withSentenceEnding) },
    {
      day,
      period: '밤',
      messages: [
        ...nightResults.map(withSentenceEnding),
        `오늘 세계수의 건강 상태는 ${tree.health}%이고 성장 단계는 ${tree.stage}이다.`,
      ],
    },
  ];
}

export function withSentenceEnding(text: string): string {
  const trimmed = text.trim();
  return !trimmed || /[.!?…。！？]["'”’)]?$/.test(trimmed) ? trimmed : trimmed + '.';
}

// Also normalize records already collected in the current play session.
export function formatLogMessages(messages: readonly string[]): string[] {
  const result: string[] = [];
  for (let index = 0; index < messages.length; index++) {
    const stage = messages[index].match(/^세계수의 성장 단계는 (.+)이다\.?$/);
    const health = messages[index + 1]?.match(/^세계수의 건강 상태는 ([\d.]+)%이다\.?$/);
    if (stage && health) {
      result.push('오늘 세계수의 건강 상태는 ' + health[1] + '%이고 성장 단계는 ' + stage[1] + '이다.');
      index++;
    } else result.push(withSentenceEnding(messages[index]));
  }
  return result;
}
