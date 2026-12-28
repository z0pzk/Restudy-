/* Шаг 5: связываем интерфейс, кнопки, формы и все вкладки вместе */

(function (global) {
    'use strict';

    document.addEventListener('DOMContentLoaded', function () {
        var Storage = global.RestudyStorage;
        var Scheduler = global.RestudyScheduler;
        var Advisor = global.RestudyAdvisor;
        var ClockPicker = global.RestudyClockPicker;

        var state = Storage.loadState();
        var activeTab = 'schedule';
        var activeDay = getClockInTimezone(state.prefs && state.prefs.timezone).weekdayCode;
        var wizardOpen = false;
        var trendChart = null;
        var moodChart = null;
        var pendingConfirmAction = null;
        var snackbarTimer = null;

        var clockPicker = ClockPicker.init();

        function $(id) {
            return document.getElementById(id);
        }

        function showSnackbar(text) {
            var el = $('m3-snackbar');
            if (!el) return;
            el.textContent = text;
            el.classList.add('visible');
            if (snackbarTimer) clearTimeout(snackbarTimer);
            snackbarTimer = setTimeout(function () {
                el.classList.remove('visible');
            }, 3200);
        }

        function openDialog(el) {
            if (!el) return;
            if (typeof el.show === 'function') el.show();
            else el.setAttribute('open', '');
        }

        function closeDialog(el) {
            if (!el) return;
            if (typeof el.close === 'function') el.close();
            else el.removeAttribute('open');
        }

        function openConfirmDialog(title, message, onConfirm) {
            $('confirm-dialog-title').textContent = title;
            $('confirm-dialog-body').textContent = message;
            pendingConfirmAction = onConfirm;
            openDialog($('confirm-md-dialog'));
        }

        function saveStateWithCheck() {
            var ok = Storage.saveState(state);
            if (!ok) {
                showSnackbar('Не удалось сохранить данные: память браузера переполнена или заблокирована');
            }
            return ok;
        }

        function getClockInTimezone(tz) {
            var zone = tz || (state.prefs && state.prefs.timezone) || 'Europe/Moscow';
            var now = new Date();
            try {
                var timeStr = now.toLocaleTimeString('ru-RU', {
                    timeZone: zone,
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: false
                });
                if (timeStr.slice(0, 2) === '24') timeStr = '00' + timeStr.slice(2);

                var dateParts = new Intl.DateTimeFormat('en-CA', {
                    timeZone: zone,
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit'
                }).formatToParts(now);
                var y = '', m = '', d = '';
                dateParts.forEach(function (p) {
                    if (p.type === 'year') y = p.value;
                    else if (p.type === 'month') m = p.value;
                    else if (p.type === 'day') d = p.value;
                });
                var isoDate = (y && m && d) ? (y + '-' + m + '-' + d) : Scheduler.getTodayIso();

                var wdShort = new Intl.DateTimeFormat('en-US', {
                    timeZone: zone,
                    weekday: 'short'
                }).format(now).toLowerCase().slice(0, 3);
                var wdMap = { mon: 'mon', tue: 'tue', wed: 'wed', thu: 'thu', fri: 'fri', sat: 'sat', sun: 'sun' };
                var weekdayCode = wdMap[wdShort] || Scheduler.getTodayWeekdayCode();

                return { time: timeStr, isoDate: isoDate, weekdayCode: weekdayCode };
            } catch (err) {
                return {
                    time: String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0'),
                    isoDate: Scheduler.getTodayIso(),
                    weekdayCode: Scheduler.getTodayWeekdayCode()
                };
            }
        }

        function getTodayCheckin() {
            var today = getClockInTimezone().isoDate;
            for (var i = state.checkins.length - 1; i >= 0; i--) {
                if (state.checkins[i].date === today) return state.checkins[i];
            }
            return null;
        }

        function getLatestCheckin() {
            if (!state.checkins.length) return null;
            var sorted = state.checkins.slice().sort(function (a, b) {
                return a.date.localeCompare(b.date);
            });
            return sorted[sorted.length - 1];
        }

        // Сначала настраиваем тему, палитру и переключатели в настройках
        function applyPrefs() {
            var root = document.documentElement;
            root.setAttribute('data-seed', state.prefs.seed || 'indigo');
            root.setAttribute('data-mode', state.prefs.mode || 'light');
            root.setAttribute('data-font', state.prefs.fontFamily || 'system');
            

            document.querySelectorAll('#settings-mode-chips md-filter-chip').forEach(function (c) {
                c.selected = (c.dataset.mode === (state.prefs.mode || 'light'));
            });
            document.querySelectorAll('#settings-seed-chips md-filter-chip').forEach(function (c) {
                c.selected = (c.dataset.seed === (state.prefs.seed || 'indigo'));
            });

            var fontSw = $('settings-font-switch');
            if (fontSw) fontSw.selected = (state.prefs.fontFamily || 'system') === 'grach';
            var hideSw = $('settings-hide-done-switch');
            if (hideSw) hideSw.selected = !!state.prefs.hideCompleted;
            var habSw = $('settings-habit-switch');
            if (habSw) habSw.selected = state.prefs.showHabitCard !== false;
            var notSw = $('settings-notify-switch');
            if (notSw) notSw.selected = !!state.prefs.notificationsEnabled;

            if (activeTab === 'analytics') {
                renderAnalyticsChart();
            }
            if (activeTab === 'schedule') {
                renderScheduleView();
            }
        }

        var openSettingsBtn = $('btn-open-settings');
        if (openSettingsBtn) {
            openSettingsBtn.addEventListener('click', function () {
                applyPrefs();
                openDialog($('settings-md-dialog'));
            });
        }

        var closeSettingsBtn = $('settings-close-btn');
        if (closeSettingsBtn) {
            closeSettingsBtn.addEventListener('click', function () {
                closeDialog($('settings-md-dialog'));
            });
        }

        document.querySelectorAll('#settings-mode-chips md-filter-chip').forEach(function (chip) {
            chip.addEventListener('click', function () {
                state.prefs.mode = chip.dataset.mode;
                saveStateWithCheck();
                applyPrefs();
            });
        });

        document.querySelectorAll('#settings-seed-chips md-filter-chip').forEach(function (chip) {
            chip.addEventListener('click', function () {
                state.prefs.seed = chip.dataset.seed;
                saveStateWithCheck();
                applyPrefs();
            });
        });

        if ($('settings-font-switch')) {
            $('settings-font-switch').addEventListener('change', function () {
                state.prefs.fontFamily = this.selected ? 'grach' : 'system';
                saveStateWithCheck();
                applyPrefs();
            });
        }

        if ($('settings-hide-done-switch')) {
            $('settings-hide-done-switch').addEventListener('change', function () {
                state.prefs.hideCompleted = !!this.selected;
                saveStateWithCheck();
                applyPrefs();
            });
        }

        if ($('settings-habit-switch')) {
            $('settings-habit-switch').addEventListener('change', function () {
                state.prefs.showHabitCard = !!this.selected;
                saveStateWithCheck();
                applyPrefs();
            });
        }

        if ($('settings-notify-switch')) {
            $('settings-notify-switch').addEventListener('change', function () {
                var sw = this;
                if (!sw.selected) {
                    state.prefs.notificationsEnabled = false;
                    saveStateWithCheck();
                    return;
                }
                if (!('Notification' in global)) {
                    state.prefs.notificationsEnabled = true;
                    saveStateWithCheck();
                    showSnackbar('Включены внутренние напоминания (системные не поддерживаются)');
                    return;
                }
                if (Notification.permission === 'granted') {
                    state.prefs.notificationsEnabled = true;
                    saveStateWithCheck();
                    checkScheduleNotifications();
                    showSnackbar('Уведомления о блоках включены');
                } else if (Notification.permission === 'denied') {
                    sw.selected = false;
                    state.prefs.notificationsEnabled = false;
                    saveStateWithCheck();
                    showSnackbar('Уведомления заблокированы в настройках браузера');
                } else {
                    Notification.requestPermission().then(function (perm) {
                        if (perm === 'granted') {
                            state.prefs.notificationsEnabled = true;
                            saveStateWithCheck();
                            checkScheduleNotifications();
                            showSnackbar('Уведомления о блоках включены');
                        } else {
                            sw.selected = false;
                            state.prefs.notificationsEnabled = false;
                            saveStateWithCheck();
                            showSnackbar('Разрешение на уведомления не выдано');
                        }
                    });
                }
            });
        }

        // Потом подключаем уведомления до начала и после конца дел
        var swRegistration = null;
        if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
            navigator.serviceWorker.register('./sw.js').then(function (reg) {
                swRegistration = reg;
            }).catch(function () {});

            navigator.serviceWorker.addEventListener('message', function (ev) {
                var msg = ev.data;
                if (!msg || msg.type !== 'BLOCK_ACTION') return;
                applyBlockConfirmAction(msg.dayCode, msg.blockId, msg.action);
            });
        }

        var pendingConfirmBlock = null;
        function applyBlockConfirmAction(dayCode, blockId, action) {
            var list = state.schedule[dayCode] || [];
            var changed = false;
            list.forEach(function (b) {
                if (b.id !== blockId) return;
                if (action === 'done') {
                    b.completed = true;
                    b.skipped = false;
                    changed = true;
                } else if (action === 'skip') {
                    b.skipped = true;
                    b.completed = false;
                    changed = true;
                }
            });
            if (changed) {
                saveStateWithCheck();
                renderScheduleView();
            }
        }

        function openBlockConfirmDialog(block, dayCode) {
            var dlg = $('block-confirm-md-dialog');
            if (!dlg || dlg.open) return;
            pendingConfirmBlock = { block: block, dayCode: dayCode };
            $('block-confirm-title').textContent = block.title;
            $('block-confirm-time').textContent = block.startTime + ' - ' + block.endTime + ' · Как прошёл этот этап?';
            openDialog(dlg);
        }

        if ($('block-confirm-done-btn')) {
            $('block-confirm-done-btn').addEventListener('click', function () {
                if (pendingConfirmBlock) {
                    applyBlockConfirmAction(pendingConfirmBlock.dayCode, pendingConfirmBlock.block.id, 'done');
                }
                closeDialog($('block-confirm-md-dialog'));
                pendingConfirmBlock = null;
            });
        }
        if ($('block-confirm-no-btn')) {
            $('block-confirm-no-btn').addEventListener('click', function () {
                closeDialog($('block-confirm-md-dialog'));
                pendingConfirmBlock = null;
            });
        }
        if ($('block-confirm-skip-btn')) {
            $('block-confirm-skip-btn').addEventListener('click', function () {
                if (pendingConfirmBlock) {
                    applyBlockConfirmAction(pendingConfirmBlock.dayCode, pendingConfirmBlock.block.id, 'skip');
                }
                closeDialog($('block-confirm-md-dialog'));
                pendingConfirmBlock = null;
            });
        }

        var sentNotifs = {};
        function sendBlockNotification(title, body, withActions, block, dayCode) {
            if ('Notification' in global && Notification.permission === 'granted') {
                if (swRegistration && swRegistration.showNotification) {
                    var opts = {
                        body: body,
                        tag: 'restudy-' + block.id + '-' + (withActions ? 'post' : 'pre'),
                        data: { blockId: block.id, dayCode: dayCode }
                    };
                    if (withActions) {
                        opts.actions = [
                            { action: 'done', title: 'Прошло' },
                            { action: 'no', title: 'Нет' },
                            { action: 'skip', title: 'Пропустил' }
                        ];
                    }
                    swRegistration.showNotification(title, opts).catch(function () {});
                } else {
                    try {
                        var n = new Notification(title, { body: body, tag: 'restudy-' + block.id });
                        n.onclick = function () {
                            global.focus();
                            if (withActions) openBlockConfirmDialog(block, dayCode);
                        };
                    } catch (e) {}
                }
            }
            if (withActions && document.visibilityState === 'visible') {
                openBlockConfirmDialog(block, dayCode);
            }
        }

        function checkScheduleNotifications() {
            if (!state.prefs || !state.prefs.notificationsEnabled) return;
            var tzInfo = getClockInTimezone(state.prefs.timezone);
            var parts = tzInfo.time.split(':');
            var nowM = parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
            var todayCode = tzInfo.weekdayCode;
            var todayIso = tzInfo.isoDate;
            var blocks = state.schedule[todayCode] || [];

            blocks.forEach(function (b) {
                if (b.completed || b.skipped) return;
                var startM = Scheduler.timeToMinutes(b.startTime);
                var endM = Scheduler.timeToMinutes(b.endTime);
                var preKey = todayIso + ':' + b.id + ':pre';
                var postKey = todayIso + ':' + b.id + ':post';

                if (!sentNotifs[preKey] && nowM >= startM - 10 && nowM < startM) {
                    sentNotifs[preKey] = true;
                    sendBlockNotification('Скоро: ' + b.title, 'Начало в ' + b.startTime, false, b, todayCode);
                }
                if (!sentNotifs[postKey] && nowM >= endM && nowM <= endM + 30) {
                    sentNotifs[postKey] = true;
                    sendBlockNotification('Завершилось: ' + b.title, 'Отметьте: прошло, нет или пропустил', true, b, todayCode);
                }
            });
        }

        setInterval(checkScheduleNotifications, 30000);
        setTimeout(checkScheduleNotifications, 2500);

        // Часы в шапке и автоотметка прошедших перерывов
        var tzSelect = $('tz-select');
        if (tzSelect) {
            tzSelect.value = state.prefs.timezone || 'Europe/Moscow';
            tzSelect.addEventListener('change', function () {
                state.prefs.timezone = tzSelect.value;
                saveStateWithCheck();
                tickClock();
            });
        }

        function getZoneTimeString() {
            return getClockInTimezone(state.prefs.timezone).time;
        }

        function tickClock() {
            var tzInfo = getClockInTimezone(state.prefs.timezone);
            var timeStr = tzInfo.time;
            var liveEl = $('live-time-display');
            if (liveEl) liveEl.textContent = timeStr;

            var todayCode = tzInfo.weekdayCode;
            var todayBlocks = state.schedule[todayCode] || [];
            var nowMin = Scheduler.timeToMinutes(timeStr);
            var changed = false;

            todayBlocks.forEach(function (b) {
                if (b.autoComplete && !b.completed) {
                    var endMin = Scheduler.timeToMinutes(b.endTime);
                    if (nowMin >= endMin && endMin > 0) {
                        b.completed = true;
                        changed = true;
                    }
                }
            });

            if (changed) {
                saveStateWithCheck();
                if (activeTab === 'schedule' && activeDay === todayCode) {
                    renderScheduleView();
                }
            }
        }

        setInterval(tickClock, 15000);

        // Переключение вкладок по нижней панели
        function switchTab(tabName) {
            activeTab = tabName;
            document.querySelectorAll('#bottom-nav .bottom-nav-item').forEach(function (btn) {
                btn.classList.toggle('active', btn.dataset.tab === tabName);
            });
            document.querySelectorAll('.tab-view').forEach(function (v) {
                v.classList.toggle('active', v.id === 'view-' + tabName);
            });

            if (tabName === 'checkin') renderCheckinView();
            else if (tabName === 'schedule') renderScheduleView();
            else if (tabName === 'analytics') renderAnalyticsView();
            else if (tabName === 'advisor') renderAdvisorView();
        }

        document.querySelectorAll('#bottom-nav .bottom-nav-item').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var name = btn.dataset.tab;
                if (name && name !== activeTab) {
                    switchTab(name);
                }
            });
        });

        // Этап: страница утреннего чек-ина
        var ALERTNESS_TEXTS = {
            1: '1 / 5 · Разбит',
            2: '2 / 5 · Сонный',
            3: '3 / 5 · Норма',
            4: '4 / 5 · Бодрый',
            5: '5 / 5 · Максимум'
        };

        var selectedMood = '';

        function updateSleepPreview() {
            var s = $('ci-sleep-start').value;
            var e = $('ci-sleep-end').value;
            var hrs = Scheduler.calculateSleepHours(s, e);
            var el = $('ci-sleep-duration-badge');
            if (el) el.textContent = 'Сон: ' + hrs.toFixed(1) + ' ч';
        }

        function syncMoodChips() {
            document.querySelectorAll('#ci-mood-chips md-filter-chip').forEach(function (chip) {
                chip.selected = (chip.dataset.mood === selectedMood);
            });
        }

        document.querySelectorAll('#ci-mood-chips md-filter-chip').forEach(function (chip) {
            chip.addEventListener('click', function () {
                selectedMood = chip.dataset.mood;
                syncMoodChips();
            });
        });

        function renderCheckinView() {
            var todayCheckin = getTodayCheckin();
            var statusBadge = $('ci-status-badge');
            if (statusBadge) {
                statusBadge.style.display = todayCheckin ? 'inline-flex' : 'none';
            }

            var sStart = todayCheckin ? todayCheckin.sleepStart : '23:00';
            var sEnd = todayCheckin ? todayCheckin.sleepEnd : '07:00';
            var alertVal = todayCheckin ? todayCheckin.alertness : 3;
            selectedMood = todayCheckin ? todayCheckin.mood : '';
            var triggers = todayCheckin ? (todayCheckin.stressTriggers || []) : [];

            $('ci-sleep-start').value = sStart;
            $('ci-sleep-start-display').textContent = sStart;
            $('ci-sleep-end').value = sEnd;
            $('ci-sleep-end-display').textContent = sEnd;
            $('ci-alertness').value = alertVal;
            if ($('ci-stuffy-switch')) $('ci-stuffy-switch').selected = !!(todayCheckin && todayCheckin.stuffyRoom);
            updateAlertnessUI(alertVal);
            updateSleepPreview();
            syncMoodChips();

            document.querySelectorAll('#ci-trigger-chips md-filter-chip').forEach(function (chip) {
                chip.selected = triggers.indexOf(chip.dataset.trigger) !== -1;
            });
        }

        $('ci-sleep-start-btn').addEventListener('click', function () {
            clockPicker.open($('ci-sleep-start').value, 'Время отбоя', 'sleep_start', function (val) {
                $('ci-sleep-start').value = val;
                $('ci-sleep-start-display').textContent = val;
                updateSleepPreview();
            });
        });

        $('ci-sleep-end-btn').addEventListener('click', function () {
            clockPicker.open($('ci-sleep-end').value, 'Время подъёма', 'sleep_end', function (val) {
                $('ci-sleep-end').value = val;
                $('ci-sleep-end-display').textContent = val;
                updateSleepPreview();
            });
        });

        function updateAlertnessUI(v) {
            var readout = $('ci-alertness-readout');
            if (!readout) return;
            var rounded = Math.min(5, Math.max(1, Math.round(v)));
            readout.textContent = ALERTNESS_TEXTS[rounded] || (rounded + ' / 5');
        }

        function enableSmoothSliderMotion(sliderEl) {
            if (!sliderEl || !window.customElements || !customElements.whenDefined) return;
            customElements.whenDefined('md-slider').then(function () {
                if (!sliderEl.shadowRoot) return;
                if (sliderEl.shadowRoot.querySelector('#restudy-smooth-slider-style')) return;
                var style = document.createElement('style');
                style.id = 'restudy-smooth-slider-style';
                style.textContent =
                    '.handleContainer, .handleContainerBlock, .handleContainerPadded, .handle, ' +
                    '.track, .track::before, .track::after, .tickmarks, .tickmarks::before, .tickmarks::after {' +
                    '  transition: inset-inline-start 200ms cubic-bezier(0.2, 0, 0, 1), ' +
                    '              inset-inline-end 200ms cubic-bezier(0.2, 0, 0, 1), ' +
                    '              left 200ms cubic-bezier(0.2, 0, 0, 1), ' +
                    '              right 200ms cubic-bezier(0.2, 0, 0, 1), ' +
                    '              width 200ms cubic-bezier(0.2, 0, 0, 1), ' +
                    '              inline-size 200ms cubic-bezier(0.2, 0, 0, 1), ' +
                    '              clip-path 200ms cubic-bezier(0.2, 0, 0, 1), ' +
                    '              transform 200ms cubic-bezier(0.2, 0, 0, 1) !important;' +
                    '}';
                sliderEl.shadowRoot.appendChild(style);
            });
        }

        enableSmoothSliderMotion($('ci-alertness'));

        ['md-filled-button', 'md-filled-tonal-button', 'md-outlined-button', 'md-text-button'].forEach(function (tag) {
            if (!window.customElements || !customElements.whenDefined) return;
            customElements.whenDefined(tag).then(function () {
                document.querySelectorAll(tag).forEach(function (btn) {
                    if (!btn.shadowRoot || btn.shadowRoot.querySelector('#restudy-btn-pad')) return;
                    var st = document.createElement('style');
                    st.id = 'restudy-btn-pad';
                    var isBold = (tag === 'md-filled-button' || tag === 'md-filled-tonal-button');
                    var pad = (tag === 'md-text-button') ? '16px' : '22px';
                    st.textContent = '.button { padding-inline: ' + pad + ' !important; }' +
                        (isBold ? ' .label { font-weight: 700 !important; font-synthesis: weight; }' : '');
                    btn.shadowRoot.appendChild(st);
                });
            });
        });

        if (window.customElements && customElements.whenDefined) {
            customElements.whenDefined('md-dialog').then(function () {
                document.querySelectorAll('md-dialog').forEach(function (dlg) {
                    if (!dlg.shadowRoot || dlg.shadowRoot.querySelector('#restudy-dlg-center')) return;
                    var st = document.createElement('style');
                    st.id = 'restudy-dlg-center';
                    st.textContent = 'dialog { margin: auto !important; }';
                    dlg.shadowRoot.appendChild(st);
                });
            });
        }

        if (window.customElements && customElements.whenDefined) {
            customElements.whenDefined('md-primary-tab').then(function () {
                document.querySelectorAll('md-primary-tab').forEach(function (tab) {
                    if (!tab.shadowRoot || tab.shadowRoot.querySelector('#restudy-tab-pad')) return;
                    var s = document.createElement('style');
                    s.id = 'restudy-tab-pad';
                    s.textContent = '@media (max-width: 520px) { .tab { padding-inline: 6px !important; } .label { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } }';
                    tab.shadowRoot.appendChild(s);
                });
            });
        }


        $('ci-alertness').addEventListener('input', function () {
            var v = parseInt(this.value, 10) || 3;
            updateAlertnessUI(v);
        });

        $('checkin-form').addEventListener('submit', function (e) {
            e.preventDefault();
            if (!selectedMood) {
                showSnackbar('Выберите эмоциональное состояние');
                return;
            }

            var sleepStart = $('ci-sleep-start').value;
            var sleepEnd = $('ci-sleep-end').value;
            var alertness = parseInt($('ci-alertness').value, 10) || 3;
            var triggers = [];
            document.querySelectorAll('#ci-trigger-chips md-filter-chip').forEach(function (chip) {
                if (chip.selected) triggers.push(chip.dataset.trigger);
            });

            var stuffyRoom = $('ci-stuffy-switch') ? !!$('ci-stuffy-switch').selected : false;
            var sleepHours = Scheduler.calculateSleepHours(sleepStart, sleepEnd);
            var calc = Scheduler.calculateResourceIndex(sleepHours, alertness, selectedMood, triggers, stuffyRoom);
            var tzNow = getClockInTimezone(state.prefs.timezone);
            var today = tzNow.isoDate;
            var prevCheckin = getTodayCheckin();
            var baselineMode = prevCheckin ? prevCheckin.mode : 'base';

            var record = {
                date: today,
                sleepStart: sleepStart,
                sleepEnd: sleepEnd,
                sleepHours: sleepHours,
                alertness: alertness,
                stuffyRoom: stuffyRoom,
                mood: selectedMood,
                stressTriggers: triggers,
                sleepScore: calc.sleepScore,
                moodScore: calc.moodScore,
                stressScore: calc.stressScore,
                resourceIndex: calc.resourceIndex,
                mode: calc.mode,
                createdAt: new Date().toISOString()
            };

            state.checkins = state.checkins.filter(function (c) { return c.date !== today; });
            state.checkins.push(record);
            saveStateWithCheck();

            var todayCode = tzNow.weekdayCode;
            var todayBlocks = state.schedule[todayCode] || [];
            var dayWizard = (state.wizardByDay && state.wizardByDay[todayCode]) || state.wizard;

            showSnackbar('Чек-ин сохранён: запас сил ' + Math.round(calc.resourceIndex) + '%');

            if (todayBlocks.length > 0 && baselineMode !== calc.mode && dayWizard) {
                activeDay = todayCode;
                switchTab('schedule');
                openConfirmDialog(
                    'Перестроить день под новый режим?',
                    'Режим изменился на «' + Scheduler.getModeLabel(calc.mode) + '». Пересобрать сегодняшнее расписание с новой длиной подходов и перерывов?',
                    function () {
                        var rebuilt = Scheduler.buildScheduleFromWizard({
                            hasSchool: dayWizard.hasSchool !== false,
                            schoolStart: dayWizard.schoolStart,
                            schoolEnd: dayWizard.schoolEnd,
                            lessonsCount: dayWizard.lessonsCount,
                            breakIsFixed: dayWizard.breakIsFixed,
                            fixedBreakMin: dayWizard.fixedBreakMin,
                            clubs: dayWizard.hasClubs ? (dayWizard.clubs || []) : [],
                            hwTotalMinutes: dayWizard.hwTotalMinutes,
                            mode: calc.mode,
                            dayOfWeek: todayCode
                        });
                        state.schedule[todayCode] = rebuilt.blocks;
                        saveStateWithCheck();
                        activeDay = todayCode;
                        renderScheduleView();
                        showSnackbar('Расписание перестроено под режим «' + Scheduler.getModeLabel(calc.mode) + '»');
                    }
                );
            } else {
                switchTab('schedule');
            }
        });

        // Этап: страница расписания и форма настройки по дням
        var wizardClubs = [];

        function renderWizardClubs() {
            var listEl = $('wiz-clubs-list');
            if (!listEl) return;
            listEl.innerHTML = '';

            wizardClubs.forEach(function (club, idx) {
                var row = document.createElement('div');
                row.className = 'club-row';

                var head = document.createElement('div');
                head.className = 'club-row-head';
                var title = document.createElement('span');
                title.textContent = 'Секция #' + (idx + 1);
                head.appendChild(title);

                if (wizardClubs.length > 1) {
                    var remBtn = document.createElement('md-text-button');
                    remBtn.type = 'button';
                    remBtn.textContent = 'Удалить';
                    remBtn.addEventListener('click', function () {
                        wizardClubs.splice(idx, 1);
                        renderWizardClubs();
                    });
                    head.appendChild(remBtn);
                }
                row.appendChild(head);

                var nameGroup = document.createElement('div');
                nameGroup.className = 'field-group';
                var nameField = document.createElement('md-outlined-text-field');
                nameField.className = 'full-width';
                nameField.setAttribute('label', 'Название секции');
                nameField.setAttribute('placeholder', 'Например: Плавание, Английский');
                nameField.value = club.name || '';
                nameField.addEventListener('input', function () {
                    club.name = nameField.value;
                });
                nameGroup.appendChild(nameField);
                row.appendChild(nameGroup);

                var grid = document.createElement('div');
                grid.className = 'field-grid-2';

                function makeTimeBtn(label, val, presetKey, onChange) {
                    var btn = document.createElement('button');
                    btn.type = 'button';
                    btn.className = 'time-trigger-card';
                    btn.innerHTML = '<md-ripple></md-ripple><span><span class="time-trigger-label">' + label + '</span><span class="time-trigger-value">' + val + '</span></span>' +
                        '<span class="time-trigger-icon"><svg width="18" height="18" viewBox="0 -960 960 960" fill="currentColor"><path d="m612-292 56-56-148-148v-184h-80v216l172 172ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Z"/></svg></span>';
                    btn.addEventListener('click', function () {
                        clockPicker.open(val, label + ' секции #' + (idx + 1), presetKey, function (newTime) {
                            onChange(newTime);
                            btn.querySelector('.time-trigger-value').textContent = newTime;
                        });
                    });
                    return btn;
                }

                grid.appendChild(makeTimeBtn('Начало', club.start || '16:00', 'club_start', function (t) { club.start = t; }));
                grid.appendChild(makeTimeBtn('Конец', club.end || '17:30', 'club_end', function (t) { club.end = t; }));
                row.appendChild(grid);
                listEl.appendChild(row);
            });
        }

        function cloneWizard(w) {
            return Object.assign({}, w, {
                clubs: (w.clubs || []).map(function (c) { return Object.assign({}, c); })
            });
        }

        function syncWizardFromState() {
            var w = (state.wizardByDay && state.wizardByDay[activeDay]) ? state.wizardByDay[activeDay] : state.wizard;
            if ($('wizard-card-title')) {
                $('wizard-card-title').textContent = 'Настройка расписания · ' + (Scheduler.DAYS_MAP[activeDay] || '');
            }
            var h = state.habit;
            var hasSchool = w.hasSchool !== false;
            if ($('wiz-school-switch')) $('wiz-school-switch').selected = hasSchool;
            if ($('wiz-school-time-box')) $('wiz-school-time-box').style.display = hasSchool ? 'grid' : 'none';
            if ($('wiz-lessons-block')) $('wiz-lessons-block').style.display = hasSchool ? 'block' : 'none';
            if ($('wiz-breaks-block')) $('wiz-breaks-block').style.display = hasSchool ? 'block' : 'none';

            $('wiz-school-start').value = w.schoolStart;
            $('wiz-school-start-display').textContent = w.schoolStart;
            $('wiz-school-end').value = w.schoolEnd;
            $('wiz-school-end-display').textContent = w.schoolEnd;
            $('wiz-lessons-count').value = String(w.lessonsCount);
            $('wiz-fixed-break-min').value = String(w.fixedBreakMin);

            $('wiz-break-switch').selected = !!w.breakIsFixed;
            $('wiz-fixed-break-box').style.display = w.breakIsFixed ? 'block' : 'none';

            $('wiz-clubs-switch').selected = !!w.hasClubs;
            $('wiz-clubs-box').style.display = w.hasClubs ? 'block' : 'none';

            wizardClubs = (w.clubs && w.clubs.length)
                ? w.clubs.map(function (c) { return Object.assign({}, c); })
                : [{ name: '', start: '16:00', end: '17:30' }];
            renderWizardClubs();

            $('wiz-hw-minutes').value = String(w.hwTotalMinutes);

            $('wiz-habit-switch').selected = !!h.hasHabit;
            $('wiz-habit-box').style.display = h.hasHabit ? 'block' : 'none';
            $('wiz-habit-type').value = h.habitType;
            $('wiz-habit-duration').value = String(h.habitDurationMinutes);
            updateAutoBreakHint(false);
            document.querySelectorAll('#wiz-apply-days md-checkbox').forEach(function (cb) {
                cb.checked = (cb.dataset.day === activeDay);
            });
        }

        if ($('wiz-school-switch')) {
            $('wiz-school-switch').addEventListener('change', function () {
                var on = !!this.selected;
                if ($('wiz-school-time-box')) $('wiz-school-time-box').style.display = on ? 'grid' : 'none';
                if ($('wiz-lessons-block')) $('wiz-lessons-block').style.display = on ? 'block' : 'none';
                if ($('wiz-breaks-block')) $('wiz-breaks-block').style.display = on ? 'block' : 'none';
            });
        }

        function updateAutoBreakHint(applyToInput) {
            var est = Scheduler.estimateSchoolBreaks(
                $('wiz-school-start').value,
                $('wiz-school-end').value,
                $('wiz-lessons-count').value
            );
            var hintEl = $('wiz-break-auto-hint');
            if (hintEl) {
                hintEl.textContent = est.breaksCount > 0
                    ? ('Авторасчёт по интервалу: ' + est.breaksCount + ' перем. в среднем по ~' + est.avgBreakMin + ' мин (уроки по ' + est.lessonMin + ' мин)')
                    : 'Один урок без перемен';
            }
            if (applyToInput && $('wiz-fixed-break-min') && est.breaksCount > 0) {
                $('wiz-fixed-break-min').value = String(est.avgBreakMin);
            }
        }

        $('wiz-school-start-btn').addEventListener('click', function () {
            clockPicker.open($('wiz-school-start').value, 'Начало уроков', 'school_start', function (val) {
                $('wiz-school-start').value = val;
                $('wiz-school-start-display').textContent = val;
                updateAutoBreakHint(true);
            });
        });

        $('wiz-school-end-btn').addEventListener('click', function () {
            clockPicker.open($('wiz-school-end').value, 'Окончание уроков', 'school_end', function (val) {
                $('wiz-school-end').value = val;
                $('wiz-school-end-display').textContent = val;
                updateAutoBreakHint(true);
            });
        });

        $('wiz-lessons-count').addEventListener('change', function () {
            updateAutoBreakHint(true);
        });

        $('wiz-break-switch').addEventListener('change', function () {
            $('wiz-fixed-break-box').style.display = this.selected ? 'block' : 'none';
            updateAutoBreakHint(false);
        });

        $('wiz-clubs-switch').addEventListener('change', function () {
            $('wiz-clubs-box').style.display = this.selected ? 'block' : 'none';
        });

        $('wiz-habit-switch').addEventListener('change', function () {
            $('wiz-habit-box').style.display = this.selected ? 'block' : 'none';
        });

        $('wiz-add-club-btn').addEventListener('click', function () {
            wizardClubs.push({ name: '', start: '16:00', end: '17:30' });
            renderWizardClubs();
        });

        document.querySelectorAll('#wiz-hw-chips md-assist-chip').forEach(function (chip) {
            chip.addEventListener('click', function () {
                $('wiz-hw-minutes').value = chip.dataset.mins;
            });
        });

        document.querySelectorAll('.wiz-quick-link').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var preset = btn.dataset.preset;
                var targetDays = preset === 'weekdays'
                    ? ['mon', 'tue', 'wed', 'thu', 'fri']
                    : Scheduler.WEEKDAY_CODES.slice();
                var checkboxes = Array.prototype.slice.call(document.querySelectorAll('#wiz-apply-days md-checkbox'));
                var allChecked = checkboxes.filter(function (cb) {
                    return targetDays.indexOf(cb.dataset.day) !== -1;
                }).every(function (cb) { return cb.checked; });
                checkboxes.forEach(function (cb) {
                    if (allChecked) {
                        cb.checked = (cb.dataset.day === activeDay);
                    } else {
                        cb.checked = targetDays.indexOf(cb.dataset.day) !== -1;
                    }
                });
            });
        });

        $('wizard-form').addEventListener('submit', function (e) {
            e.preventDefault();

            var hasSchool = $('wiz-school-switch') ? !!$('wiz-school-switch').selected : true;
            var sStart = $('wiz-school-start').value;
            var sEnd = $('wiz-school-end').value;
            if (hasSchool && Scheduler.timeToMinutes(sEnd) <= Scheduler.timeToMinutes(sStart)) {
                showSnackbar('Время окончания уроков должно быть позже начала');
                return;
            }
            var w = {
                hasSchool: hasSchool,
                schoolStart: sStart,
                schoolEnd: sEnd,
                lessonsCount: Math.min(12, Math.max(1, parseInt($('wiz-lessons-count').value, 10) || 6)),
                breakIsFixed: !!$('wiz-break-switch').selected,
                fixedBreakMin: Math.min(45, Math.max(5, parseInt($('wiz-fixed-break-min').value, 10) || 10)),
                hasClubs: !!$('wiz-clubs-switch').selected,
                clubs: wizardClubs.map(function (c) { return Object.assign({}, c); }),
                hwTotalMinutes: (function () { var p = parseInt($('wiz-hw-minutes').value, 10); return isNaN(p) ? 90 : Math.min(360, Math.max(0, p)); })()
            };

            var targets = [];
            document.querySelectorAll('#wiz-apply-days md-checkbox').forEach(function (cb) {
                if (cb.checked && cb.dataset.day) targets.push(cb.dataset.day);
            });
            if (!targets.length) {
                showSnackbar('Выберите хотя бы один день недели');
                return;
            }

            state.wizard = cloneWizard(w);
            state.wizardByDay = state.wizardByDay || {};
            state.habit = {
                hasHabit: !!$('wiz-habit-switch').selected,
                habitType: $('wiz-habit-type').value,
                habitDurationMinutes: parseInt($('wiz-habit-duration').value, 10) || 60
            };

            var checkin = getTodayCheckin() || getLatestCheckin();
            var mode = checkin ? checkin.mode : 'base';

            var overflow = 0;
            targets.forEach(function (dayCode) {
                state.wizardByDay[dayCode] = cloneWizard(w);
                var built = Scheduler.buildScheduleFromWizard({
                    hasSchool: w.hasSchool,
                    schoolStart: w.schoolStart,
                    schoolEnd: w.schoolEnd,
                    lessonsCount: w.lessonsCount,
                    breakIsFixed: w.breakIsFixed,
                    fixedBreakMin: w.fixedBreakMin,
                    clubs: w.hasClubs ? w.clubs : [],
                    hwTotalMinutes: w.hwTotalMinutes,
                    mode: mode,
                    dayOfWeek: dayCode
                });
                state.schedule[dayCode] = built.blocks;
                overflow = Math.max(overflow, built.overflowMinutes);
            });

            saveStateWithCheck();
            wizardOpen = false;
            renderScheduleView();

            if (overflow > 0) {
                showSnackbar('Расписание создано! ' + overflow + ' мин ДЗ не поместились до отбоя.');
            } else {
                showSnackbar('Расписание успешно собрано и сохранено локально');
            }
        });

        if ($('btn-empty-start-wizard')) {
            $('btn-empty-start-wizard').addEventListener('click', function () {
                wizardOpen = true;
                syncWizardFromState();
                renderScheduleView();
            });
        }

        $('btn-toggle-wizard').addEventListener('click', function () {
            wizardOpen = !wizardOpen;
            if (wizardOpen) syncWizardFromState();
            renderScheduleView();
        });

        $('btn-clear-day').addEventListener('click', function () {
            var dayTitle = Scheduler.DAYS_MAP[activeDay];
            openConfirmDialog('Сбросить день?', 'Удалить все блоки расписания на ' + dayTitle + '?', function () {
                state.schedule[activeDay] = [];
                saveStateWithCheck();
                wizardOpen = true;
                syncWizardFromState();
                renderScheduleView();
                showSnackbar('Расписание на ' + dayTitle + ' очищено');
            });
        });

        // Добавление своего дела вручную
        $('btn-open-add-block').addEventListener('click', function () {
            $('add-block-title').value = '';
            $('add-block-type').value = 'homework';
            $('add-block-start').value = '18:00';
            $('add-block-start-display').textContent = '18:00';
            $('add-block-end').value = '18:45';
            $('add-block-end-display').textContent = '18:45';
            openDialog($('add-block-md-dialog'));
        });

        $('add-block-start-btn').addEventListener('click', function () {
            clockPicker.open($('add-block-start').value, 'Начало блока', 'club_start', function (val) {
                $('add-block-start').value = val;
                $('add-block-start-display').textContent = val;
            });
        });

        $('add-block-end-btn').addEventListener('click', function () {
            clockPicker.open($('add-block-end').value, 'Окончание блока', 'club_end', function (val) {
                $('add-block-end').value = val;
                $('add-block-end-display').textContent = val;
            });
        });

        $('add-block-cancel-btn').addEventListener('click', function () {
            closeDialog($('add-block-md-dialog'));
        });

        $('add-block-form').addEventListener('submit', function (e) {
            e.preventDefault();
            var title = ($('add-block-title').value || '').trim();
            if (!title) {
                showSnackbar('Введите название этапа');
                return;
            }
            var blockType = $('add-block-type').value || 'homework';
            var startTime = $('add-block-start').value;
            var endTime = $('add-block-end').value;
            var dur = Scheduler.timeToMinutes(endTime) - Scheduler.timeToMinutes(startTime);
            if (dur <= 0) {
                showSnackbar('Время окончания должно быть позже начала');
                return;
            }

            var isRest = (blockType === 'rest' || blockType === 'sleep_prep');
            state.schedule[activeDay] = state.schedule[activeDay] || [];
            state.schedule[activeDay].push({
                id: Scheduler.createBlockId(),
                title: title,
                blockType: blockType,
                startTime: startTime,
                endTime: endTime,
                studyDuration: isRest ? 0 : dur,
                breakDuration: isRest ? dur : 0,
                duration: dur,
                completed: false,
                autoComplete: blockType !== 'homework'
            });
            state.schedule[activeDay].sort(function (a, b) {
                return Scheduler.timeToMinutes(a.startTime) - Scheduler.timeToMinutes(b.startTime);
            });
            saveStateWithCheck();
            closeDialog($('add-block-md-dialog'));
            renderScheduleView();
            showSnackbar('Этап добавлен в расписание');
        });

        function renderDaysStrip() {
            var strip = $('days-strip');
            if (!strip) return;
            strip.innerHTML = '';

            var now = new Date();
            var jsDay = now.getDay();
            var mondayOffset = (jsDay + 6) % 7;
            var monday = new Date(now);
            monday.setDate(now.getDate() - mondayOffset);

            Scheduler.DAYS_LIST.forEach(function (pair, idx) {
                var code = pair[0];
                var label = pair[1];
                var d = new Date(monday);
                d.setDate(monday.getDate() + idx);
                var btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'day-pill';
                if (code === activeDay) btn.classList.add('active');
                if ((state.schedule[code] || []).length > 0) btn.classList.add('has-blocks');
                btn.innerHTML = '<md-ripple></md-ripple><span>' + label + '</span><span class="day-pill-num">' + d.getDate() + '</span>';
                btn.addEventListener('click', function () {
                    activeDay = code;
                    if (wizardOpen) syncWizardFromState();
                    renderScheduleView();
                });
                strip.appendChild(btn);
            });
        }

        function renderScheduleView() {
            renderDaysStrip();
            $('sched-day-title').textContent = Scheduler.DAYS_MAP[activeDay];

            var checkin = getTodayCheckin();
            var banner = $('resource-banner');
            if (checkin) {
                banner.style.display = 'flex';
                banner.className = 'resource-banner ' + checkin.mode;
                $('banner-mode-title').textContent = Scheduler.getModeLabel(checkin.mode);
                $('banner-mode-desc').textContent = Scheduler.getModeDescription(checkin.mode);
                $('banner-score-val').textContent = Math.round(checkin.resourceIndex) + '%';
            } else {
                banner.style.display = 'none';
            }

            var blocks = state.schedule[activeDay] || [];
            var hasBlocks = blocks.length > 0;

            $('schedule-actions-cluster').style.display = hasBlocks ? 'flex' : 'none';
            var showEmpty = !hasBlocks && !wizardOpen;
            var showWizard = wizardOpen;
            var emptyCard = $('schedule-empty-card');
            if (emptyCard) emptyCard.style.display = showEmpty ? 'flex' : 'none';
            var onb = $('onboarding-demo-banner');
            if (onb) onb.style.display = 'none';

            $('wizard-card').style.display = showWizard ? 'block' : 'none';

            $('schedule-content').style.display = hasBlocks ? 'block' : 'none';
            if (!hasBlocks) return;

            var mode = checkin ? checkin.mode : 'base';
            var stats = Scheduler.calculateWorkloadStats(blocks, mode);

            $('wl-study-val').textContent = stats.studyFormatted;
            $('wl-break-val').textContent = stats.breakFormatted;
            $('wl-total-val').textContent = stats.totalFormatted;
            var wlLabel = stats.status === 'warning' ? 'Высокая нагрузка' : (stats.status === 'light' ? 'Налегке' : 'Сбалансировано');
            var wlClass = stats.status === 'warning' ? 'm3-badge-error' : (stats.status === 'light' ? 'm3-badge-primary' : 'm3-badge-tertiary');
            $('wl-status-badge').textContent = wlLabel;
            $('wl-status-badge').className = 'm3-badge ' + wlClass;

            var bar = $('wl-progress-bar');
            bar.value = Math.max(0, Math.min(1, stats.studyRatio / 100));
            var studyPct = Math.round(stats.studyRatio);
            var restPct = Math.max(0, 100 - studyPct);
            $('wl-note').textContent = 'Учёба ' + studyPct + '% · Отдых ' + restPct + '%. ' + stats.message;

            var habitCard = $('habit-summary-card');
            if (state.habit && state.habit.hasHabit && state.prefs.showHabitCard !== false) {
                habitCard.style.display = 'flex';
                var lblEl = $('habit-summary-label');
                if (lblEl) lblEl.textContent = 'Отвлекающий фактор · ~' + state.habit.habitDurationMinutes + ' мин/день';
                $('habit-summary-text').textContent = state.habit.habitType;
            } else {
                habitCard.style.display = 'none';
            }

            $('agenda-count-badge').textContent = stats.completedCount + ' / ' + stats.blocksCount + ' выполнено' + (stats.skippedCount ? ' · ' + stats.skippedCount + ' проп.' : '');
            var listEl = $('agenda-list');
            listEl.innerHTML = '';

            var visibleBlocks = state.prefs.hideCompleted ? blocks.filter(function (b) { return !b.completed && !b.skipped; }) : blocks;
            var tzNowSched = getClockInTimezone(state.prefs.timezone);
            var isViewingToday = (activeDay === tzNowSched.weekdayCode);
            var nowCurM = Scheduler.timeToMinutes(tzNowSched.time);
            var activeBlockId = null;

            if (isViewingToday) {
                for (var bi = 0; bi < visibleBlocks.length; bi++) {
                    var blk = visibleBlocks[bi];
                    if (blk.completed || blk.skipped) continue;
                    var sM = Scheduler.timeToMinutes(blk.startTime);
                    var eM = Scheduler.timeToMinutes(blk.endTime);
                    if (nowCurM >= sM && nowCurM < eM) {
                        activeBlockId = blk.id;
                        break;
                    }
                }
                if (!activeBlockId) {
                    for (var bj = 0; bj < visibleBlocks.length; bj++) {
                        var blk2 = visibleBlocks[bj];
                        if (blk2.completed || blk2.skipped) continue;
                        if (Scheduler.timeToMinutes(blk2.startTime) >= nowCurM) {
                            activeBlockId = blk2.id;
                            break;
                        }
                    }
                }
            } else {
                for (var bk = 0; bk < visibleBlocks.length; bk++) {
                    if (!visibleBlocks[bk].completed && !visibleBlocks[bk].skipped) {
                        activeBlockId = visibleBlocks[bk].id;
                        break;
                    }
                }
            }

            visibleBlocks.forEach(function (block) {
                var cat = Scheduler.BLOCK_CATEGORIES[block.blockType] || Scheduler.BLOCK_CATEGORIES.other;
                var isNextActive = (block.id === activeBlockId);

                var row = document.createElement('div');
                row.className = 'agenda-item' + (block.completed ? ' completed' : '') + (block.skipped ? ' skipped' : '') + (isNextActive ? ' is-active' : '');

                var timeDiv = document.createElement('div');
                timeDiv.className = 'agenda-time';
                timeDiv.innerHTML = '<span class="agenda-time-start"></span><span class="agenda-time-end"></span>';
                timeDiv.querySelector('.agenda-time-start').textContent = block.startTime;
                timeDiv.querySelector('.agenda-time-end').textContent = block.endTime;

                var railDiv = document.createElement('div');
                railDiv.className = 'agenda-rail';
                railDiv.innerHTML = '<span class="agenda-dot"></span>';

                var bodyDiv = document.createElement('div');
                bodyDiv.className = 'agenda-body';
                var titleDiv = document.createElement('div');
                titleDiv.className = 'agenda-item-title';
                titleDiv.textContent = block.title;

                var metaDiv = document.createElement('div');
                metaDiv.className = 'agenda-meta';
                var metaParts = [cat.label];
                if (block.studyDuration > 0) {
                    metaParts.push(Scheduler.formatMinutesHM(block.studyDuration));
                }
                metaDiv.textContent = metaParts.join(' · ');
                if (block.skipped) {
                    var skipBadge = document.createElement('span');
                    skipBadge.className = 'agenda-skip-badge';
                    skipBadge.textContent = 'Пропущено';
                    metaDiv.appendChild(skipBadge);
                }

                bodyDiv.appendChild(titleDiv);
                bodyDiv.appendChild(metaDiv);

                var actionsDiv = document.createElement('div');
                actionsDiv.className = 'agenda-actions';

                var checkbox = document.createElement('md-checkbox');
                checkbox.checked = !!block.completed;
                checkbox.setAttribute('aria-label', 'Отметить выполненным');
                checkbox.addEventListener('change', function () {
                    block.completed = !!checkbox.checked;
                    if (block.completed) block.skipped = false;
                    saveStateWithCheck();
                    renderScheduleView();
                });

                var skipBtn = document.createElement('md-icon-button');
                skipBtn.type = 'button';
                skipBtn.className = 'agenda-skip-btn' + (block.skipped ? ' is-active' : '');
                skipBtn.setAttribute('aria-label', 'Пропустил');
                skipBtn.title = block.skipped ? 'Отменить пропуск' : 'Пропустил';
                skipBtn.innerHTML = '<svg width="18" height="18" viewBox="0 -960 960 960" fill="currentColor"><path d="M383-480 200-664l56-56 240 240-240 240-56-56 183-184Zm264 0L464-664l56-56 240 240-240 240-56-56 183-184Z"/></svg>';
                skipBtn.addEventListener('click', function () {
                    block.skipped = !block.skipped;
                    if (block.skipped) block.completed = false;
                    saveStateWithCheck();
                    renderScheduleView();
                    showSnackbar(block.skipped ? 'Отмечено как пропущенное' : 'Отметка пропуска снята');
                });

                var delBtn = document.createElement('md-icon-button');
                delBtn.type = 'button';
                delBtn.setAttribute('aria-label', 'Удалить этап');
                delBtn.innerHTML = '<svg width="18" height="18" viewBox="0 -960 960 960" fill="currentColor"><path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z"/></svg>';
                delBtn.addEventListener('click', function () {
                    state.schedule[activeDay] = state.schedule[activeDay].filter(function (item) {
                        return item.id !== block.id;
                    });
                    saveStateWithCheck();
                    renderScheduleView();
                    showSnackbar('Этап удалён');
                });

                actionsDiv.appendChild(checkbox);
                actionsDiv.appendChild(skipBtn);
                actionsDiv.appendChild(delBtn);

                row.appendChild(timeDiv);
                row.appendChild(railDiv);
                row.appendChild(bodyDiv);
                row.appendChild(actionsDiv);
                listEl.appendChild(row);
            });
        }

        // Этап: страница аналитики и график за неделю
        function getCssVar(name) {
            return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
        }

        function renderAnalyticsProgress(allSorted) {
            var listEl = $('an-progress-list');
            var spanEl = $('an-progress-span');
            if (!listEl || !allSorted.length) return;

            var first = allSorted[0];
            var latest = allSorted[allSorted.length - 1];
            var hasHistory = allSorted.length >= 2;
            if (spanEl) {
                spanEl.textContent = hasHistory ? ('С ' + first.date.slice(5) + ' по ' + latest.date.slice(5)) : 'День 1 · отсчёт';
            }

            var firstMoodPct = Math.min(100, Math.max(0, Math.round(first.moodScore || 50)));
            var latestMoodPct = Math.min(100, Math.max(0, Math.round(latest.moodScore || 50)));

            function fmtDelta(diff, suffix, day1Hint) {
                if (!hasHistory) return day1Hint;
                var rounded = Math.round(diff * 10) / 10;
                if (rounded > 0) return '+' + rounded + suffix + ' с начала';
                if (rounded < 0) return rounded + suffix + ' с начала';
                return 'Без изменений';
            }

            function deltaClass(diff) {
                if (!hasHistory) return '';
                if (diff > 0.1) return ' is-up';
                if (diff < -0.1) return ' is-down';
                return '';
            }

            var items = [
                {
                    label: 'Сон: ' + latest.sleepHours.toFixed(1) + ' ч',
                    delta: fmtDelta(latest.sleepHours - first.sleepHours, ' ч', 'Цель: 8–9 ч'),
                    cls: deltaClass(latest.sleepHours - first.sleepHours),
                    pct: Math.min(100, Math.max(8, Math.round((latest.sleepHours / 9.0) * 100))),
                    fillCls: 'is-sleep'
                },
                {
                    label: 'Запас сил: ' + Math.round(latest.resourceIndex) + '%',
                    delta: fmtDelta(latest.resourceIndex - first.resourceIndex, '%', 'Точка отсчёта'),
                    cls: deltaClass(latest.resourceIndex - first.resourceIndex),
                    pct: Math.min(100, Math.max(8, Math.round(latest.resourceIndex))),
                    fillCls: ''
                },
                {
                    label: 'Настроение: ' + latestMoodPct + '%',
                    delta: fmtDelta(latestMoodPct - firstMoodPct, '%', 'Точка отсчёта'),
                    cls: deltaClass(latestMoodPct - firstMoodPct),
                    pct: Math.min(100, Math.max(8, latestMoodPct)),
                    fillCls: 'is-mood'
                }
            ];

            listEl.innerHTML = '';
            items.forEach(function (it) {
                var row = document.createElement('div');
                row.className = 'an-progress-row';
                row.innerHTML =
                    '<div class="an-progress-head">' +
                    '  <span class="an-progress-label"></span>' +
                    '  <span class="an-progress-delta' + it.cls + '"></span>' +
                    '</div>' +
                    '<div class="an-progress-track"><div class="an-progress-fill ' + it.fillCls + '" style="width:' + it.pct + '%"></div></div>';
                row.querySelector('.an-progress-label').textContent = it.label;
                row.querySelector('.an-progress-delta').textContent = it.delta;
                listEl.appendChild(row);
            });
        }

        function renderAnalyticsChart() {
            var canvasSleep = $('trend-chart-canvas');
            var canvasMood = $('mood-chart-canvas');
            var day1Card = $('analytics-day1-card');
            var chartsWrap = $('analytics-charts-wrap');

            var allSorted = state.checkins.slice().sort(function (a, b) {
                return a.date.localeCompare(b.date);
            });

            renderAnalyticsProgress(allSorted);

            if (trendChart) {
                trendChart.destroy();
                trendChart = null;
            }
            if (moodChart) {
                moodChart.destroy();
                moodChart = null;
            }

            if (!allSorted.length) return;

            if (allSorted.length < 2) {
                if (day1Card) day1Card.style.display = 'flex';
                if (chartsWrap) chartsWrap.style.display = 'none';
                return;
            }

            if (day1Card) day1Card.style.display = 'none';
            if (chartsWrap) chartsWrap.style.display = 'block';

            if (!canvasSleep || typeof global.Chart === 'undefined') return;
            var sorted = allSorted.slice(-30);

            var primaryColor = getCssVar('--md-sys-color-primary') || '#3B5BA9';
            var secondaryColor = getCssVar('--md-sys-color-secondary') || '#575E71';
            var tertiaryColor = getCssVar('--md-sys-color-tertiary') || '#236B48';
            var textVar = getCssVar('--md-sys-color-on-surface-variant') || '#44464F';
            var gridColor = getCssVar('--md-sys-color-outline-variant') || '#C5C6D0';

            trendChart = new global.Chart(canvasSleep, {
                type: 'line',
                data: {
                    labels: sorted.map(function (c) { return c.date.slice(5); }),
                    datasets: [
                        {
                            label: 'Сон (ч)',
                            data: sorted.map(function (c) { return c.sleepHours; }),
                            borderColor: tertiaryColor,
                            backgroundColor: tertiaryColor + '22',
                            fill: true,
                            tension: 0.28,
                            borderWidth: 2.5,
                            pointRadius: 4
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'top',
                            align: 'end',
                            labels: {
                                color: textVar,
                                boxWidth: 12,
                                font: { family: "'Grach', 'Golos Text', sans-serif", size: 12 }
                            }
                        }
                    },
                    scales: {
                        x: { grid: { display: false }, ticks: { color: textVar, font: { size: 11 } } },
                        y: { min: 0, max: 12, grid: { color: gridColor + '55' }, ticks: { color: textVar, font: { size: 11 } } }
                    }
                }
            });

            if (canvasMood) {
                moodChart = new global.Chart(canvasMood, {
                    type: 'line',
                    data: {
                        labels: sorted.map(function (c) { return c.date.slice(5); }),
                        datasets: [
                            {
                                label: 'Запас сил (%)',
                                data: sorted.map(function (c) { return Math.round(c.resourceIndex); }),
                                borderColor: primaryColor,
                                backgroundColor: primaryColor + '20',
                                fill: true,
                                tension: 0.28,
                                borderWidth: 2.5,
                                pointRadius: 4
                            },
                            {
                                label: 'Настроение (%)',
                                data: sorted.map(function (c) { return Math.min(100, Math.max(0, Math.round(c.moodScore || 50))); }),
                                borderColor: secondaryColor,
                                backgroundColor: 'transparent',
                                borderDash: [5, 5],
                                tension: 0.25,
                                borderWidth: 2,
                                pointRadius: 3.5
                            }
                        ]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: {
                                position: 'top',
                                align: 'end',
                                labels: {
                                    color: textVar,
                                    boxWidth: 12,
                                    font: { family: "'Grach', 'Golos Text', sans-serif", size: 12 }
                                }
                            }
                        },
                        scales: {
                            x: { grid: { display: false }, ticks: { color: textVar, font: { size: 11 } } },
                            y: { min: 0, max: 100, grid: { color: gridColor + '55' }, ticks: { color: textVar, font: { size: 11 } } }
                        }
                    }
                });
            }
        }

        function renderAnalyticsView() {
            var report = Advisor.generateWeeklyAnalysis(state, Scheduler);
            var hasData = !!report.summaryMetrics;

            $('analytics-data-wrap').style.display = hasData ? 'block' : 'none';
            $('analytics-empty-card').style.display = hasData ? 'none' : 'block';

            if (hasData) {
                var m = report.summaryMetrics;
                $('an-days-badge').textContent = m.days + ' дн. наблюдений';
                $('an-avg-r').textContent = m.avgR + '%';
                $('an-avg-sleep').textContent = m.avgSleep + ' ч';
                $('an-completion').textContent = m.completedBlocks + ' / ' + m.totalBlocks;

                var listEl = $('analytics-findings-list');
                listEl.innerHTML = '';
                report.findings.forEach(function (f) {
                    var item = document.createElement('div');
                    item.className = 'advisor-item ' + (f.level || 'info');
                    item.innerHTML = '<div class="advisor-item-title"></div><div class="advisor-item-body"></div>';
                    item.querySelector('.advisor-item-title').textContent = f.title;
                    item.querySelector('.advisor-item-body').textContent = f.body;
                    listEl.appendChild(item);
                });

                renderAnalyticsChart();
            }
        }

        $('btn-load-demo').addEventListener('click', function () {
            loadDemoWeekAndRefresh(false);
        });
        if ($('btn-load-demo-day1')) {
            $('btn-load-demo-day1').addEventListener('click', function () {
                loadDemoWeekAndRefresh(false);
            });
        }

        function loadDemoWeekAndRefresh(switchToSchedule) {
            state = Storage.seedDemoData(state, Scheduler);
            syncWizardFromState();
            if (switchToSchedule) {
                wizardOpen = false;
                renderScheduleView();
            } else {
                renderAnalyticsView();
            }
            showSnackbar('Пример учебной недели загружен');
        }

        $('btn-load-demo-empty').addEventListener('click', function () {
            loadDemoWeekAndRefresh(false);
        });

        var quickDemoBtn = $('btn-quick-demo');
        if (quickDemoBtn) {
            quickDemoBtn.addEventListener('click', function () {
                loadDemoWeekAndRefresh(true);
            });
        }

        $('btn-export-json').addEventListener('click', function () {
            var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
            var url = URL.createObjectURL(blob);
            var a = document.createElement('a');
            a.href = url;
            a.download = 'restudy-backup-' + Scheduler.getTodayIso() + '.json';
            a.click();
            URL.revokeObjectURL(url);
            showSnackbar('Резервная копия JSON скачана');
        });

        $('btn-import-json').addEventListener('click', function () {
            $('import-json-input').click();
        });

        $('import-json-input').addEventListener('change', function (e) {
            var file = e.target.files[0];
            if (!file) return;
            var reader = new FileReader();
            reader.onload = function () {
                try {
                    var parsed = JSON.parse(reader.result);
                    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || !Array.isArray(parsed.checkins) || !parsed.schedule || typeof parsed.schedule !== 'object') {
                        showSnackbar('Неверный формат файла резервной копии');
                        return;
                    }
                    var validCheckins = parsed.checkins.every(function (c) {
                        return c && typeof c === 'object' && typeof c.date === 'string' && typeof c.resourceIndex === 'number';
                    });
                    if (!validCheckins) {
                        showSnackbar('В файле повреждены записи чек-инов');
                        return;
                    }
                    if (!Storage.saveState(parsed)) {
                        showSnackbar('Не удалось сохранить импортированные данные');
                        return;
                    }
                    state = Storage.loadState();
                    applyPrefs();
                    renderAnalyticsView();
                    showSnackbar('Данные успешно импортированы');
                } catch (err) {
                    showSnackbar('Ошибка чтения JSON файла');
                }
            };
            reader.readAsText(file);
            e.target.value = '';
        });

        $('btn-reset-all').addEventListener('click', function () {
            openConfirmDialog('Удалить все локальные данные?', 'Чек-ины, расписание и настройки будут полностью сброшены.', function () {
                state = Storage.clearAllData();
                applyPrefs();
                renderAnalyticsView();
                showSnackbar('Все локальные данные удалены');
            });
        });

        // Этап: страница советов и калькулятор сна
        function updateWhatIf() {
            var bed = $('sim-bed').value;
            var wake = $('sim-wake').value;
            var mood = $('sim-mood').value || 'calm';
            var hrs = Scheduler.calculateSleepHours(bed, wake);
            var latest = getTodayCheckin() || getLatestCheckin();
            var triggers = (latest && Array.isArray(latest.stressTriggers)) ? latest.stressTriggers : [];
            var stuffy = latest ? !!latest.stuffyRoom : false;
            var simAlertness = (hrs >= 8.0 && mood === 'energized') ? 5 : (hrs >= 7.5 ? 4 : (hrs >= 6.0 ? 3 : 2));
            var calc = Scheduler.calculateResourceIndex(hrs, simAlertness, mood, triggers, stuffy);
            var suffix = (triggers.length || stuffy) ? ' (с учётом факторов дня)' : '';
            $('sim-result').textContent = 'Сон ' + hrs.toFixed(1) + ' ч: прогноз сил ' + Math.round(calc.resourceIndex) + '% (' + Scheduler.getModeLabel(calc.mode) + ')' + suffix;
        }

        function appendQaBubble(role, text) {
            var feed = $('qa-feed');
            var div = document.createElement('div');
            div.className = 'qa-bubble ' + role;
            div.textContent = text;
            feed.appendChild(div);
            feed.scrollTop = feed.scrollHeight;
        }

        function handleAdvisorQuestion(questionText) {
            var q = (questionText || '').trim();
            if (!q) return;
            appendQaBubble('user', q);
            var checkin = getTodayCheckin() || getLatestCheckin();
            var blocks = state.schedule[activeDay] || [];
            var answer = Advisor.answerAlgorithmicQuery(q, checkin, blocks, state.habit, Scheduler);
            appendQaBubble('bot', answer);
        }

        function renderAdvisorView() {
            var checkin = getTodayCheckin() || getLatestCheckin();
            var blocks = state.schedule[activeDay] || [];
            var tips = Advisor.generateDailyAdvice(checkin, blocks, state.habit, Scheduler);

            var listEl = $('advisor-daily-list');
            listEl.innerHTML = '';
            tips.forEach(function (tip) {
                var el = document.createElement('div');
                el.className = 'advisor-item ' + (tip.level || 'info');
                el.innerHTML = '<div class="advisor-item-title"></div><div class="advisor-item-body"></div>';
                el.querySelector('.advisor-item-title').textContent = tip.title;
                el.querySelector('.advisor-item-body').textContent = tip.body;
                listEl.appendChild(el);
            });

            updateWhatIf();
        }

        $('sim-bed-btn').addEventListener('click', function () {
            clockPicker.open($('sim-bed').value, 'Прогноз: отбой', 'sleep_start', function (val) {
                $('sim-bed').value = val;
                $('sim-bed-display').textContent = val;
                updateWhatIf();
            });
        });

        $('sim-wake-btn').addEventListener('click', function () {
            clockPicker.open($('sim-wake').value, 'Прогноз: подъём', 'sleep_end', function (val) {
                $('sim-wake').value = val;
                $('sim-wake-display').textContent = val;
                updateWhatIf();
            });
        });

        $('sim-mood').addEventListener('change', updateWhatIf);

        document.querySelectorAll('#advisor-topic-chips md-assist-chip').forEach(function (chip) {
            chip.addEventListener('click', function () {
                handleAdvisorQuestion(chip.dataset.q);
            });
        });

        $('qa-form').addEventListener('submit', function (e) {
            e.preventDefault();
            var inp = $('qa-input');
            handleAdvisorQuestion(inp.value);
            inp.value = '';
        });

        $('btn-habit-to-advisor').addEventListener('click', function () {
            switchTab('advisor');
            handleAdvisorQuestion('Как убрать залипание и привычки?');
            setTimeout(function () {
                var target = $('qa-form') || $('qa-feed');
                if (target && target.scrollIntoView) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }, 80);
        });

        // Кнопки подтверждения сброса данных
        $('confirm-cancel-btn').addEventListener('click', function () {
            pendingConfirmAction = null;
            closeDialog($('confirm-md-dialog'));
        });
        $('confirm-ok-btn').addEventListener('click', function () {
            if (typeof pendingConfirmAction === 'function') pendingConfirmAction();
            pendingConfirmAction = null;
            closeDialog($('confirm-md-dialog'));
        });

        // Мини-обучение при первом запуске
        var TOUR_STEPS = [
            {
                title: 'Утренний чек-ин',
                text: 'Каждый день приложение сначала открывает чек-ин: укажи время сна, бодрость, настроение и была ли духота в комнате. Как только сохранишь, дальше весь день будет открываться сразу расписание.',
                icon: '<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.4M12 19.6V22M4.93 4.93l1.7 1.7M17.37 17.37l1.7 1.7M2 12h2.4M19.6 12H22M4.93 19.07l1.7-1.7M17.37 6.63l1.7-1.7" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>'
            },
            {
                title: 'Расписание по дням',
                text: 'На вкладке «Расписание» нажимай «Перенастроить» и задавай уроки, перемены, секции и домашку под конкретный день недели. Галочками можно сразу применить эти же настройки на другие дни.',
                icon: '<svg width="28" height="28" viewBox="0 -960 960 960" fill="currentColor"><path d="M200-80q-33 0-56.5-23.5T120-160v-560q0-33 23.5-56.5T200-800h40v-80h80v80h320v-80h80v80h40q33 0 56.5 23.5T840-720v560q0 33-23.5 56.5T760-80H200Zm0-80h560v-400H200v400Z"/></svg>'
            },
            {
                title: 'Отметки и уведомления',
                text: 'Отмечай готовые дела галочкой, а если что-то пропустил, нажимай на двойную стрелку >>. В настройках (шестерёнка сверху) можно сменить тему, шрифт и включить уведомления.',
                icon: '<svg width="28" height="28" viewBox="0 -960 960 960" fill="currentColor"><path d="M383-480 200-664l56-56 240 240-240 240-56-56 183-184Zm264 0L464-664l56-56 240 240-240 240-56-56 183-184Z"/></svg>'
            },
            {
                title: 'Аналитика и советы',
                text: 'В «Аналитике» виден график сна и сил за неделю, а в «Советах» ждут подсказки под твоё состояние, проветривание комнаты и калькулятор сна.',
                icon: '<svg width="28" height="28" viewBox="0 -960 960 960" fill="currentColor"><path d="M160-160v-320h160v320H160Zm240 0v-640h160v640H400Zm240 0v-440h160v440H640Z"/></svg>'
            }
        ];
        var tourIdx = 0;

        var tourAnimating = false;

        function ensureTourDots() {
            var dotsEl = $('tour-dots');
            if (!dotsEl || dotsEl.children.length === TOUR_STEPS.length) return;
            dotsEl.innerHTML = '';
            TOUR_STEPS.forEach(function (_, idx) {
                var d = document.createElement('span');
                d.className = 'tour-dot' + (idx === tourIdx ? ' active' : '');
                dotsEl.appendChild(d);
            });
        }

        function applyTourContent() {
            var s = TOUR_STEPS[tourIdx] || TOUR_STEPS[0];
            $('tour-step-badge').textContent = (tourIdx + 1) + ' / ' + TOUR_STEPS.length;
            $('tour-title').textContent = s.title;
            $('tour-icon-wrap').innerHTML = s.icon;
            $('tour-text').textContent = s.text;
            $('tour-next-btn').textContent = (tourIdx === TOUR_STEPS.length - 1) ? 'Понятно' : 'Далее';
            ensureTourDots();
            var dots = $('tour-dots').children;
            for (var i = 0; i < dots.length; i++) {
                dots[i].classList.toggle('active', i === tourIdx);
            }
        }

        function renderTourStep(animateSlide) {
            var slideEl = $('tour-slide');
            if (!animateSlide || !slideEl) {
                applyTourContent();
                return;
            }
            if (tourAnimating) return;
            tourAnimating = true;
            slideEl.classList.add('is-leaving-left');
            setTimeout(function () {
                applyTourContent();
                slideEl.classList.remove('is-leaving-left');
                slideEl.classList.add('is-entering-right');
                void slideEl.offsetWidth;
                slideEl.classList.remove('is-entering-right');
                setTimeout(function () {
                    tourAnimating = false;
                }, 260);
            }, 170);
        }

        function openOnboardingTour() {
            tourIdx = 0;
            tourAnimating = false;
            var slideEl = $('tour-slide');
            if (slideEl) slideEl.classList.remove('is-leaving-left', 'is-entering-right');
            renderTourStep(false);
            openDialog($('onboarding-tour-dialog'));
        }

        function finishOnboardingTour() {
            state.prefs.onboardingDone = true;
            saveStateWithCheck();
            closeDialog($('onboarding-tour-dialog'));
        }

        if ($('tour-skip-btn')) {
            $('tour-skip-btn').addEventListener('click', finishOnboardingTour);
        }
        if ($('tour-next-btn')) {
            $('tour-next-btn').addEventListener('click', function () {
                if (tourAnimating) return;
                if (tourIdx < TOUR_STEPS.length - 1) {
                    tourIdx += 1;
                    renderTourStep(true);
                } else {
                    finishOnboardingTour();
                }
            });
        }
        if ($('settings-tour-btn')) {
            $('settings-tour-btn').addEventListener('click', function () {
                closeDialog($('settings-md-dialog'));
                openOnboardingTour();
            });
        }

        // Запуск приложения при открытии страницы
        applyPrefs();
        tickClock();
        switchTab(getTodayCheckin() ? 'schedule' : 'checkin');
        if (!state.prefs.onboardingDone) {
            setTimeout(openOnboardingTour, 350);
        }
    });
})(window);
