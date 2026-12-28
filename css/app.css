/* Основные стили сайта, отступы, карточки и анимации */

*, *::before, *::after {
    box-sizing: border-box;
    -webkit-tap-highlight-color: transparent;
}

body, h1, h2, h3, h4, p, ul, ol, figure, blockquote {
    margin: 0;
}

*:focus:not(:focus-visible) {
    outline: none;
}

button,
[role="button"],
md-primary-tab,
md-filled-button,
md-filled-tonal-button,
md-outlined-button,
md-text-button,
md-icon-button,
md-filter-chip,
md-assist-chip,
md-switch,
md-checkbox,
.day-pill,
.time-trigger-card,
.seed-dot {
    -webkit-tap-highlight-color: transparent;
    user-select: none;
    -webkit-user-select: none;
}

html {
    font-size: 15px;
    -webkit-text-size-adjust: 100%;
}

body {
    font-family: var(--md-sys-typescale-font-plain);
    background-color: var(--md-sys-color-surface);
    color: var(--md-sys-color-on-surface);
    line-height: 1.5;
    min-height: 100vh;
    padding-bottom: 40px;
    transition: background-color var(--md-sys-motion-duration-medium) var(--md-sys-motion-easing-standard),
                color var(--md-sys-motion-duration-medium) var(--md-sys-motion-easing-standard);
    -webkit-font-smoothing: antialiased;
    --md-ref-typeface-brand: 'Grach', 'Golos Text', 'Roboto', sans-serif;
    --md-ref-typeface-plain: 'Grach', 'Golos Text', 'Roboto', sans-serif;
}

.app-shell {
    max-width: 760px;
    margin: 0 auto;
    padding: 20px 20px 104px;
    font-variant-numeric: tabular-nums;
}

/* Плавное появление страниц */
@keyframes m3ViewEnter {
    from {
        opacity: 0;
        transform: translateY(10px) scale(0.99);
    }
    to {
        opacity: 1;
        transform: translateY(0) scale(1);
    }
}

@keyframes m3CardPop {
    from { opacity: 0; }
    to { opacity: 1; }
}

@keyframes m3BubbleIn {
    from {
        opacity: 0;
        transform: scale(0.95) translateY(6px);
    }
    to {
        opacity: 1;
        transform: scale(1) translateY(0);
    }
}

/* Запасные стили для кнопок и полей, пока грузятся компоненты */
md-tabs:not(:defined) {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
}
md-primary-tab:not(:defined) {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 12px 8px;
    font-size: 0.86rem;
    font-weight: 600;
    color: var(--md-sys-color-on-surface-variant);
    cursor: pointer;
}
md-primary-tab:not(:defined)[active] {
    color: var(--md-sys-color-primary);
    border-bottom: 3px solid var(--md-sys-color-primary);
}
md-filled-button:not(:defined),
md-filled-tonal-button:not(:defined),
md-outlined-button:not(:defined),
md-text-button:not(:defined) {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    height: 40px;
    padding: 0 20px;
    border-radius: 9999px;
    font-size: 0.88rem;
    font-weight: 600;
    cursor: pointer;
}
md-filled-button:not(:defined) {
    background: var(--md-sys-color-primary);
    color: var(--md-sys-color-on-primary);
}
md-filled-tonal-button:not(:defined) {
    background: var(--md-sys-color-secondary-container);
    color: var(--md-sys-color-on-secondary-container);
}
md-outlined-button:not(:defined) {
    border: 1px solid var(--md-sys-color-outline);
    color: var(--md-sys-color-primary);
}
md-text-button:not(:defined) {
    color: var(--md-sys-color-primary);
}
md-outlined-select:not(:defined),
md-outlined-text-field:not(:defined) {
    display: block;
    width: 100%;
    min-height: 44px;
    padding: 10px 14px;
    border-radius: 12px;
    border: 1px solid var(--md-sys-color-outline);
    background: var(--md-sys-color-surface-container-lowest);
    font-size: 0.9rem;
}
md-outlined-select:not(:defined) md-select-option:not([selected]) {
    display: none;
}
md-dialog:not(:defined):not([open]) {
    display: none;
}
md-chip-set:not(:defined) {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}
md-filter-chip:not(:defined),
md-assist-chip:not(:defined) {
    display: inline-flex;
    align-items: center;
    padding: 6px 14px;
    border-radius: 8px;
    border: 1px solid var(--md-sys-color-outline-variant);
    background: var(--md-sys-color-surface-container-lowest);
    font-size: 0.82rem;
    font-weight: 500;
    cursor: pointer;
}
md-filter-chip:not(:defined)::after,
md-assist-chip:not(:defined)::after {
    content: attr(label);
}

/* Шапка сверху */
.top-app-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 8px 0 12px;
    flex-wrap: wrap;
}

