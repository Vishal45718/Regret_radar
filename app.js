/* ============================================================
   REGRET RADAR — Main Application
   ============================================================ */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  App.init();
});

// ── AI Analysis Engine (mock) ───────────────────────────────
const AnalysisEngine = (() => {

  // Extract keywords and tone from input text
  function analyzeInput(text) {
    const lower = text.toLowerCase();

    // Categories
    const isMoney = /[\d,]+|₹|\$|£|€|spend|buy|purchase|cost|price|paid|invest|afford/i.test(lower);
    const isStudy = /study|exam|assignment|homework|college|school|learn|class/i.test(lower);
    const isRelationship = /text|call|reply|them|her|him|date|confess|message|break|leave|stay/i.test(lower);
    const isWork = /quit|resign|job|project|work|career|freelance|client|boss/i.test(lower);
    const isHealth = /eat|diet|exercise|gym|sleep|rest|drink|smoke|skip|junk/i.test(lower);
    const isCreative = /start|build|create|design|write|draw|code|launch|ship/i.test(lower);

    // Amount detection
    const amountMatch = lower.match(/[\$₹£€]?\s*([\d,]+)/);
    const amount = amountMatch ? parseInt(amountMatch[1].replace(',', '')) : 0;

    // Urgency words
    const isUrgent = /tonight|today|now|immediately|asap|deadline/i.test(lower);
    const isHesitant = /should i|wondering|not sure|maybe|thinking/i.test(lower);
    const isNegative = /quit|skip|stop|avoid|cancel|drop|fail|lose/i.test(lower);

    // Hash to create variation
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      hash = ((hash << 5) - hash) + text.charCodeAt(i);
      hash |= 0;
    }
    const seed = Math.abs(hash);
    const rng = (min, max, offset = 0) => {
      const val = ((seed + offset * 7919) % 100) / 100;
      return Math.round(min + val * (max - min));
    };

    return { isMoney, isStudy, isRelationship, isWork, isHealth, isCreative,
             amount, isUrgent, isHesitant, isNegative, seed, rng, lower };
  }

  function generate(text) {
    const ctx = analyzeInput(text);
    const { rng, seed } = ctx;

    // ── Scores ──────────────────────────────
    let regretScore, doItScore, dontDoItScore;
    let futureMessage;
    let doItTimeline, dontDoItTimeline;

    // Default values shaped by context
    if (ctx.isMoney) {
      const expensive = ctx.amount > 5000;
      regretScore = expensive ? rng(30, 70, 1) : rng(15, 45, 1);
      doItScore   = rng(50, 85, 2);
      dontDoItScore = rng(40, 75, 3);
      futureMessage  = expensive
        ? `You probably won't regret spending the money. You'll regret buying it without knowing why you wanted it.`
        : `Small purchases rarely define you. What will define you is whether you actually use what you buy.`;
      doItTimeline = [
        { day: 'TODAY', event: 'Decision made. Purchase complete.', desc: 'The dopamine rush hits immediately.' },
        { day: 'DAY 3', event: 'Initial excitement starts fading.', desc: "You're using it heavily — justifying the cost." },
        { day: 'DAY 7', event: 'It becomes part of your routine.', desc: 'The novelty settles into utility.' },
        { day: 'DAY 14', event: 'You notice its impact on your workflow.', desc: "Either it's paying off, or collecting dust." },
        { day: 'DAY 30', event: 'The budget adjusts.', desc: 'You evaluate: was it worth it?' },
      ];
      dontDoItTimeline = [
        { day: 'TODAY', event: 'Decision paused. Money saved.', desc: 'Slight relief — or mild FOMO begins.' },
        { day: 'DAY 3', event: 'You think about it less.', desc: 'The urge begins to fade naturally.' },
        { day: 'DAY 7', event: 'You notice what you redirected funds to.', desc: 'Either satisfied or second-guessing.' },
        { day: 'DAY 14', event: 'A month of the original desire passes.', desc: 'You either forget or the desire intensifies.' },
        { day: 'DAY 30', event: 'Clarity arrives.', desc: 'You know if this was the right call.' },
      ];

    } else if (ctx.isStudy) {
      regretScore = ctx.isNegative ? rng(55, 80, 1) : rng(20, 50, 1);
      doItScore   = rng(40, 65, 2);
      dontDoItScore = rng(55, 80, 3);
      futureMessage = `Rest matters. But Future You is watching whether "tonight" becomes a pattern. One night rarely breaks you — a habit can.`;
      doItTimeline = [
        { day: 'TODAY', event: 'You study. It\'s difficult at first.', desc: 'Momentum builds after 20 minutes.' },
        { day: 'DAY 3', event: 'Concepts begin to click.', desc: 'You feel more prepared and less anxious.' },
        { day: 'DAY 7', event: 'Exam approaching. You feel ready.', desc: 'Confidence is visible in your attitude.' },
        { day: 'DAY 14', event: 'Results reflect your effort.', desc: 'The hard work compounds into outcome.' },
        { day: 'DAY 30', event: 'Foundation built for next chapter.', desc: "You didn't burn the bridge." },
      ];
      dontDoItTimeline = [
        { day: 'TODAY', event: 'You take the night off.', desc: 'Short-term relief. The guilt lingers a little.' },
        { day: 'DAY 3', event: 'The gap in knowledge shows.', desc: "You're cramming what you skipped." },
        { day: 'DAY 7', event: 'Exam hits. You feel slightly underprepared.', desc: "One topic is shakier than you'd like." },
        { day: 'DAY 14', event: 'Results are mixed.', desc: 'You wonder what one extra night could have done.' },
        { day: 'DAY 30', event: 'You remember this decision.', desc: 'It informs the next one.' },
      ];

    } else if (ctx.isRelationship) {
      regretScore = rng(40, 75, 1);
      doItScore   = rng(45, 75, 2);
      dontDoItScore = rng(35, 70, 3);
      futureMessage = `The risk of texting them is minimal. The risk of spending another year wondering is much higher.`;
      doItTimeline = [
        { day: 'TODAY', event: 'You reach out.', desc: 'A mix of nerves and relief in hitting send.' },
        { day: 'DAY 3', event: 'A response arrives — or silence.', desc: 'Both outcomes tell you something real.' },
        { day: 'DAY 7', event: 'The dynamic shifts.', desc: 'Whatever happens, you are no longer stuck.' },
        { day: 'DAY 14', event: 'Clarity about where things stand.', desc: 'You can now move forward — in either direction.' },
        { day: 'DAY 30', event: "You're no longer wondering.", desc: 'That question has an answer now.' },
      ];
      dontDoItTimeline = [
        { day: 'TODAY', event: "You don't send it.", desc: 'A small relief, but the feeling stays.' },
        { day: 'DAY 3', event: 'You think about it more, not less.', desc: 'The unsent message loops in your head.' },
        { day: 'DAY 7', event: 'You analyze from a distance.', desc: "You're watching for signals without sending any." },
        { day: 'DAY 14', event: 'The window may be narrowing.', desc: 'The moment keeps receding.' },
        { day: 'DAY 30', event: 'Still wondering.', desc: 'The question is now harder to answer.' },
      ];

    } else if (ctx.isWork) {
      regretScore = rng(35, 70, 1);
      doItScore   = rng(45, 80, 2);
      dontDoItScore = rng(40, 70, 3);
      futureMessage = `Quitting out of frustration is different from quitting with intention. The question isn't whether to leave — it's whether you've decided what you're moving toward.`;
      doItTimeline = [
        { day: 'TODAY', event: 'Decision made. You step away.', desc: 'A weight lifts immediately — or fear arrives.' },
        { day: 'DAY 3', event: 'The initial relief is real.', desc: 'Space opens in your schedule and mind.' },
        { day: 'DAY 7', event: "You explore what's next.", desc: 'The clarity of removal helps you plan.' },
        { day: 'DAY 14', event: 'Financial realities begin to surface.', desc: "You're already building the next thing." },
        { day: 'DAY 30', event: 'You know if this was right.', desc: 'The direction matters more than the decision.' },
      ];
      dontDoItTimeline = [
        { day: 'TODAY', event: 'You stay. You recommit.', desc: 'Ambivalence lingers unless addressed.' },
        { day: 'DAY 3', event: "You try to find what's redeemable.", desc: 'Small wins feel more meaningful now.' },
        { day: 'DAY 7', event: 'The grind resumes.', desc: 'Clarity about what needs to change grows.' },
        { day: 'DAY 14', event: 'New boundaries emerge.', desc: "You're here, but on different terms now." },
        { day: 'DAY 30', event: 'Assessment: is this where you want to be?', desc: 'The answer shapes everything that comes next.' },
      ];

    } else {
      // Generic fallback with seeded variation
      regretScore   = rng(25, 72, 1);
      doItScore     = rng(48, 82, 2);
      dontDoItScore = rng(40, 74, 3);
      futureMessage = `Most decisions are more reversible than they feel in the moment. The version of you 30 days from now will have more information than you do right now.`;
      doItTimeline = [
        { day: 'TODAY', event: 'You move forward.', desc: 'The act of deciding itself brings relief.' },
        { day: 'DAY 3', event: 'Initial adjustment period.', desc: 'Early friction often signals growth.' },
        { day: 'DAY 7', event: 'You adapt to the new reality.', desc: 'What felt risky begins to feel normal.' },
        { day: 'DAY 14', event: 'Feedback arrives from the world.', desc: "You're learning from this in real time." },
        { day: 'DAY 30', event: 'Evaluation time.', desc: 'You now have data. The guess is over.' },
      ];
      dontDoItTimeline = [
        { day: 'TODAY', event: 'You pause. Status quo holds.', desc: 'Safety feels comfortable. Possibility stays open.' },
        { day: 'DAY 3', event: "The decision recedes but doesn't disappear.", desc: "You're still thinking about it." },
        { day: 'DAY 7', event: 'Life continues without the change.', desc: 'Was the decision actually necessary?' },
        { day: 'DAY 14', event: 'The window may still be open — or closing.', desc: 'Context shapes this heavily.' },
        { day: 'DAY 30', event: 'Reflect: are you glad you waited?', desc: 'Sometimes inaction is the right action.' },
      ];
    }

    // Build trade-off data
    const tradeoffs = buildTradeoffs(ctx);

    return {
      decision: text,
      doItScore,
      dontDoItScore,
      regretScore,
      doItTimeline,
      dontDoItTimeline,
      futureMessage,
      tradeoffs,
      doItRegretProb: Math.max(5, regretScore - rng(5, 20, 10)) + '%',
      dontDoItRegretProb: Math.max(5, regretScore + rng(3, 15, 11) - 15) + '%',
    };
  }

  function buildTradeoffs(ctx) {
    const amountStr = ctx.amount > 0 ? `-${ctx.isMoney ? '₹' : '$'}${ctx.amount.toLocaleString()}` : 'High';
    
    return [
      { label: 'Money', do: ctx.amount > 0 ? amountStr : (ctx.isMoney ? 'High' : 'Low'), dont: ctx.isMoney ? '₹0' : 'Low' },
      { label: 'Time', do: ctx.isUrgent ? 'High' : 'Medium', dont: 'Low' },
      { label: 'Risk', do: ctx.isNegative ? 'Low' : 'High', dont: 'Low' },
      { label: 'Opportunity', do: 'High', dont: 'Medium' },
      { label: 'Comfort', do: 'Low', dont: 'High' }
    ];
  }

  return { generate };
})();

