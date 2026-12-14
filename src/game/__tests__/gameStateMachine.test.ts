import { describe, it, expect } from 'vitest';
import {
  INITIAL_MACHINE_STATE,
  reduce,
  type MachineContext,
  type MachineState,
} from '../gameStateMachine';
import type { CalculationQuestion, RecallQuestion } from '../types';

const recallQ: RecallQuestion = {
  id: 'recall-test',
  mode: 'recall',
  displayItems: [1, 2, 3],
  correctAnswer: [1, 2, 3],
  expression: '1 , 2 , 3',
};

const calcQ: CalculationQuestion = {
  id: 'calc-test',
  mode: 'calculation',
  displayItems: [1, 2],
  correctAnswer: 3,
  expression: '1 + 2 = 3',
  operation: 'sum',
  operands: [1, 2],
};

const calcCtx: MachineContext = {
  question: calcQ,
  correctValue: 3,
  isMultipleChoice: false,
};

const calcMcCtx: MachineContext = {
  question: calcQ,
  correctValue: 3,
  isMultipleChoice: true,
};

const recallCtx: MachineContext = {
  question: recallQ,
  correctValue: [1, 2, 3],
  isMultipleChoice: false,
};

function startToB(
  ctx: MachineContext,
  totalItems = 1,
): MachineState {
  let s = reduce(
    INITIAL_MACHINE_STATE,
    { type: 'START', totalItems, now: 1000 },
    ctx,
  );
  if (totalItems > 0) {
    for (let i = 0; i < totalItems; i++) {
      s = reduce(s, { type: 'ADVANCE_A', now: 2000 + i * 100 }, ctx);
    }
  }
  return s;
}

describe('gameStateMachine.reduce — START', () => {
  it('starts in idle state', () => {
    expect(INITIAL_MACHINE_STATE).toEqual({ phase: 'idle' });
  });

  it('transitions idle → A when totalItems > 0', () => {
    const s = reduce(
      INITIAL_MACHINE_STATE,
      { type: 'START', totalItems: 3, now: 1000 },
      calcCtx,
    );
    expect(s.phase).toBe('A');
    if (s.phase === 'A') {
      expect(s.itemIndex).toBe(0);
      expect(s.totalItems).toBe(3);
    }
  });

  it('transitions idle → B when totalItems = 0', () => {
    const s = reduce(
      INITIAL_MACHINE_STATE,
      { type: 'START', totalItems: 0, now: 1000 },
      calcCtx,
    );
    expect(s.phase).toBe('B');
  });

  it('is a no-op when already past idle', () => {
    const s: MachineState = { phase: 'B', startedAt: 1000 };
    const next = reduce(
      s,
      { type: 'START', totalItems: 3, now: 2000 },
      calcCtx,
    );
    expect(next).toBe(s);
  });
});

describe('gameStateMachine.reduce — ADVANCE_A', () => {
  it('advances itemIndex through all items', () => {
    let s = reduce(
      INITIAL_MACHINE_STATE,
      { type: 'START', totalItems: 3, now: 1000 },
      calcCtx,
    );

    s = reduce(s, { type: 'ADVANCE_A', now: 2000 }, calcCtx);
    if (s.phase === 'A') expect(s.itemIndex).toBe(1);

    s = reduce(s, { type: 'ADVANCE_A', now: 3000 }, calcCtx);
    if (s.phase === 'A') expect(s.itemIndex).toBe(2);

    s = reduce(s, { type: 'ADVANCE_A', now: 4000 }, calcCtx);
    expect(s.phase).toBe('B');
  });

  it('is a no-op outside phase A', () => {
    const s: MachineState = { phase: 'B', startedAt: 1000 };
    expect(reduce(s, { type: 'ADVANCE_A', now: 2000 }, calcCtx)).toBe(s);
  });
});