.brand-cluster {
    display: flex;
    align-items: center;
    gap: 12px;
}

.brand-mark {
    width: 40px;
    height: 40px;
    border-radius: var(--md-sys-shape-corner-md);
    background-color: var(--md-sys-color-primary-container);
    color: var(--md-sys-color-on-primary-container);
    display: grid;
    place-items: center;
    flex-shrink: 0;
    transition: transform 220ms var(--md-sys-motion-easing-decelerate),
                background-color var(--md-sys-motion-duration-medium) ease;
}

.brand-mark {
    /* значок логотипа */
}

.brand-title {
    font-size: 1.2rem;
    font-weight: 700;
    letter-spacing: -0.02em;
    line-height: 1.15;
}

.brand-subtitle {
    font-size: 0.78rem;
    color: var(--md-sys-color-on-surface-variant);
}

.utility-cluster {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
}

.clock-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 36px;
    padding: 0 12px;
    border-radius: var(--md-sys-shape-corner-full);
    background-color: var(--md-sys-color-surface-container-high);
    color: var(--md-sys-color-on-surface);
    font-size: 0.82rem;
    transition: background-color var(--md-sys-motion-duration-short) ease;
}

.clock-pill-time {
    font-family: var(--md-sys-typescale-font-mono);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    font-feature-settings: "zero" 0;
    color: var(--md-sys-color-on-surface);
}

.tz-select {
    border: none;
    background: transparent;
    color: var(--md-sys-color-on-surface-variant);
    font-family: inherit;
    font-size: 0.78rem;
    font-weight: 500;
    outline: none;
    cursor: pointer;
    max-width: 128px;
}

.tz-select option {
    background-color: var(--md-sys-color-surface-container);
    color: var(--md-sys-color-on-surface);
}

.seed-dots {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 36px;
    padding: 0 10px;
    border-radius: var(--md-sys-shape-corner-full);
    background-color: var(--md-sys-color-surface-container-low);
    border: 1px solid var(--md-sys-color-outline-variant);
}

.seed-dot {
    width: 18px;
    height: 18px;
    border-radius: 50%;
    border: 2px solid transparent;
    cursor: pointer;
    transition: transform 220ms var(--md-sys-motion-easing-decelerate),
                border-color 180ms ease;
}

.seed-dot[data-seed="indigo"] { background-color: #3B5BA9; }
.seed-dot[data-seed="sage"] { background-color: #1B6B51; }
.seed-dot[data-seed="espresso"] { background-color: #855318; }
.seed-dot[data-seed="berry"] { background-color: #7B4A7E; }

.seed-dot:hover {
    transform: scale(1.12);
}

.seed-dot:active {
    transform: scale(0.92);
}

.seed-dot.active {
    transform: scale(1.18);
    border-color: var(--md-sys-color-on-surface);
}

/* Вкладки */
.main-tabs-wrap {
    margin-bottom: 18px;
    background-color: var(--md-sys-color-surface-container-low);
    border-radius: var(--md-sys-shape-corner-lg);
    overflow: hidden;
    border: 1px solid var(--md-sys-color-outline-variant);
}

/* Заголовки страниц */
.page-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 16px;
    flex-wrap: wrap;
}

.page-subtitle {
    color: var(--md-sys-color-on-surface-variant);
    margin-top: 2px;
}

/* Карточки */
.m3-card {
    position: relative;
    background-color: var(--md-sys-color-surface-container-lowest);
    border-radius: 10px;
    padding: 20px 22px;
    margin-bottom: 16px;
    border: 1px solid var(--md-sys-color-outline-variant);
    transition: background-color var(--md-sys-motion-duration-medium) var(--md-sys-motion-easing-standard),
                border-color var(--md-sys-motion-duration-medium) ease;
}

.m3-card-tonal {
    background-color: var(--md-sys-color-surface-container);
    border-color: transparent;
}

.m3-card-elevated {
    background-color: var(--md-sys-color-surface-container-lowest);
    border: 1px solid var(--md-sys-color-outline-variant);
}

.card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 14px;
    flex-wrap: wrap;
}

.card-title {
    font-size: 1.02rem;
    font-weight: 600;
    color: var(--md-sys-color-on-surface);
    display: flex;
    align-items: center;
    gap: 8px;
}

.m3-badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 12px;
    border-radius: var(--md-sys-shape-corner-full);
    font-size: 0.75rem;
    font-weight: 600;
    background-color: var(--md-sys-color-secondary-container);
    color: var(--md-sys-color-on-secondary-container);
    white-space: nowrap;
    transition: background-color var(--md-sys-motion-duration-short) ease,
                color var(--md-sys-motion-duration-short) ease;
}

.m3-badge-primary {
    background-color: var(--md-sys-color-primary-container);
    color: var(--md-sys-color-on-primary-container);
}

.m3-badge-tertiary {
    background-color: var(--md-sys-color-tertiary-container);
    color: var(--md-sys-color-on-tertiary-container);
}

.m3-badge-warning {
    background-color: var(--md-sys-color-warning-container);
    color: var(--md-sys-color-on-warning-container);
}

.m3-badge-error {
    background-color: var(--md-sys-color-error-container);
    color: var(--md-sys-color-on-error-container);
}

/* Сетки для полей ввода */
.field-grid-2 {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
}

.field-group {
    margin-bottom: 14px;
}

.field-label {
    display: block;
    font-size: 0.82rem;
    font-weight: 600;
    color: var(--md-sys-color-on-surface-variant);
    margin-bottom: 6px;
}

.full-width {
    width: 100%;
}

/* Кнопки выбора времени */
.time-trigger-card {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 16px;
    border-radius: var(--md-sys-shape-corner-lg);
    background-color: var(--md-sys-color-surface-container-lowest);
    border: 1px solid var(--md-sys-color-outline-variant);
    cursor: pointer;
    text-align: left;
    width: 100%;
    overflow: hidden;
    color: inherit;
    font-family: inherit;
    transition: transform 160ms var(--md-sys-motion-easing-standard),
                border-color 180ms ease;
}

.time-trigger-card:hover {
    border-color: var(--md-sys-color-primary);
}

.time-trigger-card:active {
    transform: scale(0.985);
}

.time-trigger-label {
    display: block;
    font-size: 0.75rem;
    font-weight: 500;
    color: var(--md-sys-color-on-surface-variant);
}

.time-trigger-value {
    display: block;
    font-family: var(--md-sys-typescale-font-mono);
    font-size: 1.3rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    font-feature-settings: "zero" 0;
    color: var(--md-sys-color-on-surface);
    margin-top: 2px;
}

.time-trigger-icon {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background-color: transparent;
    color: var(--md-sys-color-on-surface-variant);
    display: grid;
    place-items: center;
    flex-shrink: 0;
}

/* Ползунок бодрости */
.slider-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: nowrap;
    gap: 8px;
    margin-bottom: 6px;
}