// ── Utilities ───────────────────────────────────────────────
function countUp(el, target, duration = 800) {
  const start = performance.now();
  const from = parseInt(el.textContent) || 0;
  function frame(now) {
    const progress = Math.min((now - start) / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(from + (target - from) * ease);
    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function animateGauge(score) {
  const bar = document.getElementById('gauge-fill');
  bar.style.width = '0%';
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      bar.style.width = score + '%';
    });
  });
}

function showError(msg) {
  const toast = document.getElementById('error-toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3500);
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

// ── History (localStorage) ──────────────────────────────────
const History = (() => {
  const KEY = 'regret-radar-history-v2';

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; }
    catch { return []; }
  }

  function save(items) {
    try { localStorage.setItem(KEY, JSON.stringify(items)); }
    catch { /* silently ignore */ }
  }

  function add(item) {
    const items = load();
    items.unshift({ ...item, id: Date.now() });
    if (items.length > 10) items.pop();
    save(items);
    return items;
  }

  function clear() {
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  }

  return { load, add, clear };
})();

// ── Loading Steps ───────────────────────────────────────────
const LOADING_STEPS = [
  { msg: 'Structuring decision logic...', pct: 20 },
  { msg: 'Calculating trade-offs...', pct: 40 },
  { msg: 'Simulating potential outcomes...', pct: 70 },
  { msg: 'Finalizing reflection...', pct: 95 },
];

