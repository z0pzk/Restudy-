/* Шаг 2: расчёт запаса сил и сборка расписания на день */

(function (global) {
    'use strict';

    var TRIGGER_WEIGHTS = {
        exam: 25,
        conflict: 20,
        bad_grade: 15,
        overload: 20,
        health: 15,
        family: 15,
        sleep_debt: 10,
        other: 10
    };

    var TRIGGER_LABELS = {
        exam: 'Контрольная / Экзамен',
        conflict: 'Конфликт со сверстниками или учителями',
        bad_grade: 'Неудачная оценка',
        overload: 'Перегруз кружками и секциями',
        health: 'Плохое самочувствие',
        family: 'Семейное напряжение',
        sleep_debt: 'Хронический недосып',
        other: 'Другой источник стресса'
    };

    var MOOD_LABELS = {
        energized: 'Полон сил',
        calm: 'Спокоен',
        anxious: 'Тревожен',
        depressed: 'Подавлен'
    };

    var MOOD_SCORES = {
        energized: 100,
        calm: 75,
        anxious: 35,
        depressed: 20
    };

    var BLOCK_CATEGORIES = {
        school: { label: 'Школа', badgeClass: 'm3-badge-primary' },
        homework: { label: 'Домашнее задание', badgeClass: 'm3-badge' },
        club: { label: 'Секция / Кружок', badgeClass: 'm3-badge-tertiary' },
        rest: { label: 'Перерыв и обед', badgeClass: 'm3-badge-warning' },
        sleep_prep: { label: 'Подготовка ко сну', badgeClass: 'm3-badge' },
        other: { label: 'Другое', badgeClass: 'm3-badge' }
    };

    var DAYS_MAP = {
        mon: 'Понедельник',
        tue: 'Вторник',
        wed: 'Среда',
        thu: 'Четверг',
        fri: 'Пятница',
        sat: 'Суббота',
        sun: 'Воскресенье'
    };

    var DAYS_LIST = [
        ['mon', 'Пн'],
        ['tue', 'Вт'],
        ['wed', 'Ср'],
        ['thu', 'Чт'],
        ['fri', 'Пт'],
        ['sat', 'Сб'],
        ['sun', 'Вс']
    ];

    var WEEKDAY_CODES = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

    function getTodayIso() {
        var d = new Date();
        var y = d.getFullYear();
        var m = String(d.getMonth() + 1).padStart(2, '0');
        var day = String(d.getDate()).padStart(2, '0');
        return y + '-' + m + '-' + day;
    }

    function getTodayWeekdayCode() {
        var jsDay = new Date().getDay(); // 0 - воскресенье, 6 - суббота
        var idx = (jsDay + 6) % 7;
        return WEEKDAY_CODES[idx];
    }

    function timeToMinutes(timeStr) {
        if (!timeStr || typeof timeStr !== 'string' || timeStr.indexOf(':') === -1) return 0;
        var parts = timeStr.split(':');
        var h = parseInt(parts[0], 10);
        var m = parseInt(parts[1], 10);
        if (isNaN(h) || isNaN(m)) return 0;
        return (h % 24) * 60 + (m % 60);
    }

    function minutesToTime(minutes) {
        var total = ((Math.round(minutes) % 1440) + 1440) % 1440;
        var h = Math.floor(total / 60);
        var m = total % 60;
        return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
    }

    function calculateSleepHours(sleepStart, sleepEnd) {
        var s = timeToMinutes(sleepStart);
        var e = timeToMinutes(sleepEnd);
        var diff = e - s;
        if (diff <= 0) {
            diff += 1440;
        }
        return Math.round((diff / 60) * 100) / 100;
    }

    function calculateResourceIndex(sleepHours, alertness, mood, stressTriggers, stuffyRoom) {
        var sleepRatio = Math.min(sleepHours / 8.0, 1.2);
        var sleepScore = Math.min(100.0, sleepRatio * 60.0 + Number(alertness) * 8.0);
        if (stuffyRoom) {
            sleepScore = Math.max(0.0, sleepScore - 12.0);
        }
        var moodScore = Number(MOOD_SCORES[mood] !== undefined ? MOOD_SCORES[mood] : 50);

        var rawStress = (stressTriggers || []).reduce(function (acc, key) {
            return acc + (TRIGGER_WEIGHTS[key] || 10);
        }, 0);
        var stressScore = Math.min(100.0, rawStress);

        var R = 0.45 * sleepScore + 0.35 * moodScore + 0.20 * (100.0 - stressScore);
        R = Math.max(0.0, Math.min(100.0, R));

        var mode = 'base';
        if (R > 75) mode = 'peak';
        else if (R < 40) mode = 'gentle';

        return {
            sleepScore: Math.round(sleepScore * 10) / 10,
            moodScore: Math.round(moodScore * 10) / 10,
            stressScore: Math.round(stressScore * 10) / 10,
            resourceIndex: Math.round(R * 10) / 10,
            mode: mode
        };
    }

    function getModeLabel(mode) {
        var labels = {
            peak: 'Пиковый режим',
            base: 'Базовый режим',
            gentle: 'Щадящий режим (Анти-выгорание)'
        };
        return labels[mode] || 'Базовый режим';
    }

    function getModeDescription(mode) {
        var descriptions = {
            peak: 'Запас сил высокий (>75%). Хватит на сложные темы и контрольные: подходы по 45 мин, перерыв 10 мин.',
            base: 'Нормальный запас сил (40–75%). Спокойный темп: подходы по 30 мин, перерыв 10 мин.',
            gentle: 'Сниженный ресурс (<40%). Короткие подходы по 20 мин / перерыв 15 мин и ранний отбой до 22:00.'
        };
        return descriptions[mode] || descriptions.base;
    }

    function createBlockId() {
        return 'blk_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
    }

    function estimateSchoolBreaks(schoolStart, schoolEnd, lessonsCount) {
        var sStartM = timeToMinutes(schoolStart || '08:30');
        var sEndM = timeToMinutes(schoolEnd || '14:30');
        var lessons = Math.max(1, parseInt(lessonsCount, 10) || 6);
        var schoolDur = sEndM - sStartM;
        if (schoolDur <= 0) schoolDur = lessons * 55;

        var breaksCount = Math.max(0, lessons - 1);
        if (breaksCount === 0) {
            return { lessonMin: Math.min(45, schoolDur), avgBreakMin: 0, breaksCount: 0, totalBreaksM: 0, pureLessonsM: schoolDur };
        }

        var lessonMin = 45;
        if (schoolDur - lessons * 45 < breaksCount * 5) {
            if (schoolDur - lessons * 40 >= breaksCount * 5) lessonMin = 40;
            else if (schoolDur - lessons * 35 >= breaksCount * 5) lessonMin = 35;
            else lessonMin = Math.max(25, Math.floor((schoolDur * 0.78) / lessons));
        }

        var pureLessonsM = Math.min(schoolDur - breaksCount * 5, lessons * lessonMin);
        if (pureLessonsM < lessons * 20) pureLessonsM = Math.round(schoolDur * 0.78);
        var totalBreaksM = Math.max(0, schoolDur - pureLessonsM);
        var avgBreakMin = Math.max(5, Math.round(totalBreaksM / breaksCount));

        return {
            lessonMin: lessonMin,
            avgBreakMin: avgBreakMin,
            breaksCount: breaksCount,
            totalBreaksM: totalBreaksM,
            pureLessonsM: pureLessonsM
        };
    }

    function buildScheduleFromWizard(opts) {
        var blocks = [];
        var hasSchool = opts.hasSchool !== false;
        var currM = timeToMinutes('10:30');

        if (hasSchool) {
            var sStartM = timeToMinutes(opts.schoolStart || '08:30');
            var sEndM = timeToMinutes(opts.schoolEnd || '14:30');
            var lessonsCount = Math.max(1, parseInt(opts.lessonsCount, 10) || 6);
            if (sEndM <= sStartM) {
                sEndM = sStartM + lessonsCount * 55;
            }

            var schoolDur = sEndM - sStartM;
            var est = estimateSchoolBreaks(opts.schoolStart, opts.schoolEnd, lessonsCount);
            var schoolBreakM = est.totalBreaksM;
            var breakDesc = '';
            if (opts.breakIsFixed) {
                var fBreak = Math.max(5, parseInt(opts.fixedBreakMin, 10) || est.avgBreakMin || 10);
                schoolBreakM = Math.min(Math.max(0, schoolDur - lessonsCount * 25), est.breaksCount * fBreak);
                breakDesc = 'перемены по ' + fBreak + ' мин';
            } else {
                breakDesc = 'перемены ~' + est.avgBreakMin + ' мин';
            }
            var schoolStudyM = Math.max(0, schoolDur - schoolBreakM);

            blocks.push({
                id: createBlockId(),
                title: 'Школа (' + lessonsCount + ' ур., ' + breakDesc + ')',
                blockType: 'school',
                startTime: minutesToTime(sStartM),
                endTime: minutesToTime(sEndM),
                studyDuration: schoolStudyM,
                breakDuration: schoolBreakM,
                duration: schoolDur,
                completed: false,
                autoComplete: true
            });

            currM = sEndM;
            var lunchDur = 40;
            blocks.push({
                id: createBlockId(),
                title: 'Обед и переключение после школы',
                blockType: 'rest',
                startTime: minutesToTime(currM),
                endTime: minutesToTime(currM + lunchDur),
                studyDuration: 0,
                breakDuration: lunchDur,
                duration: lunchDur,
                completed: false,
                autoComplete: true
            });
            currM += lunchDur;
        } else {
            blocks.push({
                id: createBlockId(),
                title: 'Свободное утро и восстановление',
                blockType: 'rest',
                startTime: '09:30',
                endTime: '10:30',
                studyDuration: 0,
                breakDuration: 60,
                duration: 60,
                completed: false,
                autoComplete: true
            });
        }

        var parsedClubs = (opts.clubs || [])
            .filter(function (c) { return c && (c.name || '').trim().length > 0; })
            .map(function (c) {
                var cStartM = timeToMinutes(c.start || '16:00');
                var cEndM = timeToMinutes(c.end || '17:30');
                if (cEndM <= cStartM) cEndM = cStartM + 90;
                return {
                    name: c.name.trim(),
                    startM: cStartM,
                    endM: cEndM
                };
            })
            .sort(function (a, b) { return a.startM - b.startM; });

        parsedClubs.forEach(function (club) {
            if (club.startM > currM + 15) {
                var gap = club.startM - currM;
                blocks.push({
                    id: createBlockId(),
                    title: 'Свободное время перед секцией',
                    blockType: 'rest',
                    startTime: minutesToTime(currM),
                    endTime: minutesToTime(club.startM),
                    studyDuration: 0,
                    breakDuration: gap,
                    duration: gap,
                    completed: false,
                    autoComplete: true
                });
            }

            var clubDur = club.endM - club.startM;
            blocks.push({
                id: createBlockId(),
                title: 'Секция: ' + club.name,
                blockType: 'club',
                startTime: minutesToTime(club.startM),
                endTime: minutesToTime(club.endM),
                studyDuration: clubDur,
                breakDuration: 10,
                duration: clubDur + 10,
                completed: false,
                autoComplete: true
            });
            currM = Math.max(currM, club.endM + 10);
        });

        var mode = opts.mode || 'base';
        var sprintLen = mode === 'gentle' ? 20 : (mode === 'peak' ? 45 : 30);
        var breakLen = mode === 'gentle' ? 15 : 10;
        var cutoffM = mode === 'gentle' ? timeToMinutes('21:30') : timeToMinutes('22:00');

        var parsedHw = parseInt(opts.hwTotalMinutes, 10);
        var hwRemain = isNaN(parsedHw) ? 90 : Math.max(0, parsedHw);
        var hwStartM = currM;
        var partNum = 1;

        while (hwRemain > 0 && hwStartM + 15 <= cutoffM) {
            var chunk = Math.min(sprintLen, hwRemain, cutoffM - hwStartM);
            var hwEndM = hwStartM + chunk;
            var hint = 'Письменные задания';
            if (mode === 'peak' && partNum === 1) hint = 'Сложные темы и экзамены';
            else if (mode === 'gentle') hint = 'Приоритетное ДЗ (короткий подход)';
            else if (partNum > 1) hint = 'Устные предметы и повторение';

            blocks.push({
                id: createBlockId(),
                title: 'ДЗ: ' + hint + ' (часть ' + partNum + ')',
                blockType: 'homework',
                startTime: minutesToTime(hwStartM),
                endTime: minutesToTime(hwEndM),
                studyDuration: chunk,
                breakDuration: breakLen,
                duration: chunk + breakLen,
                completed: false,
                autoComplete: false
            });

            hwRemain -= chunk;
            hwStartM = hwEndM + breakLen;
            partNum += 1;
        }

        var windDownStart = Math.max(hwStartM, timeToMinutes('21:30'));
        if (windDownStart - hwStartM >= 15) {
            var homeRestDur = windDownStart - hwStartM;
            blocks.push({
                id: createBlockId(),
                title: 'Свободное время и отдых дома',
                blockType: 'rest',
                startTime: minutesToTime(hwStartM),
                endTime: minutesToTime(windDownStart),
                studyDuration: 0,
                breakDuration: homeRestDur,
                duration: homeRestDur,
                completed: false,
                autoComplete: true
            });
        }
        blocks.push({
            id: createBlockId(),
            title: 'Вечерний отдых без экранов и подготовка ко сну',
            blockType: 'sleep_prep',
            startTime: minutesToTime(windDownStart),
            endTime: minutesToTime(windDownStart + 45),
            studyDuration: 0,
            breakDuration: 45,
            duration: 45,
            completed: false,
            autoComplete: true
        });

        blocks.sort(function (a, b) {
            return timeToMinutes(a.startTime) - timeToMinutes(b.startTime);
        });

        return {
            blocks: blocks,
            overflowMinutes: hwRemain
        };
    }

    function formatMinutesHM(minutes) {
        var m = Math.max(0, Math.round(minutes));
        var h = Math.floor(m / 60);
        var rem = m % 60;
        if (h > 0 && rem > 0) return h + ' ч ' + rem + ' мин';
        if (h > 0) return h + ' ч';
        return rem + ' мин';
    }

    function calculateWorkloadStats(blocks, mode) {
        var studyMinutes = 0;
        var breakMinutes = 0;
        var homeworkMinutes = 0;
        var completedCount = 0;
        var skippedCount = 0;

        (blocks || []).forEach(function (b) {
            var s = parseInt(b.studyDuration, 10) || 0;
            var br = parseInt(b.breakDuration, 10) || 0;
            if (b.completed) completedCount += 1;
            if (b.skipped) skippedCount += 1;
            if (b.blockType === 'rest' || b.blockType === 'sleep_prep') {
                breakMinutes += s + br;
            } else {
                studyMinutes += s;
                breakMinutes += br;
                if (b.blockType === 'homework') homeworkMinutes += s;
            }
        });

        var totalMinutes = studyMinutes + breakMinutes;
        var studyRatio = totalMinutes > 0 ? Math.round((studyMinutes / totalMinutes) * 1000) / 10 : 0;

        var status = 'optimal';
        var message = 'Нагрузка распределена равномерно с учётом перерывов.';

        if (studyMinutes === 0) {
            status = 'light';
            message = 'Учебных блоков нет: день полностью для отдыха и восстановления.';
        } else if (studyMinutes <= 120) {
            status = 'light';
            message = 'Лёгкий день: учёбы немного, остаётся много времени на отдых.';
        } else if (mode === 'gentle' && studyMinutes > 300) {
            status = 'warning';
            message = 'Для щадящего режима нагрузка высокая: оставь только срочное ДЗ.';
        } else if (studyMinutes > 440) {
            status = 'warning';
            message = 'Очень плотный учебный день (>7 ч). Не забывай про перерывы.';
        }

        return {
            studyMinutes: studyMinutes,
            breakMinutes: breakMinutes,
            homeworkMinutes: homeworkMinutes,
            totalMinutes: totalMinutes,
            studyFormatted: formatMinutesHM(studyMinutes),
            breakFormatted: formatMinutesHM(breakMinutes),
            totalFormatted: formatMinutesHM(totalMinutes),
            studyRatio: studyRatio,
            completedCount: completedCount,
            skippedCount: skippedCount,
            blocksCount: (blocks || []).length,
            status: status,
            message: message
        };
    }

    global.RestudyScheduler = {
        TRIGGER_LABELS: TRIGGER_LABELS,
        MOOD_LABELS: MOOD_LABELS,
        BLOCK_CATEGORIES: BLOCK_CATEGORIES,
        DAYS_MAP: DAYS_MAP,
        DAYS_LIST: DAYS_LIST,
        WEEKDAY_CODES: WEEKDAY_CODES,
        getTodayIso: getTodayIso,
        getTodayWeekdayCode: getTodayWeekdayCode,
        timeToMinutes: timeToMinutes,
        minutesToTime: minutesToTime,
        calculateSleepHours: calculateSleepHours,
        calculateResourceIndex: calculateResourceIndex,
        getModeLabel: getModeLabel,
        getModeDescription: getModeDescription,
        createBlockId: createBlockId,
        estimateSchoolBreaks: estimateSchoolBreaks,
        buildScheduleFromWizard: buildScheduleFromWizard,
        calculateWorkloadStats: calculateWorkloadStats,
        formatMinutesHM: formatMinutesHM
    };
})(window);