.slider-readout {
    font-size: 0.84rem;
    font-weight: 600;
    white-space: nowrap;
    flex-shrink: 0;
    color: var(--md-sys-color-on-surface);
}

.slider-ticks {
    display: flex;
    justify-content: space-between;
    font-size: 0.74rem;
    color: var(--md-sys-color-on-surface-variant);
    margin-top: 2px;
}

/* Полоска с днями недели */
.days-strip {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 4px;
    padding: 4px;
    border-radius: 14px;
    background-color: var(--md-sys-color-surface-container);
    border: 1px solid var(--md-sys-color-outline-variant);
    margin-bottom: 16px;
}

.day-pill {
    position: relative;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    padding: 8px 2px;
    border-radius: 10px;
    border: none;
    background-color: transparent;
    color: var(--md-sys-color-on-surface-variant);
    font-family: inherit;
    font-size: 0.8rem;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 180ms var(--md-sys-motion-easing-standard),
                color 180ms ease;
}

.day-pill-num {
    font-size: 0.72rem;
    opacity: 0.75;
    font-variant-numeric: tabular-nums;
}

.day-pill:active {
    transform: scale(0.95);
}

.day-pill.has-blocks::after {
    content: '';
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background-color: var(--md-sys-color-primary);
    transition: transform 200ms ease;
}

.day-pill.active {
    background-color: var(--md-sys-color-primary);
    color: var(--md-sys-color-on-primary);
    border-color: var(--md-sys-color-primary);
}

.day-pill.active.has-blocks::after {
    background-color: var(--md-sys-color-on-primary);
}

/* Плашка с запасом сил */
.resource-banner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    padding: 18px 22px;
    border-radius: 10px;
    margin-bottom: 16px;
    background-color: var(--md-sys-color-surface-container);
    border: 1px solid var(--md-sys-color-outline-variant);
    color: var(--md-sys-color-on-surface);
}

.resource-banner.peak .resource-gauge-val {
    color: var(--md-sys-color-tertiary);
}

.resource-banner.base .resource-gauge-val {
    color: var(--md-sys-color-primary);
}

.resource-banner.gentle .resource-gauge-val {
    color: var(--md-sys-color-warning);
}

.resource-mode-title {
    font-size: 1rem;
    font-weight: 700;
    margin-bottom: 3px;
}

.resource-mode-desc {
    font-size: 0.84rem;
    opacity: 0.9;
}

.resource-gauge {
    text-align: right;
    flex-shrink: 0;
}

