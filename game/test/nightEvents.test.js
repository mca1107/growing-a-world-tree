import test from 'node:test';
import assert from 'node:assert/strict';
import { rollNightEvent, resolveNightEvent, applyNightHealth } from '../src/nightEvents.ts';

function roll(...values) {
  return rollNightEvent(() => {
    assert.ok(values.length, '예상보다 많은 난수 호출');
    return values.shift();
  });
}

test('발생 판정값이 0.5 이상이면 건강 변화와 로그가 없다', () => {
  const event = roll(0.5);
  assert.equal(event, null);
  assert.deepEqual(resolveNightEvent(event), { healthDelta: 0, logs: [] });
});

test('일반 이벤트는 네 구간에서 균등하게 뽑고 본문과 결과를 한 줄에 기록한다', () => {
  const cases = [['hail', -5], ['wind', -5], ['moonlight', 10], ['blessing', 10]];
  for (const [index, [id, delta]] of cases.entries()) {
    for (const draw of [index / 4, (index + 1) / 4 - Number.EPSILON]) {
      const event = roll(0.49999, 0.59999, draw);
      assert.equal(event.id, id);
      assert.deepEqual(resolveNightEvent(event), {
        healthDelta: delta, logs: [event.text + '. ' + event.outcome.result],
      });
    }
  }
});

test('상인 영양제는 선택이 필요하고 사용 시 반반 확률로 건강이 10씩 변한다', () => {
  const event = roll(0, 0.6, 0);
  assert.equal(event.id, 'merchant');
  assert.throws(() => resolveNightEvent(event), /선택지/);
  for (const [draw, delta] of [[0.49999, 10], [0.5, -10]]) {
    const { healthDelta, logs } = resolveNightEvent(event, 0, () => draw);
    assert.equal(healthDelta, delta);
    assert.equal(logs.length, 2);
    assert.match(logs[0], /사용한다\.$/);
    assert.ok(logs[1].length > 0);
  }
});

test('영양제를 거절하면 선택 기록만 남는다', () => {
  const { healthDelta, logs } = resolveNightEvent(roll(0, 0.9, 0), 1);
  assert.equal(healthDelta, 0);
  assert.equal(logs.length, 1);
  assert.match(logs[0], /사용하지 않는다\.$/);
});

test('밤 건강 변화는 0~100 범위로 제한한다', () => {
  assert.equal(applyNightHealth(4, -5), 0);
  assert.equal(applyNightHealth(5, -5), 0);
  assert.equal(applyNightHealth(6, -5), 1);
  assert.equal(applyNightHealth(95, 10), 100);
});