// ── Main App ────────────────────────────────────────────────
const App = (() => {

  let currentResult = null;
  let currentTab = 'do';

  // DOM refs
  const screens = {
    input: document.getElementById('input-screen'),
    loading: document.getElementById('loading-screen'),
    results: document.getElementById('results-screen'),
    history: document.getElementById('history-section')
  };

  function showScreen(name) {
    Object.entries(screens).forEach(([key, el]) => {
      el.classList.toggle('active', key === name);
    });
  }

  function init() {
    bindEvents();
    renderHistory();
    showScreen('input');
  }

  function bindEvents() {
    const input = document.getElementById('decision-input');

    // Suggestion links
    document.querySelectorAll('.suggestion-link').forEach(link => {
      link.addEventListener('click', () => {
        input.value = link.dataset.text;
        input.focus();
      });
    });

    // Simulate button
    document.getElementById('simulate-btn').addEventListener('click', () => {
      const text = input.value.trim();
      if (!text) { showError('Please describe your decision first.'); input.focus(); return; }
      runSimulation(text);
    });

    // History Nav
    document.getElementById('nav-history-btn').addEventListener('click', () => {
      renderHistory();
      showScreen('history');
    });
    document.getElementById('close-history-btn').addEventListener('click', () => {
      showScreen(currentResult ? 'results' : 'input');
    });
    
    // Clear history
    document.getElementById('clear-history-btn').addEventListener('click', () => {
      History.clear();
      renderHistory();
      showScreen('input');
    });

    // New decision
    document.getElementById('new-decision-btn').addEventListener('click', () => {
      currentResult = null;
      input.value = '';
      showScreen('input');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Timeline tabs
    document.getElementById('tab-do').addEventListener('click', () => switchTab('do'));
    document.getElementById('tab-dont').addEventListener('click', () => switchTab('dont'));

    // Enter key submits
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.ctrlKey) {
        document.getElementById('simulate-btn').click();
      }
    });
  }

  async function runSimulation(text) {
    showScreen('loading');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const subEl = document.getElementById('loading-sub');
    subEl.textContent = 'Analyzing decision...';

    // Simulate loading steps
    for (let i = 0; i < LOADING_STEPS.length; i++) {
      await delay(400 + Math.random() * 200);
      subEl.textContent = LOADING_STEPS[i].msg;
    }

    let result;
    try {
      result = AnalysisEngine.generate(text);
    } catch (err) {
      showScreen('input');
      showError('Analysis failed. Please try again.');
      return;
    }

    await delay(300);

    currentResult = result;
    populateResults(result);

    // Save to history
    const winner = result.doItScore >= result.dontDoItScore ? 'DO IT' : "DON'T DO IT";
    History.add({
      decision: text,
      date: new Date().toISOString(),
      regretScore: result.regretScore,
      winner,
      result,
    });
    renderHistory();

    showScreen('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    setTimeout(() => animateGauge(result.regretScore), 100);
    setTimeout(() => countUp(document.getElementById('gauge-number'), result.regretScore, 800), 100);
  }

  function populateResults(r) {
    // Decision text
    document.getElementById('results-decision-text').textContent = `"${r.decision}"`;

    // Regret Gauge Logic
    const descEl = document.getElementById('regret-desc');
    const labelEl = document.getElementById('gauge-label');
    
    let levelStr = 'LOW';
    let descStr = 'Based on the trade-offs, this option carries a very low chance of regret.';
    let levelClass = 'low';
    
    if (r.regretScore > 20) { levelStr = 'MILD'; descStr = 'There is a mild chance of regret, but it seems manageable.'; levelClass = 'low'; }
    if (r.regretScore > 40) { levelStr = 'MODERATE'; descStr = 'This option carries a moderate chance of regret. Weigh the trade-offs carefully.'; levelClass = 'med'; }
    if (r.regretScore > 60) { levelStr = 'HIGH'; descStr = 'Based on the trade-offs you described, this option carries a relatively high chance of regret.'; levelClass = 'high'; }
    if (r.regretScore > 80) { levelStr = 'EXTREME'; descStr = 'This option carries an extreme chance of regret. Proceed with caution.'; levelClass = 'high'; }

    labelEl.textContent = levelStr;
    labelEl.className = `regret-level ${levelClass}`;
    descEl.textContent = descStr;

    // Future You
    document.getElementById('future-you-quote').textContent = `"${r.futureMessage}"`;

    // Cards
    document.getElementById('do-outcome').textContent = r.doItScore + ' / 100';
    document.getElementById('do-regret').textContent  = r.doItRegretProb;
    
    document.getElementById('dont-outcome').textContent = r.dontDoItScore + ' / 100';
    document.getElementById('dont-regret').textContent  = r.dontDoItRegretProb;

    // Timelines
    renderTimeline('do', r.doItTimeline);
    renderTimeline('dont', r.dontDoItTimeline);

    // Tradeoffs
    renderTradeoffs(r.tradeoffs);

    // Reset tab
    switchTab('do');
  }

  function renderTimeline(type, items) {
    const container = document.getElementById(`timeline-${type}`);
    container.innerHTML = '';
    
    items.forEach((item, i) => {
      const el = document.createElement('div');
      el.className = 'timeline-item';
      el.style.animationDelay = `${i * 0.1}s`;
      el.innerHTML = `
        <div class="timeline-day">${item.day}</div>
        <div class="timeline-event">${item.event}</div>
        <div class="timeline-desc">${item.desc}</div>
      `;
      container.appendChild(el);
    });
  }

  function switchTab(tab) {
    currentTab = tab;
    const doEl   = document.getElementById('timeline-do');
    const dontEl = document.getElementById('timeline-dont');
    const tabDo   = document.getElementById('tab-do');
    const tabDont = document.getElementById('tab-dont');

    if (tab === 'do') {
      doEl.style.display = 'block';
      dontEl.style.display = 'none';
      tabDo.classList.add('active');
      tabDont.classList.remove('active');
    } else {
      doEl.style.display = 'none';
      dontEl.style.display = 'block';
      tabDo.classList.remove('active');
      tabDont.classList.add('active');
    }
  }

  function renderTradeoffs(tradeoffs) {
    const grid = document.getElementById('tradeoff-grid');
    let html = `
      <thead>
        <tr>
          <th>Metric</th>
          <th>DO IT</th>
          <th>DON'T DO IT</th>
        </tr>
      </thead>
      <tbody>
    `;

    tradeoffs.forEach(t => {
      html += `
        <tr>
          <td>${t.label}</td>
          <td>${t.do}</td>
          <td>${t.dont}</td>
        </tr>
      `;
    });
    html += `</tbody>`;
    grid.innerHTML = html;
  }

  // ── History rendering ──────────────────────────────────────
  function renderHistory() {
    const items = History.load();
    const list = document.getElementById('history-list');
    list.innerHTML = '';

    if (items.length === 0) {
      list.innerHTML = '<p style="color: var(--text-secondary); font-size: 0.875rem;">No previous decisions found.</p>';
      return;
    }

    items.forEach(item => {
      const el = document.createElement('div');
      el.className = 'history-item';
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');

      let badgeClass = 'low';
      if (item.regretScore > 60) badgeClass = 'high';
      else if (item.regretScore > 40) badgeClass = 'med';

      let regretLabel = 'LOW';
      if (item.regretScore > 60) regretLabel = 'HIGH';
      else if (item.regretScore > 40) regretLabel = 'MODERATE';
      else if (item.regretScore > 20) regretLabel = 'MILD';

      el.innerHTML = `
        <div class="history-item-title">"${item.decision}"</div>
        <div class="history-item-meta">
          <span class="history-badge ${badgeClass}">${regretLabel} REGRET</span>
          <span>&middot;</span>
          <span>${formatDate(item.date)}</span>
        </div>
      `;

      el.addEventListener('click', () => restoreResult(item));
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') restoreResult(item); });
      list.appendChild(el);
    });
  }

  function restoreResult(historyItem) {
    if (!historyItem.result) return;
    currentResult = historyItem.result;
    populateResults(historyItem.result);
    showScreen('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    setTimeout(() => animateGauge(historyItem.result.regretScore), 100);
    setTimeout(() => countUp(document.getElementById('gauge-number'), historyItem.result.regretScore, 800), 100);
  }

  return { init };
})();

// ── Helpers ─────────────────────────────────────────────────
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