.resource-gauge-val {
    font-family: var(--md-sys-typescale-font-mono);
    font-size: 1.8rem;
    font-weight: 700;
    line-height: 1;
}

.resource-gauge-lbl {
    font-size: 0.74rem;
    font-weight: 600;
    opacity: 0.85;
    margin-top: 3px;
}

/* Полоска со статистикой (учёба, отдых, всего) */
.stats-grid-3 {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    border: 1px solid var(--md-sys-color-outline-variant);
    border-radius: 8px;
    background-color: var(--md-sys-color-surface-container-low);
    margin-bottom: 14px;
    overflow: hidden;
}

.stat-tile {
    padding: 12px 16px;
    border-right: 1px solid var(--md-sys-color-outline-variant);
}

.stat-tile:last-child {
    border-right: none;
}

.stat-tile-label {
    font-size: 0.75rem;
    color: var(--md-sys-color-on-surface-variant);
    font-weight: 500;
}

.stat-tile-value {
    font-family: var(--md-sys-typescale-font-mono);
    font-size: 1.15rem;
    font-weight: 700;
    color: var(--md-sys-color-on-surface);
    margin-top: 4px;
}

/* Список дел в расписании */
.agenda-list {
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.agenda-item {
    display: flex;
    align-items: stretch;
    gap: 12px;
    padding: 13px 14px;
    background-color: var(--md-sys-color-surface-container-low);
    border-radius: 6px;
    transition: opacity 180ms ease, background-color 180ms ease;
}

.agenda-item:first-child {
    border-top-left-radius: 14px;
    border-top-right-radius: 14px;
}

.agenda-item:last-child {
    border-bottom-left-radius: 14px;
    border-bottom-right-radius: 14px;
}

.agenda-item.is-active {
    background-color: var(--md-sys-color-surface-container);
}

.agenda-item {

}

.agenda-item.completed {
    opacity: 0.55;
}

.agenda-item.completed .agenda-item-title {
    text-decoration: line-through;
}

.agenda-time {
    font-family: var(--md-sys-typescale-font-mono);
    width: 54px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: flex-end;
    line-height: 1.25;
    font-variant-numeric: tabular-nums;
    font-feature-settings: "zero" 0;
}

.agenda-time-start {
    font-size: 0.86rem;
    font-weight: 700;
    color: var(--md-sys-color-on-surface);
}

.agenda-time-end {
    font-size: 0.74rem;
    font-weight: 400;
    color: var(--md-sys-color-on-surface-variant);
}

.agenda-rail {
    position: relative;
    width: 14px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
}

.agenda-rail::before {
    content: '';
    position: absolute;
    top: -12px;
    bottom: -12px;
    left: 50%;
    width: 1px;
    background-color: var(--md-sys-color-outline-variant);
    transform: translateX(-50%);
}

.agenda-item:first-child .agenda-rail::before {
    top: 50%;
}

.agenda-item:last-child .agenda-rail::before {
    bottom: 50%;
}

.agenda-dot {
    position: relative;
    z-index: 1;
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background-color: var(--md-sys-color-surface-container-low);
    border: 2px solid var(--md-sys-color-outline);
}

.agenda-item.is-active .agenda-dot {
    width: 11px;
    height: 11px;
    background-color: var(--md-sys-color-primary);
    border-color: var(--md-sys-color-primary);
}

.agenda-item.completed .agenda-dot {
    background-color: var(--md-sys-color-outline-variant);
    border-color: var(--md-sys-color-outline-variant);
}

.agenda-body {
    flex: 1;
    min-width: 0;
}

.agenda-item-title {
    font-size: 0.93rem;
    font-weight: 600;
    line-height: 1.32;
    color: var(--md-sys-color-on-surface);
    word-break: normal;
    overflow-wrap: break-word;
    hyphens: none;
}

.agenda-meta {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 4px;
    font-size: 0.76rem;
    color: var(--md-sys-color-on-surface-variant);
}

.agenda-actions {
    display: flex;
    align-items: center;
    gap: 0;
    flex-shrink: 0;
}

.agenda-actions md-icon-button {
    --md-icon-button-state-layer-size: 34px;
    width: 34px;
    height: 34px;
}

.agenda-actions md-checkbox {
    margin: 0 4px;
}

/* Блоки настройки расписания */
.wizard-block {
    padding: 16px 0;
    border-bottom: 1px solid var(--md-sys-color-outline-variant);
}

.wizard-block:first-of-type {
    padding-top: 4px;
}

.wizard-block:last-of-type {
    border-bottom: none;
    margin-bottom: 12px;
}

.wizard-block-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 10px;
    flex-wrap: wrap;
}

.wizard-block-title {
    font-size: 0.94rem;
    font-weight: 600;
}

.switch-row {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 0.82rem;
    color: var(--md-sys-color-on-surface-variant);
}

