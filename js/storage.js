/* Шаг 1: сохранение всех данных в память браузера (localStorage) */

(function (global) {
    'use strict';

    var STORAGE_KEY = 'restudy_m3_state_v1';
    var PREFS_KEY = 'restudy_m3_prefs_v1';
    var memoryFallback = null;

    function createDefaultState() {
        return {
            version: 1,
            checkins: [],
            schedule: {
                mon: [], tue: [], wed: [], thu: [], fri: [], sat: [], sun: []
            },
            habit: {
                hasHabit: true,
                habitType: 'Телефон / соцсети / короткие видео',
                habitDurationMinutes: 60
            },
            wizard: {
                hasSchool: true,
                schoolStart: '08:30',
                schoolEnd: '14:30',
                lessonsCount: 6,
                breakIsFixed: true,
                fixedBreakMin: 10,
                hasClubs: false,
                clubs: [{ name: '', start: '16:00', end: '17:30' }],
                hwTotalMinutes: 90
            },
            wizardByDay: {
                mon: { hasSchool: true, schoolStart: '08:30', schoolEnd: '14:30', lessonsCount: 6, breakIsFixed: true, fixedBreakMin: 10, hasClubs: false, clubs: [{ name: '', start: '16:00', end: '17:30' }], hwTotalMinutes: 90 },
                tue: { hasSchool: true, schoolStart: '08:30', schoolEnd: '14:30', lessonsCount: 6, breakIsFixed: true, fixedBreakMin: 10, hasClubs: false, clubs: [{ name: '', start: '16:00', end: '17:30' }], hwTotalMinutes: 90 },
                wed: { hasSchool: true, schoolStart: '08:30', schoolEnd: '14:30', lessonsCount: 6, breakIsFixed: true, fixedBreakMin: 10, hasClubs: false, clubs: [{ name: '', start: '16:00', end: '17:30' }], hwTotalMinutes: 90 },
                thu: { hasSchool: true, schoolStart: '08:30', schoolEnd: '14:30', lessonsCount: 6, breakIsFixed: true, fixedBreakMin: 10, hasClubs: false, clubs: [{ name: '', start: '16:00', end: '17:30' }], hwTotalMinutes: 90 },
                fri: { hasSchool: true, schoolStart: '08:30', schoolEnd: '14:30', lessonsCount: 6, breakIsFixed: true, fixedBreakMin: 10, hasClubs: false, clubs: [{ name: '', start: '16:00', end: '17:30' }], hwTotalMinutes: 90 },
                sat: { hasSchool: false, schoolStart: '08:30', schoolEnd: '14:30', lessonsCount: 6, breakIsFixed: true, fixedBreakMin: 10, hasClubs: false, clubs: [{ name: '', start: '16:00', end: '17:30' }], hwTotalMinutes: 60 },
                sun: { hasSchool: false, schoolStart: '08:30', schoolEnd: '14:30', lessonsCount: 6, breakIsFixed: true, fixedBreakMin: 10, hasClubs: false, clubs: [{ name: '', start: '16:00', end: '17:30' }], hwTotalMinutes: 60 }
            },
            prefs: {
                seed: 'indigo',
                mode: 'light',
                timezone: 'Europe/Moscow',
                fontFamily: 'system',
                hideCompleted: false,
                showHabitCard: true,
                notificationsEnabled: false,
                onboardingDone: false
            }
        };
    }

    function normalizeState(raw) {
        var base = createDefaultState();
        if (!raw || typeof raw !== 'object') return base;

        if (Array.isArray(raw.checkins)) base.checkins = raw.checkins;
        if (raw.schedule && typeof raw.schedule === 'object') {
            ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].forEach(function (d) {
                if (Array.isArray(raw.schedule[d])) {
                    base.schedule[d] = raw.schedule[d];
                }
            });
        }
        if (raw.habit && typeof raw.habit === 'object') {
            base.habit = Object.assign(base.habit, raw.habit);
        }
        if (raw.wizard && typeof raw.wizard === 'object') {
            base.wizard = Object.assign(base.wizard, raw.wizard);
        }
        ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].forEach(function (d) {
            if (raw.wizardByDay && raw.wizardByDay[d] && typeof raw.wizardByDay[d] === 'object') {
                base.wizardByDay[d] = Object.assign({}, base.wizardByDay[d], raw.wizardByDay[d]);
            } else if (raw.wizard && typeof raw.wizard === 'object') {
                base.wizardByDay[d] = Object.assign({}, base.wizardByDay[d], raw.wizard);
                if (d === 'sat' || d === 'sun') {
                    base.wizardByDay[d].hasSchool = false;
                }
            }
        });
        if (raw.prefs && typeof raw.prefs === 'object') {
            base.prefs = Object.assign(base.prefs, raw.prefs);
        }
        return base;
    }

    function loadState() {
        try {
            var raw = global.localStorage.getItem(STORAGE_KEY);
            if (!raw) {
                var init = createDefaultState();
                memoryFallback = init;
                return init;
            }
            var parsed = JSON.parse(raw);
            var normalized = normalizeState(parsed);
            try {
                var rawPrefs = global.localStorage.getItem(PREFS_KEY);
                if (rawPrefs) {
                    var parsedPrefs = JSON.parse(rawPrefs);
                    if (parsedPrefs && typeof parsedPrefs === 'object') {
                        normalized.prefs = Object.assign(normalized.prefs, parsedPrefs);
                    }
                }
            } catch (e) {}
            memoryFallback = normalized;
            return normalized;
        } catch (err) {
            return memoryFallback ? normalizeState(memoryFallback) : createDefaultState();
        }
    }

    function saveState(state) {
        var normalized = normalizeState(state);
        memoryFallback = normalized;
        try {
            global.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
            global.localStorage.setItem(PREFS_KEY, JSON.stringify(normalized.prefs));
            return true;
        } catch (err) {
            return false;
        }
    }

    function clearAllData() {
        var prevPrefs = memoryFallback && memoryFallback.prefs ? Object.assign({}, memoryFallback.prefs) : null;
        try {
            var rawPrefs = global.localStorage.getItem(PREFS_KEY);
            if (!prevPrefs && rawPrefs) prevPrefs = JSON.parse(rawPrefs);
        } catch (e) {}
        var fresh = createDefaultState();
        if (prevPrefs) fresh.prefs = Object.assign(fresh.prefs, prevPrefs);
        saveState(fresh);
        return fresh;
    }

    function buildDemoCheckins(scheduler) {
        var history = [
            [6, '23:00', '07:30', 5, 'energized', []],
            [5, '23:30', '07:00', 4, 'calm', ['bad_grade']],
            [4, '00:30', '06:30', 2, 'anxious', ['overload', 'sleep_debt']],
            [3, '23:15', '07:15', 4, 'calm', []],
            [2, '01:00', '06:30', 1, 'anxious', ['exam', 'overload']],
            [1, '23:00', '08:00', 4, 'calm', ['exam']]
        ];

        var now = new Date();
        return history.map(function (row) {
            var d = new Date(now);
            d.setDate(d.getDate() - row[0]);
            var isoDate = d.toISOString().slice(0, 10);
            var sleepHours = scheduler.calculateSleepHours(row[1], row[2]);
            var calc = scheduler.calculateResourceIndex(sleepHours, row[3], row[4], row[5]);
            return {
                date: isoDate,
                sleepStart: row[1],
                sleepEnd: row[2],
                sleepHours: sleepHours,
                alertness: row[3],
                mood: row[4],
                stressTriggers: row[5],
                sleepScore: calc.sleepScore,
                moodScore: calc.moodScore,
                stressScore: calc.stressScore,
                resourceIndex: calc.resourceIndex,
                mode: calc.mode,
                createdAt: new Date().toISOString()
            };
        });
    }

    function seedDemoData(state, scheduler) {
        var next = normalizeState(state);
        next.checkins = buildDemoCheckins(scheduler);
        var latest = next.checkins[next.checkins.length - 1];
        var mode = latest ? latest.mode : 'base';

        ['mon', 'tue', 'wed', 'thu', 'fri'].forEach(function (day) {
            var dw = (next.wizardByDay && next.wizardByDay[day]) || next.wizard;
            var res = scheduler.buildScheduleFromWizard({
                hasSchool: dw.hasSchool !== false,
                schoolStart: next.wizard.schoolStart,
                schoolEnd: next.wizard.schoolEnd,
                lessonsCount: next.wizard.lessonsCount,
                breakIsFixed: next.wizard.breakIsFixed,
                fixedBreakMin: next.wizard.fixedBreakMin,
                clubs: next.wizard.hasClubs ? next.wizard.clubs : [],
                hwTotalMinutes: next.wizard.hwTotalMinutes,
                mode: mode,
                dayOfWeek: day
            });
            next.schedule[day] = res.blocks;
        });

        saveState(next);
        return next;
    }

    global.RestudyStorage = {
        loadState: loadState,
        saveState: saveState,
        clearAllData: clearAllData,
        seedDemoData: seedDemoData,
        createDefaultState: createDefaultState
    };
})(window);
