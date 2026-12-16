// Данные из тестового задания NovaSkill (июнь–август 2026)
const PERIOD_DATA = {
  june: {
    label: 'Июнь',
    warm: 92,
    hot: 9,
    ratio: '10,2',
    warmDelta: 'Базовый месяц лета',
    hotDelta: 'Базовый месяц лета',
    tag: 'Старт роста',
  },
  july: {
    label: 'Июль',
    warm: 127,
    hot: 14,
    ratio: '9,1',
    warmDelta: '+38% к июню (92)',
    hotDelta: '+56% к июню (9)',
    tag: 'Ускорение потока',
  },
  august: {
    label: 'Август',
    warm: 176,
    hot: 18,
    ratio: '9,8',
    warmDelta: '+91% к июню (92)',
    hotDelta: '+100% к июню (9)',
    tag: 'Пик лета',
  },
};

const FUNNEL_DATA = {
  warm: {
    kind: 'warm',
    steps: [
      { title: 'Входящие обращения', value: 100, note: '100%' },
      { title: 'Начали диалог с менеджером', value: 64, note: '64% от входа' },
      { title: 'Оформили заказ или внесли деньги', value: 18, note: '18% от входа' },
      { title: 'Полностью оплатили за 14 дней', value: 7, note: '7% от входа' },
    ],
    kicker: 'Тёплые контакты',
    big: '7 оплат на 100',
    text: 'Большой объём (176/день в августе), но 36% не доходят до диалога. Быстрое касание и фильтрация не должны отвлекать команду от горячих заявок.',
  },
  hot: {
    kind: 'hot',
    steps: [
      { title: 'Горячие заявки', value: 100, note: '100%' },
      { title: 'Начали диалог с менеджером', value: 82, note: '82% от входа' },
      { title: 'Оформили заказ или внесли деньги', value: 61, note: '61% от входа' },
      { title: 'Полностью оплатили за 14 дней', value: 43, note: '43% от входа' },
    ],
    kicker: 'Горячие заявки',
    big: '43 оплаты на 100 (в 6,1× выше)',
    text: 'Даже с текущей задержкой ответа (медиана 8 ч 40 м) почти каждый второй горячий лид оплачивает полностью. Снижение SLA до 15 мин даст максимальный прирост выручки.',
  },
};

const HOURS_PER_MANAGER_SHIFT = 7;

const LOAD_MODES = {
  normal: {
    dailyHours: 48,
    warm: 176,
    hot: 18,
    leadsLabel: 'Обращений на 1 чел. (август)',
    note: '',
  },
  launch: {
    dailyHours: 115,
    warm: 420,
    hot: 86,
    leadsLabel: 'Обращений на 1 чел. (день запуска)',
    note: 'В день живого запуска (420 тёплых + до 86 горячих, ~115 полезных часов) даже 12 человек в смене работают с перегрузкой — поэтому 2-дневные пики выгоднее закрывать внешним буфером, а не раздувать штат.',
  },
};

let currentLoadMode = 'normal';

const formatRu = (num, decimals = 1) =>
  num.toFixed(decimals).replace('.', ',');