.club-row {
    padding: 12px;
    border-radius: var(--md-sys-shape-corner-md);
    background-color: var(--md-sys-color-surface-container-low);
    border: 1px solid var(--md-sys-color-outline-variant);
    margin-bottom: 10px;
    animation: m3CardPop 220ms var(--md-sys-motion-easing-decelerate) both;
}

.club-row-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
    font-size: 0.84rem;
    font-weight: 600;
}

/* Карточки советов и калькулятор */
.advisor-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.advisor-item {
    padding: 14px 16px;
    border-radius: 12px;
    background-color: var(--md-sys-color-surface-container-lowest);
    border: 1px solid var(--md-sys-color-outline-variant);
}

.advisor-item.warn .advisor-item-title::before {
    background-color: var(--md-sys-color-warning);
}

.advisor-item.good .advisor-item-title::before {
    background-color: var(--md-sys-color-tertiary);
}

.advisor-item-title::before {
    content: '';
    display: inline-block;
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background-color: var(--md-sys-color-primary);
    margin-right: 8px;
    vertical-align: middle;
}

.advisor-item-title {
    font-size: 0.9rem;
    font-weight: 700;
    margin-bottom: 3px;
}

.advisor-item-body {
    font-size: 0.85rem;
    color: var(--md-sys-color-on-surface-variant);
    line-height: 1.45;
}

.qa-feed {
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-height: 240px;
    overflow-y: auto;
    margin: 12px 0;
}

.qa-bubble {
    padding: 10px 14px;
    border-radius: var(--md-sys-shape-corner-lg);
    font-size: 0.86rem;
    line-height: 1.45;
    max-width: 90%;
    animation: m3BubbleIn 200ms var(--md-sys-motion-easing-decelerate) both;
}

.qa-bubble.user {
    align-self: flex-end;
    background-color: var(--md-sys-color-primary-container);
    color: var(--md-sys-color-on-primary-container);
}

.qa-bubble.bot {
    align-self: flex-start;
    background-color: var(--md-sys-color-surface-container-high);
    color: var(--md-sys-color-on-surface);
}

/* Контейнер под график */
.chart-box {
    position: relative;
    width: 100%;
    height: 240px;
}

/* Циферблат выбора времени */
.clock-readout {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    margin-bottom: 14px;
}

.clock-part-btn {
    min-width: 72px;
    height: 58px;
    border: none;
    border-radius: var(--md-sys-shape-corner-md);
    background-color: var(--md-sys-color-surface-container-lowest);
    color: var(--md-sys-color-on-surface);
    font-family: var(--md-sys-typescale-font-mono);
    font-size: 2rem;
    font-weight: 700;
    cursor: pointer;
    transition: background-color 180ms ease, color 180ms ease, transform 140ms ease;
}

.clock-part-btn:active {
    transform: scale(0.95);
}

.clock-part-btn.active {
    background-color: var(--md-sys-color-primary-container);
    color: var(--md-sys-color-on-primary-container);
}

.clock-sep {
    font-family: var(--md-sys-typescale-font-mono);
    font-size: 1.8rem;
    font-weight: 700;
}

.clock-dial-box {
    display: flex;
    justify-content: center;
    margin-bottom: 12px;
}

.clock-dial-svg {
    width: 230px;
    height: 230px;
    touch-action: none;
    user-select: none;
    cursor: pointer;
}

#clock-hand-group {
    transform-origin: 115px 115px;
    transform-box: view-box;
}

.clock-dial-svg:not(.dragging) #clock-hand-group {
    transition: transform 260ms cubic-bezier(0.2, 0, 0, 1);
}

.clock-dial-svg:not(.dragging) #clock-hand-line,
.clock-dial-svg:not(.dragging) #clock-hand-circle {
    transition: y2 260ms cubic-bezier(0.2, 0, 0, 1), cy 260ms cubic-bezier(0.2, 0, 0, 1);
}

.clock-presets {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 6px;
}

/* Уведомление снизу */
.m3-snackbar {
    position: fixed;
    left: 50%;
    bottom: 24px;
    transform: translateX(-50%) translateY(20px) scale(0.96);
    z-index: 120;
    background-color: var(--md-sys-color-on-surface);
    color: var(--md-sys-color-surface);
    padding: 12px 20px;
    border-radius: var(--md-sys-shape-corner-md);
    font-size: 0.86rem;
    font-weight: 500;
    box-shadow: var(--md-sys-elevation-2);
    opacity: 0;
    pointer-events: none;
    transition: opacity 220ms ease, transform 240ms var(--md-sys-motion-easing-decelerate);
    max-width: calc(100vw - 32px);
}

.m3-snackbar.visible {
    opacity: 1;
    transform: translateX(-50%) translateY(0) scale(1);
}

