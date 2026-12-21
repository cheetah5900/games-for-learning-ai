export const VRAM_LIMIT = 24;
export const LATENCY_LIMIT = 120;
export const MAX_SLA = 30;
export const BASE_ENERGY = 3;

export const CARDS = {
  'quant-int8': {
    id: 'quant-int8',
    cost: 1,
    kind: 'quant',
    progress: 18,
    shield: 6,
    vramDelta: -8,
    latencyDelta: -10,
    draw: 0,
  },
  'quant-fp16': {
    id: 'quant-fp16',
    cost: 1,
    kind: 'quant',
    progress: 12,
    shield: 8,
    vramDelta: -4,
    latencyDelta: -5,
    draw: 0,
  },
  'dyn-batch': {
    id: 'dyn-batch',
    cost: 1,
    kind: 'batch',
    progress: 22,
    shield: 14,
    vramDelta: 1,
    latencyDelta: 28,
    draw: 0,
  },
  'kv-cache': {
    id: 'kv-cache',
    cost: 1,
    kind: 'cache',
    progress: 8,
    shield: 12,
    vramDelta: 0,
    latencyDelta: -35,
    draw: 0,
  },
  'canary-gate': {
    id: 'canary-gate',
    cost: 1,
    kind: 'canary',
    progress: 8,
    shield: 4,
    vramDelta: 0,
    latencyDelta: 0,
    canary: true,
    draw: 1,
  },
  'warm-scale': {
    id: 'warm-scale',
    cost: 2,
    kind: 'scale',
    progress: 26,
    shield: 20,
    vramDelta: -2,
    latencyDelta: -25,
    draw: 0,
  },
  'rollback': {
    id: 'rollback',
    cost: 1,
    kind: 'safety',
    progress: 4,
    shield: 6,
    vramDelta: -6,
    resetLatency: 65,
    healSla: 5,
    draw: 0,
  },
  'circuit-brk': {
    id: 'circuit-brk',
    cost: 1,
    kind: 'safety',
    progress: 10,
    shield: 10,
    vramDelta: 0,
    latencyDelta: -8,
    breaker: true,
    draw: 0,
  },
  'serve-fp32': {
    id: 'serve-fp32',
    cost: 1,
    kind: 'fp32',
    progress: 10,
    shield: 6,
    vramDelta: 2,
    latencyDelta: 0,
    draw: 0,
  },
};

export const STAGES = [
  {
    id: 'oom-titan',
    index: 0,
    handSize: 3,
    showLatency: false,
    bossMaxHp: 75,
    startVram: 18,
    startLatency: 70,
    starterDeck: [
      'quant-int8', 'quant-int8', 'quant-fp16',
      'quant-fp16', 'serve-fp32', 'serve-fp32',
    ],
    unlockCards: [],
    guaranteeOpening: ['quant-int8', 'quant-fp16', 'serve-fp32'],
    rewards: ['quant-int8', 'quant-fp16', 'serve-fp32'],
    intents: [
      { kind: 'vram-spike', traffic: 6, vram: 6, latency: 0, drift: 0 },
      { kind: 'traffic', traffic: 12, vram: 2, latency: 5, drift: 0 },
      { kind: 'vram-spike', traffic: 8, vram: 7, latency: 5, drift: 0 },
    ],
  },
  {
    id: 'latency-hydra',
    index: 1,
    handSize: 4,
    showLatency: true,
    bossMaxHp: 105,
    startVram: 12,
    startLatency: 85,
    starterDeck: [
      'dyn-batch', 'dyn-batch', 'kv-cache', 'kv-cache',
      'quant-int8', 'quant-fp16',
    ],
    unlockCards: ['dyn-batch', 'dyn-batch', 'kv-cache', 'kv-cache'],
    guaranteeOpening: ['dyn-batch', 'kv-cache'],
    rewards: ['kv-cache', 'dyn-batch', 'quant-int8'],
    intents: [
      { kind: 'latency-flood', traffic: 9, vram: 0, latency: 28, drift: 0 },
      { kind: 'traffic', traffic: 15, vram: 2, latency: 10, drift: 0 },
      { kind: 'latency-flood', traffic: 12, vram: 0, latency: 24, drift: 0 },
    ],
  },
  {
    id: 'drift-phantom',
    index: 2,
    handSize: 5,
    showLatency: true,
    bossMaxHp: 125,
    startVram: 12,
    startLatency: 75,
    starterDeck: [
      'canary-gate', 'canary-gate', 'circuit-brk', 'quant-int8',
      'dyn-batch', 'kv-cache', 'quant-fp16',
    ],
    unlockCards: ['canary-gate', 'canary-gate', 'circuit-brk'],
    guaranteeOpening: ['canary-gate', 'circuit-brk'],
    rewards: ['canary-gate', 'circuit-brk', 'kv-cache'],
    intents: [
      { kind: 'drift-attack', traffic: 6, vram: 0, latency: 8, drift: 10 },
      { kind: 'traffic', traffic: 14, vram: 2, latency: 12, drift: 0 },
      { kind: 'drift-attack', traffic: 8, vram: 2, latency: 15, drift: 12 },
    ],
  },
  {
    id: 'black-friday',
    index: 3,
    handSize: 5,
    showLatency: true,
    bossMaxHp: 160,
    startVram: 15,
    startLatency: 80,
    starterDeck: [
      'quant-int8', 'quant-int8', 'canary-gate', 'canary-gate',
      'dyn-batch', 'kv-cache', 'warm-scale', 'rollback', 'circuit-brk',
    ],
    unlockCards: ['warm-scale', 'rollback', 'canary-gate'],
    guaranteeOpening: ['warm-scale', 'rollback', 'canary-gate'],
    rewards: ['warm-scale', 'rollback', 'canary-gate'],
    intents: [
      { kind: 'vram-spike', traffic: 10, vram: 6, latency: 12, drift: 0 },
      { kind: 'drift-attack', traffic: 10, vram: 0, latency: 18, drift: 11 },
      { kind: 'latency-flood', traffic: 14, vram: 2, latency: 26, drift: 0 },
      { kind: 'mega-surge', traffic: 18, vram: 4, latency: 18, drift: 8 },
    ],
  },
];