describe('gameStateMachine.reduce — SUBMIT', () => {
  it('records correct verdict for a matching single answer', () => {
    let s = startToB(calcCtx);
    s = reduce(s, { type: 'SUBMIT', userAnswer: 3, now: 5000 }, calcCtx);

    expect(s.phase).toBe('D');
    if (s.phase === 'D') {
      expect(s.result.verdict).toBe('correct');
      expect(s.result.userAnswer).toBe(3);
      expect(s.result.correctAnswer).toBe(3);
      expect(s.result.timeMs).toBe(3000);
    }
  });

  it('records wrong verdict for a mismatched answer', () => {
    let s = startToB(calcCtx);
    s = reduce(s, { type: 'SUBMIT', userAnswer: 5, now: 5000 }, calcCtx);

    if (s.phase === 'D') {
      expect(s.result.verdict).toBe('wrong');
    }
  });

  it('records correct verdict for a matching array (recall)', () => {
    let s = startToB(recallCtx, 3);
    s = reduce(
      s,
      { type: 'SUBMIT', userAnswer: [1, 2, 3], now: 5000 },
      recallCtx,
    );

    if (s.phase === 'D') {
      expect(s.result.verdict).toBe('correct');
    }
  });

  it('records wrong verdict for partial recall match', () => {
    let s = startToB(recallCtx, 3);
    s = reduce(
      s,
      { type: 'SUBMIT', userAnswer: [1, 2, 5], now: 5000 },
      recallCtx,
    );

    if (s.phase === 'D') {
      expect(s.result.verdict).toBe('wrong');
    }
  });

  it('records correct verdict in MC when correct value is selected', () => {
    let s = startToB(calcMcCtx);
    s = reduce(
      s,
      { type: 'SUBMIT', userAnswer: 3, now: 5000 },
      calcMcCtx,
    );

    if (s.phase === 'D') {
      expect(s.result.verdict).toBe('correct');
    }
  });

  it('is a no-op outside phase B', () => {
    const s: MachineState = {
      phase: 'A',
      itemIndex: 0,
      totalItems: 1,
    };
    expect(
      reduce(s, { type: 'SUBMIT', userAnswer: 3, now: 2000 }, calcCtx),
    ).toBe(s);
  });

  it('is a no-op after phase D', () => {
    let s = startToB(calcCtx);
    s = reduce(s, { type: 'SUBMIT', userAnswer: 3, now: 5000 }, calcCtx);
    const before = s;

    const after = reduce(
      s,
      { type: 'SUBMIT', userAnswer: 3, now: 6000 },
      calcCtx,
    );
    expect(after).toBe(before);
  });
});

describe('gameStateMachine.reduce — TIMEOUT and SKIP', () => {
  it('TIMEOUT from B → D with verdict=timeout', () => {
    let s = startToB(calcCtx);
    s = reduce(s, { type: 'TIMEOUT', now: 5000 }, calcCtx);

    expect(s.phase).toBe('D');
    if (s.phase === 'D') {
      expect(s.result.verdict).toBe('timeout');
      expect(s.result.userAnswer).toBeNull();
    }
  });

  it('SKIP from B → D with verdict=skip', () => {
    let s = startToB(calcCtx);
    s = reduce(s, { type: 'SKIP', now: 5000 }, calcCtx);

    expect(s.phase).toBe('D');
    if (s.phase === 'D') {
      expect(s.result.verdict).toBe('skip');
      expect(s.result.userAnswer).toBeNull();
    }
  });

  it('SKIP is a no-op outside phase B', () => {
    const s: MachineState = { phase: 'A', itemIndex: 0, totalItems: 1 };
    expect(reduce(s, { type: 'SKIP', now: 1000 }, calcCtx)).toBe(s);
  });

  it('TIMEOUT is a no-op outside phase B', () => {
    const s: MachineState = { phase: 'idle' };
    expect(reduce(s, { type: 'TIMEOUT', now: 1000 }, calcCtx)).toBe(s);
  });
});

describe('gameStateMachine.reduce — CONTINUE', () => {
  it('transitions D → idle', () => {
    let s = startToB(calcCtx);
    s = reduce(s, { type: 'SUBMIT', userAnswer: 3, now: 5000 }, calcCtx);
    const after = reduce(s, { type: 'CONTINUE' }, calcCtx);
    expect(after.phase).toBe('idle');
  });

  it('is a no-op outside phase D', () => {
    const idle: MachineState = { phase: 'idle' };
    expect(reduce(idle, { type: 'CONTINUE' }, calcCtx)).toBe(idle);

    const a: MachineState = { phase: 'A', itemIndex: 0, totalItems: 1 };
    expect(reduce(a, { type: 'CONTINUE' }, calcCtx)).toBe(a);

    const b: MachineState = { phase: 'B', startedAt: 1000 };
    expect(reduce(b, { type: 'CONTINUE' }, calcCtx)).toBe(b);
  });
});

describe('gameStateMachine.reduce — RESET', () => {
  it('returns to idle from any state', () => {
    expect(
      reduce(INITIAL_MACHINE_STATE, { type: 'RESET' }, calcCtx).phase,
    ).toBe('idle');

    const b: MachineState = { phase: 'B', startedAt: 1000 };
    expect(reduce(b, { type: 'RESET' }, calcCtx).phase).toBe('idle');
  });
});