/* Переключение экранов */
.tab-view {
    display: none;
}

.tab-view.active {
    display: block;
    animation: m3ViewEnter 320ms cubic-bezier(0.2, 0, 0, 1) both;
}

.stat-tile-label {
    display: inline-flex;
    align-items: center;
    gap: 5px;
}

.stat-ico {
    width: 15px;
    height: 15px;
    flex-shrink: 0;
    color: var(--md-sys-color-on-surface-variant);
}

.habit-summary-card {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
}

.habit-summary-text {
    font-size: 0.92rem;
    font-weight: 600;
    line-height: 1.35;
}

.habit-summary-actions {
    display: flex;
    justify-content: flex-start;
}

@media (max-width: 560px) {
    .field-grid-2 {
        grid-template-columns: 1fr;
    }

    .stat-tile {
        padding: 10px 8px;
    }

    .stat-tile-label {
        font-size: 0.68rem;
        gap: 3px;
    }

    .stat-ico {
        width: 13px;
        height: 13px;
    }

    .stat-tile-value {
        font-size: 0.95rem;
    }

    .agenda-time {
        width: 48px;
    }

    .agenda-item {
        gap: 10px;
    }
}


.app-footer {
    margin-top: 28px;
    padding-top: 16px;
    border-top: 1px solid var(--md-sys-color-outline-variant);
    font-size: 0.78rem;
    color: var(--md-sys-color-on-surface-variant);
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
}


/* Адаптив для узких экранов */
md-tabs {
    --md-primary-tab-label-text-font: var(--md-sys-typescale-font-plain);
    --md-primary-tab-label-text-size: 0.82rem;
}

md-primary-tab {
    min-width: 0;
}

@media (max-width: 520px) {
    .app-shell {
        padding: 14px 12px 100px;
    }
    md-tabs {
        --md-primary-tab-label-text-size: 0.7rem;
        --md-primary-tab-icon-size: 18px;
    }
    md-primary-tab:not(:defined) {
        font-size: 0.72rem;
        padding: 10px 4px;
        gap: 4px;
    }
}


/* Выравнивание всплывающих окон по центру */
md-dialog {
    margin: auto !important;
    inset: 0 !important;
    max-width: calc(100vw - 28px);
    max-height: calc(100dvh - 28px);
}

md-dialog [slot="headline"] {
    padding: 20px 24px 8px;
    line-height: 1.3;
}

md-dialog [slot="content"] {
    padding: 8px 24px 12px;
}

md-dialog [slot="actions"] {
    padding: 10px 24px 20px;
    gap: 8px;
    flex-wrap: wrap;
}

md-filled-button,
md-filled-tonal-button {
    font-weight: 700;
    font-synthesis: weight;
    --md-filled-button-label-text-weight: 700;
    --md-filled-tonal-button-label-text-weight: 700;
    --md-filled-button-leading-space: 24px;
    --md-filled-button-trailing-space: 24px;
    --md-filled-tonal-button-leading-space: 22px;
    --md-filled-tonal-button-trailing-space: 22px;
}

md-outlined-button,
md-text-button {
    font-weight: 500;
    --md-outlined-button-leading-space: 22px;
    --md-outlined-button-trailing-space: 22px;
    --md-text-button-leading-space: 16px;
    --md-text-button-trailing-space: 16px;
}

.day-pill.active {
    font-weight: 700;
    font-synthesis: weight;
}


/* Окно настроек */
.settings-dialog-content {
    display: flex;
    flex-direction: column;
    gap: 16px;
    min-width: 280px;
}

.settings-section {
    padding-bottom: 14px;
    border-bottom: 1px solid var(--md-sys-color-outline-variant);
}

.settings-section-title {
    font-size: 0.82rem;
    font-weight: 600;
    color: var(--md-sys-color-on-surface-variant);
    margin-bottom: 10px;
}

.settings-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 6px 0;
    font-size: 0.9rem;
}

body.compact-agenda .agenda-item {
    padding: 8px 12px;
}

html[data-font="system"] body {
    --md-sys-typescale-font-plain: 'Golos Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    --md-sys-typescale-font-mono: 'Golos Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    --md-ref-typeface-brand: 'Golos Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    --md-ref-typeface-plain: 'Golos Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}


/* Нижняя плавающая панель навигации */
.floating-bottom-nav {
    position: fixed;
    bottom: 16px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 90;
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px;
    width: calc(100% - 24px);
    max-width: 440px;
    overflow: hidden;
    border-radius: 32px;
    background-color: var(--md-sys-color-surface-container-high);
    border: 1px solid var(--md-sys-color-outline-variant);
    box-shadow: var(--md-sys-elevation-2);
}