function nextRand(state) {
  state._rng = (state._rng + 0x6d2b79f5) >>> 0;
  let t = state._rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function shuffle(arr, state) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand(state) * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function drawCards(state, count) {
  for (let i = 0; i < count; i++) {
    if (state.hand.length >= 7) break;
    if (state.drawPile.length === 0) {
      if (state.discardPile.length === 0) break;
      state.drawPile = shuffle(state.discardPile, state);
      state.discardPile = [];
    }
    state.hand.push(state.drawPile.shift());
  }
}

export function createState(stageIndex = 0, seed = 17, customDeck = null) {
  const idx = Math.max(0, Math.min(STAGES.length - 1, Number(stageIndex) || 0));
  const stage = STAGES[idx];
  const s = (seed >>> 0) || 17;
  let deck;
  if (Array.isArray(customDeck) && customDeck.length >= 6) {
    deck = idx >= 1 ? customDeck.filter((id) => id !== 'serve-fp32') : [...customDeck];
    // Ensure all cards required/unlocked up through this stage are merged into the carried deck
    for (let sIdx = 1; sIdx <= idx; sIdx++) {
      const reqList = STAGES[sIdx].unlockCards || [];
      const counts = {};
      for (const id of reqList) counts[id] = (counts[id] || 0) + 1;
      for (const [id, reqCount] of Object.entries(counts)) {
        const curCount = deck.filter((c) => c === id).length;
        for (let k = curCount; k < reqCount; k++) deck.push(id);
      }
    }
  } else {
    deck = [...stage.starterDeck];
  }

  const state = {
    seed: s,
    _rng: Math.imul(s + idx * 131, 2654435761) >>> 0,
    stageIndex: idx,
    stageId: stage.id,
    status: 'playing', // 'playing' | 'won' | 'lost'
    turn: 1,
    sla: MAX_SLA,
    maxSla: MAX_SLA,
    shield: 0,
    vram: stage.startVram,
    vramLimit: VRAM_LIMIT,
    latency: stage.startLatency,
    latencyLimit: LATENCY_LIMIT,
    energy: BASE_ENERGY,
    maxEnergy: BASE_ENERGY,
    nextTurnEnergyPenalty: 0,
    canaryActive: false,
    circuitBreaker: false,
    bossHp: stage.bossMaxHp,
    bossMaxHp: stage.bossMaxHp,
    intentIndex: 0,
    deck,
    drawPile: [],
    hand: [],
    discardPile: [],
    lastPlayedCard: null,
    rewardPicked: false,
    cardsPlayedCount: 0,
    int8PlayedCount: 0,
    driftBlockedCount: 0,
    oomCount: 0,
    events: [],
  };

  state.drawPile = shuffle(state.deck, state);
  const opening = [...(stage.guaranteeOpening || [])].reverse();
  for (const reqId of opening) {
    const pos = state.drawPile.indexOf(reqId);
    if (pos > 0) {
      state.drawPile.splice(pos, 1);
      state.drawPile.unshift(reqId);
    }
  }
  drawCards(state, stage.handSize || 5);
  return state;
}

export function getCurrentIntent(state) {
  const stage = STAGES[state.stageIndex];
  return stage.intents[state.intentIndex % stage.intents.length];
}

export function playCard(state, handIndex) {
  if (state.status !== 'playing') return false;
  if (handIndex < 0 || handIndex >= state.hand.length) return false;
  const cardId = state.hand[handIndex];
  const card = CARDS[cardId];
  if (!card || state.energy < card.cost) return false;

  state.energy -= card.cost;
  state.hand.splice(handIndex, 1);
  state.discardPile.push(cardId);
  state.lastPlayedCard = cardId;
  state.cardsPlayedCount += 1;
  if (cardId === 'quant-int8') state.int8PlayedCount += 1;

  state.bossHp = Math.max(0, state.bossHp - card.progress);
  state.shield += card.shield;
  state.vram = Math.max(4, state.vram + (card.vramDelta || 0));

  if (card.resetLatency !== undefined) {
    state.latency = Math.min(state.latency, card.resetLatency);
  } else if (card.latencyDelta) {
    state.latency = Math.max(40, state.latency + card.latencyDelta);
  }

  if (card.healSla) {
    state.sla = Math.min(state.maxSla, state.sla + card.healSla);
  }
  if (card.canary) state.canaryActive = true;
  if (card.breaker) state.circuitBreaker = true;
  if (card.draw > 0) drawCards(state, card.draw);

  state.events.push({ name: 'play-card', cardId, progress: card.progress });

  if (state.bossHp <= 0) {
    state.status = 'won';
    state.events.push({ name: 'won', stageIndex: state.stageIndex });
  }
  return true;
}

export function endTurn(state) {
  if (state.status !== 'playing') return false;
  const stage = STAGES[state.stageIndex];
  const intent = getCurrentIntent(state);

  // 1. Check OOM and Latency SLA penalties from player's end-of-turn server state
  let oomTriggered = false;
  let timeoutTriggered = false;
  let extraPenalty = 0;

  if (state.vram > state.vramLimit) {
    oomTriggered = true;
    extraPenalty += 5;
    state.oomCount += 1;
    state.nextTurnEnergyPenalty = 1;
    state.vram = state.vramLimit - 2; // Recover partially after crash
  }

  if (stage.showLatency !== false && state.latency > state.latencyLimit) {
    timeoutTriggered = true;
    extraPenalty += 3;
  }

  // 2. Resolve Boss Attack
  let driftBlocked = false;
  let driftDamage = intent.drift || 0;
  if (driftDamage > 0 && state.canaryActive) {
    driftBlocked = true;
    driftDamage = 0;
    state.driftBlockedCount += 1;
    state.bossHp = Math.max(0, state.bossHp - 12); // Canary counters!
  }

  const rawTraffic = intent.traffic || 0;
  const absorbed = Math.min(state.shield, rawTraffic);
  let unshielded = rawTraffic - absorbed + driftDamage;
  if (state.circuitBreaker && unshielded > 0) {
    unshielded = Math.ceil(unshielded * 0.5);
  }

  const totalSlaLoss = unshielded + extraPenalty;
  state.sla = Math.max(0, state.sla - totalSlaLoss);

  // Apply boss environmental pressure for next turn
  if (intent.vram) state.vram = Math.min(32, state.vram + intent.vram);
  if (intent.latency) state.latency = Math.min(200, state.latency + intent.latency);

  state.events.push({
    name: 'end-turn',
    intentKind: intent.kind,
    totalSlaLoss,
    absorbed,
    oomTriggered,
    timeoutTriggered,
    driftBlocked,
  });

  if (state.sla <= 0) {
    state.status = 'lost';
    state.events.push({ name: 'lost' });
    return true;
  }

  if (state.bossHp <= 0) {
    state.status = 'won';
    state.events.push({ name: 'won', stageIndex: state.stageIndex });
    return true;
  }

  // 3. Prepare next turn
  state.discardPile.push(...state.hand);
  state.hand = [];
  state.shield = 0;
  state.canaryActive = false;
  state.circuitBreaker = false;
  state.turn += 1;
  state.intentIndex = (state.intentIndex + 1) % stage.intents.length;
  state.energy = Math.max(1, BASE_ENERGY - state.nextTurnEnergyPenalty);
  state.nextTurnEnergyPenalty = 0;
  drawCards(state, stage.handSize || 5);
  return true;
}

export function pickReward(state, cardId) {
  if (state.status !== 'won' || state.rewardPicked) return false;
  if (!CARDS[cardId]) return false;
  state.deck.push(cardId);
  state.rewardPicked = true;
  state.events.push({ name: 'reward', cardId });
  return true;
}

export function observe(state) {
  return {
    stageIndex: state.stageIndex,
    stageId: state.stageId,
    status: state.status,
    turn: state.turn,
    sla: state.sla,
    maxSla: state.maxSla,
    shield: state.shield,
    vram: state.vram,
    vramLimit: state.vramLimit,
    latency: state.latency,
    latencyLimit: state.latencyLimit,
    energy: state.energy,
    canaryActive: state.canaryActive,
    circuitBreaker: state.circuitBreaker,
    bossHp: state.bossHp,
    bossMaxHp: state.bossMaxHp,
    intent: getCurrentIntent(state),
    hand: [...state.hand],
    drawCount: state.drawPile.length,
    discardCount: state.discardPile.length,
    deckSize: state.deck.length,
  };
}