// 1. Переключатель периода (Июнь / Июль / Август)
function setPeriod(periodKey) {
  const data = PERIOD_DATA[periodKey];
  if (!data) return;

  document.querySelectorAll('[data-period]').forEach((btn) => {
    const active = btn.dataset.period === periodKey;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  document.querySelectorAll('[data-bar-month]').forEach((col) => {
    col.classList.toggle('is-selected', col.dataset.barMonth === periodKey);
  });

  document.querySelectorAll('[data-month-label]').forEach((el) => {
    el.textContent = data.label;
  });

  document.querySelector('[data-kpi-warm]').textContent = String(data.warm);
  document.querySelector('[data-kpi-warm-delta]').textContent = data.warmDelta;
  document.querySelector('[data-kpi-hot]').textContent = String(data.hot);
  document.querySelector('[data-kpi-hot-delta]').textContent = data.hotDelta;

  const summary = document.getElementById('period-summary');
  summary.innerHTML = `
    <span><strong>${data.label}:</strong> 1 горячая заявка на <strong>${data.ratio}</strong> тёплых контактов (${data.warm} тёплых / ${data.hot} горячих в день)</span>
    <span class="period-summary__tag">${data.tag}</span>
  `;
}

// 2. Переключатель воронки (Тёплые / Горячие)
function setFunnel(funnelKey) {
  const data = FUNNEL_DATA[funnelKey];
  if (!data) return;

  document.querySelectorAll('[data-funnel]').forEach((btn) => {
    const active = btn.dataset.funnel === funnelKey;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  const list = document.getElementById('funnel-list');
  list.innerHTML = data.steps
    .map(
      (step) => `
      <div class="funnel-step">
        <div class="funnel-step__top">
          <span>${step.title}</span>
          <span class="funnel-step__value">${step.value} из 100 (${step.note})</span>
        </div>
        <div class="funnel-bar">
          <div class="funnel-bar__fill funnel-bar__fill--${data.kind}" style="width: ${step.value}%"></div>
        </div>
      </div>
    `
    )
    .join('');

  const insight = document.getElementById('funnel-insight');
  insight.innerHTML = `
    <span class="funnel-insight__kicker">${data.kicker}</span>
    <strong class="funnel-insight__big">${data.big}</strong>
    <p class="funnel-insight__text">${data.text}</p>
  `;
}

// 3. Сценарий числа менеджеров в смене
function setLoadMode(modeKey) {
  if (!LOAD_MODES[modeKey]) return;
  currentLoadMode = modeKey;

  document.querySelectorAll('[data-load-mode]').forEach((btn) => {
    const active = btn.dataset.loadMode === modeKey;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  const slider = document.getElementById('managers-slider');
  updateScenario(slider.value);
}

function updateScenario(managersCount) {
  const mode = LOAD_MODES[currentLoadMode];
  const count = Number(managersCount);
  const hoursPerManager = mode.dailyHours / count;
  const loadPct = Math.round((hoursPerManager / HOURS_PER_MANAGER_SHIFT) * 100);
  const availableHours = count * HOURS_PER_MANAGER_SHIFT;
  const diffHours = availableHours - mode.dailyHours;

  const warmPerPerson = mode.warm / count;
  const hotPerPerson = mode.hot / count;
  const totalPerPerson = warmPerPerson + hotPerPerson;

  document.getElementById('managers-count').textContent = String(count);
  document.getElementById('managers-slider').value = String(count);
  document.getElementById('hours-per-manager').textContent = `${formatRu(hoursPerManager)} ч / день`;
  document.getElementById('load-percent').textContent = `${loadPct}% от нормы в 7,0 ч`;

  const diffEl = document.getElementById('capacity-diff');
  const noteEl = document.getElementById('capacity-note');
  if (diffHours >= 0) {
    diffEl.textContent = `+${formatRu(diffHours)} ч / день`;
  } else {
    diffEl.textContent = `${formatRu(diffHours)} ч / день`;
  }
  noteEl.textContent = `Доступно ${availableHours} ч при потребности ${mode.dailyHours} ч`;

  document.getElementById('leads-label').textContent = mode.leadsLabel;
  document.getElementById('leads-per-manager').textContent = `${formatRu(totalPerPerson)} / день`;
  document.getElementById('leads-breakdown').textContent = `~${formatRu(warmPerPerson)} тёплых + ${formatRu(hotPerPerson)} горячих`;

  const modeNoteEl = document.getElementById('scenario-mode-note');
  if (mode.note) {
    modeNoteEl.textContent = mode.note;
    modeNoteEl.hidden = false;
  } else {
    modeNoteEl.hidden = true;
  }

  const statusEl = document.getElementById('scenario-status');
  statusEl.className = 'status-pill';
  if (hoursPerManager > HOURS_PER_MANAGER_SHIFT) {
    statusEl.textContent = 'Дефицит';
    statusEl.classList.add('status-pill--deficit');
  } else if (hoursPerManager >= 5.8) {
    statusEl.textContent = 'Баланс';
    statusEl.classList.add('status-pill--balance');
  } else {
    statusEl.textContent = 'Резерв';
    statusEl.classList.add('status-pill--reserve');
  }

  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.classList.toggle('is-active', Number(btn.dataset.preset) === count);
  });
}

// 4. Модальное окно итоговой рекомендации
function setupRecommendationModal() {
  const backdrop = document.getElementById('recommendation-modal');
  const dialog = backdrop.querySelector('.modal');
  const closeBtn = document.getElementById('close-modal-btn');
  const confirmBtn = document.getElementById('modal-confirm-btn');
  let lastTrigger = null;

  const openModal = (trigger) => {
    lastTrigger = trigger || null;
    backdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    dialog.focus();
  };

  const closeModal = () => {
    backdrop.hidden = true;
    document.body.style.overflow = '';
    if (lastTrigger) lastTrigger.focus();
  };

  document.querySelectorAll('[data-open-recommendation]').forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn));
  });

  closeBtn.addEventListener('click', closeModal);
  confirmBtn.addEventListener('click', closeModal);

  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) closeModal();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !backdrop.hidden) {
      closeModal();
    }
  });
}

// Инициализация
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-period]').forEach((btn) => {
    btn.addEventListener('click', () => setPeriod(btn.dataset.period));
  });

  document.querySelectorAll('[data-bar-month]').forEach((col) => {
    col.addEventListener('click', () => setPeriod(col.dataset.barMonth));
    col.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        setPeriod(col.dataset.barMonth);
      }
    });
  });

  document.querySelectorAll('[data-funnel]').forEach((btn) => {
    btn.addEventListener('click', () => setFunnel(btn.dataset.funnel));
  });

  document.querySelectorAll('[data-load-mode]').forEach((btn) => {
    btn.addEventListener('click', () => setLoadMode(btn.dataset.loadMode));
  });

  const slider = document.getElementById('managers-slider');
  slider.addEventListener('input', (event) => updateScenario(event.target.value));

  document.querySelectorAll('[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => updateScenario(btn.dataset.preset));
  });

  setPeriod('august');
  setFunnel('warm');
  setLoadMode('normal');
  setupRecommendationModal();
});