.bottom-nav-item {
    position: relative;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    flex: 1 1 0;
    min-width: 0;
    height: 52px;
    padding: 0 10px;
    border: none;
    border-radius: 20px;
    background-color: var(--md-sys-color-surface-container-highest);
    color: var(--md-sys-color-on-surface-variant);
    font-family: inherit;
    font-size: 0.9rem;
    font-weight: 700;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    user-select: none;
    transition: flex-grow 420ms cubic-bezier(0.16, 1, 0.3, 1),
                padding 420ms cubic-bezier(0.16, 1, 0.3, 1),
                border-radius 420ms cubic-bezier(0.16, 1, 0.3, 1),
                background-color 320ms cubic-bezier(0.16, 1, 0.3, 1),
                color 320ms cubic-bezier(0.16, 1, 0.3, 1);
}

.bottom-nav-icon {
    width: 22px;
    height: 22px;
    flex-shrink: 0;
}

.bottom-nav-label {
    max-width: 0;
    opacity: 0;
    margin-left: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    transition: max-width 420ms cubic-bezier(0.16, 1, 0.3, 1),
                margin-left 420ms cubic-bezier(0.16, 1, 0.3, 1),
                opacity 280ms cubic-bezier(0.16, 1, 0.3, 1);
}

.bottom-nav-item.active {
    flex: 2.5 1 0;
    padding: 0 16px;
    border-radius: 9999px;
    background-color: var(--md-sys-color-primary);
    color: var(--md-sys-color-on-primary);
    font-synthesis: weight;
}

[data-mode="dark"] .bottom-nav-item.active {
    background-color: #F4F4F6;
    color: #1A1B21;
}

.bottom-nav-item.active .bottom-nav-label {
    max-width: 130px;
    margin-left: 8px;
    opacity: 1;
}

@media (max-width: 420px) {
    .floating-bottom-nav {
        width: calc(100% - 20px);
        gap: 5px;
        padding: 6px;
    }
    .bottom-nav-item {
        height: 48px;
        padding: 0 8px;
        font-size: 0.84rem;
    }
    .bottom-nav-item.active {
        flex: 2.6 1 0;
        padding: 0 12px;
    }
    .bottom-nav-item.active .bottom-nav-label {
        margin-left: 6px;
    }
}

/* Галочки выбора дней недели */
.wiz-apply-quick {
    display: flex;
    align-items: center;
    gap: 6px;
}

.wiz-quick-link {
    background: var(--md-sys-color-surface-container-high);
    color: var(--md-sys-color-on-surface-variant);
    border: 1px solid var(--md-sys-color-outline-variant);
    border-radius: var(--md-sys-shape-corner-full);
    padding: 4px 12px;
    font-family: inherit;
    font-size: 0.78rem;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 150ms ease, color 150ms ease, border-color 150ms ease;
}

.wiz-quick-link:hover {
    background: var(--md-sys-color-secondary-container);
    color: var(--md-sys-color-on-secondary-container);
    border-color: transparent;
}

.wiz-apply-days {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(76px, 1fr));
    gap: 8px;
}

.wiz-day-check {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 4px 8px 4px 2px;
    border-radius: var(--md-sys-shape-corner-medium);
    background: var(--md-sys-color-surface-container-low);
    border: 1px solid var(--md-sys-color-outline-variant);
    font-size: 0.88rem;
    font-weight: 500;
    color: var(--md-sys-color-on-surface);
    cursor: pointer;
    user-select: none;
}

.wiz-day-check md-checkbox {
    --md-checkbox-container-size: 18px;
    --md-checkbox-icon-size: 18px;
}

/* Стили для пропущенных дел и подсказок в настройках */
.agenda-item.skipped {
    opacity: 0.65;
}

.agenda-item.skipped .agenda-item-title {
    text-decoration: line-through;
    text-decoration-style: dashed;
}

.agenda-skip-badge {
    display: inline-block;
    margin-left: 6px;
    padding: 1px 7px;
    border-radius: var(--md-sys-shape-corner-full);
    background: var(--md-sys-color-error-container);
    color: var(--md-sys-color-on-error-container);
    font-size: 0.7rem;
    font-weight: 600;
}

.agenda-skip-btn {
    color: var(--md-sys-color-on-surface-variant);
}

.agenda-skip-btn.is-active {
    color: var(--md-sys-color-on-error-container);
    background: var(--md-sys-color-error-container);
    border-radius: var(--md-sys-shape-corner-full);
}

.settings-note {
    font-size: 0.76rem;
    line-height: 1.4;
    color: var(--md-sys-color-on-surface-variant);
    margin-top: 6px;
}

/* Мини-обучение при первом запуске */
#onboarding-tour-dialog {
    --md-dialog-container-max-width: 440px;
    max-width: 440px;
    width: min(440px, calc(100vw - 32px));
}

.tour-head {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
}

.tour-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 14px;
    padding-top: 6px;
}

.tour-viewport {
    width: 100%;
    overflow: hidden;
}

.tour-slide {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    will-change: transform, opacity;
    transition: transform 260ms cubic-bezier(0.05, 0.7, 0.1, 1), opacity 220ms ease;
}

.tour-slide.is-leaving-left {
    transform: translateX(-44px);
    opacity: 0;
    transition: transform 170ms cubic-bezier(0.4, 0, 1, 1), opacity 150ms ease;
}

.tour-slide.is-entering-right {
    transform: translateX(48px);
    opacity: 0;
    transition: none;
}

.tour-icon-wrap {
    width: 58px;
    height: 58px;
    border-radius: 18px;
    background: var(--md-sys-color-primary-container);
    color: var(--md-sys-color-on-primary-container);
    display: grid;
    place-items: center;
}

.tour-text {
    margin: 0;
    font-size: 0.94rem;
    line-height: 1.5;
    color: var(--md-sys-color-on-surface-variant);
}

.tour-dots {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 2px;
}

.tour-dot {
    width: 8px;
    height: 8px;
    border-radius: 9999px;
    background: var(--md-sys-color-outline-variant);
    transition: width 320ms cubic-bezier(0.2, 0, 0, 1), background-color 280ms ease;
}

.tour-dot.active {
    width: 24px;
    background: var(--md-sys-color-primary);
}

/* Пустое состояние расписания */
.schedule-empty-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 36px 20px;
    gap: 14px;
}

.schedule-empty-icon {
    width: 56px;
    height: 56px;
    border-radius: 18px;
    background: var(--md-sys-color-primary-container);
    color: var(--md-sys-color-on-primary-container);
    display: grid;
    place-items: center;
}

.schedule-empty-title {
    font-size: 1rem;
    font-weight: 600;
    color: var(--md-sys-color-on-surface);
}

.schedule-empty-btn {
    margin-top: 4px;
    --md-filled-button-container-height: 48px;
}

/* Ползунок в стиле Material You (M3 Expressive) */
md-slider {
    --md-slider-active-track-height: 12px;
    --md-slider-inactive-track-height: 12px;
    --md-slider-active-track-shape: 9999px;
    --md-slider-inactive-track-shape: 9999px;
    --md-slider-handle-width: 6px;
    --md-slider-handle-height: 28px;
    --md-slider-handle-shape: 9999px;
    --md-slider-handle-color: var(--md-sys-color-primary);
    --md-slider-focus-handle-color: var(--md-sys-color-primary);
    --md-slider-hover-handle-color: var(--md-sys-color-primary);
    --md-slider-pressed-handle-color: var(--md-sys-color-primary);
    --md-slider-active-track-color: var(--md-sys-color-primary);
    --md-slider-inactive-track-color: var(--md-sys-color-surface-container-highest);
    --md-slider-with-tick-marks-active-container-color: var(--md-sys-color-on-primary);
    --md-slider-with-tick-marks-inactive-container-color: var(--md-sys-color-on-surface-variant);
}


/* Полосы прогресса за всё время в аналитике */
.an-progress-list {
    display: flex;
    flex-direction: column;
    gap: 14px;
}

.an-progress-row {
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.an-progress-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 8px;
    font-size: 0.9rem;
}

.an-progress-label {
    font-weight: 600;
    color: var(--md-sys-color-on-surface);
}

.an-progress-delta {
    font-size: 0.82rem;
    font-weight: 600;
    color: var(--md-sys-color-on-surface-variant);
}

.an-progress-delta.is-up {
    color: var(--md-sys-color-tertiary);
}

.an-progress-delta.is-down {
    color: var(--md-sys-color-error);
}

.an-progress-track {
    width: 100%;
    height: 10px;
    border-radius: 9999px;
    background: var(--md-sys-color-surface-container-highest);
    overflow: hidden;
}

.an-progress-fill {
    height: 100%;
    border-radius: 9999px;
    background: var(--md-sys-color-primary);
    transition: width 420ms cubic-bezier(0.2, 0, 0, 1);
}

.an-progress-fill.is-sleep {
    background: var(--md-sys-color-tertiary);
}

.an-progress-fill.is-mood {
    background: var(--md-sys-color-secondary);
}

.an-day1-hint {
    text-align: center;
    padding: 18px 12px;
    display: none;
    flex-direction: column;
    align-items: center;
    gap: 10px;
}



/* Фокус с клавиатуры и уважение к настройке уменьшенного движения */
.bottom-nav-item:focus-visible,
.day-pill:focus-visible,
.time-trigger-card:focus-visible,
.mood-pill-btn:focus-visible {
    outline: 2px solid var(--md-sys-color-primary);
    outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
        scroll-behavior: auto !important;
    }
}
