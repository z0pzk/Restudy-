/* Шаг 3: подсказки по сну и учёбе + разбор статистики за неделю */

(function (global) {
    'use strict';

    function generateDailyAdvice(checkin, blocks, habit, scheduler) {
        var tips = [];
        var r = checkin ? checkin.resourceIndex : 60;
        var mode = checkin ? checkin.mode : 'base';
        var sleepH = checkin ? checkin.sleepHours : 7.5;
        var triggers = checkin ? (checkin.stressTriggers || []) : [];

        // сначала проверяем сон и запас сил
        if (!checkin) {
            tips.push({
                level: 'info',
                title: 'Утренний чек-ин не заполнен',
                body: 'Заполните вкладку «Чек-ин»: алгоритм рассчитает точный запас сил и подберёт удобный ритм для ДЗ.'
            });
        } else if (sleepH < 6.5) {
            var deficit = Math.round((8.0 - sleepH) * 60);
            tips.push({
                level: 'warn',
                title: 'Дефицит сна: −' + deficit + ' мин от нормы',
                body: 'При сне ' + sleepH + ' ч запас сил снижен до ' + Math.round(r) + '%. Откажитесь от сложных тем после 21:00 и сдвиньте отбой на 40 мин раньше.'
            });
        } else if (r >= 75) {
            tips.push({
                level: 'good',
                title: 'Окно высокой продуктивности (запас сил: ' + Math.round(r) + '%)',
                body: 'Отличный запас сил. Начните ДЗ с самого трудоёмкого предмета (математика, физика, подготовка к экзамену) подходами по 45 мин.'
            });
        } else if (r < 40) {
            tips.push({
                level: 'warn',
                title: 'Щадящий режим: риск перегрузки (запас сил: ' + Math.round(r) + '%)',
                body: 'Работайте короткими подходами по 20 мин с обязательным выходом из-за стола на 15 мин. Второстепенные задания перенесите.'
            });
        } else {
            tips.push({
                level: 'info',
                title: 'Стабильный базовый ресурс (запас сил: ' + Math.round(r) + '%)',
                body: 'На сегодня подойдут подходы по 30 мин с перерывом 10 мин. После школы обязательно дай себе 40 мин на обед и отдых.'
            });
        }

        // проверяем глубокий сон и духоту в комнате
        if (checkin && checkin.stuffyRoom) {
            tips.push({
                level: 'warn',
                title: 'Глубокий сон: в комнате было душно',
                body: 'Когда в комнате душно, мозг ради безопасности не пускает в глубокий сон, потому что чувствует нехватку свежего воздуха. Даже 8 часов сна не дадут нормального отдыха. Проветривай комнату 10–15 минут перед сном.'
            });
        } else if (checkin && sleepH < 6.0) {
            tips.push({
                level: 'warn',
                title: 'Не хватило времени на глубокий сон',
                body: 'При сне меньше 6 часов мозг не успевает пройти полноценные циклы глубокого сна. Старайся ложиться раньше и обязательно проветривай комнату перед сном.'
            });
        } else {
            tips.push({
                level: 'info',
                title: 'Глубокий сон и свежий воздух',
                body: 'Мозг лучше всего уходит в глубокий сон в прохладной проветренной комнате (18–20 °C). Если открыть окно на 10–15 минут перед сном, утром проснёшься заметно бодрее.'
            });
        }

        // смотрим нагрузку по расписанию и домашке
        var hwBlocks = (blocks || []).filter(function (b) { return b.blockType === 'homework'; });
        var pendingHw = hwBlocks.filter(function (b) { return !b.completed; });
        if (hwBlocks.length > 0) {
            var totalHwMin = hwBlocks.reduce(function (s, b) { return s + (b.studyDuration || 0); }, 0);
            tips.push({
                level: 'info',
                title: 'План по домашнему заданию: ' + pendingHw.length + ' из ' + hwBlocks.length + ' этапов осталось',
                body: 'Суммарно запланировано ' + scheduler.formatMinutesHM(totalHwMin) + '. Закрывайте каждый этап вручную сразу после завершения: это снижает фоновую тревогу.'
            });
        }

        // считаем время на отвлечения
        if (habit && habit.hasHabit && habit.habitDurationMinutes > 0) {
            var savedMin = Math.round(habit.habitDurationMinutes * 0.5);
            var extraSprints = Math.floor(savedMin / (mode === 'peak' ? 45 : (mode === 'gentle' ? 20 : 30)));
            tips.push({
                level: 'warn',
                title: 'Потеря времени: ' + habit.habitType,
                body: 'При ' + habit.habitDurationMinutes + ' мин/день теряется ' + Math.round((habit.habitDurationMinutes * 7) / 60 * 10) / 10 + ' ч в неделю. Сокращение вдвое вернёт +' + savedMin + ' мин сегодня' + (extraSprints > 0 ? ' (' + extraSprints + ' полных учебных блока).' : '.')
            });
        }

        // советы под конкретные причины усталости
        if (triggers.indexOf('exam') !== -1) {
            tips.push({
                level: 'info',
                title: 'Протокол перед контрольной',
                body: 'Используйте активное воспроизведение: 15 мин чтения теории, затем 10 мин решения задач без подсказок. Перечитывание подряд даёт низкий эффект.'
            });
        }
        if (triggers.indexOf('overload') !== -1) {
            tips.push({
                level: 'warn',
                title: 'Перегруз секциями',
                body: 'Проверьте время между школой и секциями: не начинайте письменное ДЗ раньше, чем через 35 минут после возвращения домой.'
            });
        }
        if (triggers.indexOf('conflict') !== -1 || (checkin && checkin.mood === 'anxious')) {
            tips.push({
                level: 'info',
                title: 'Снижение эмоционального шума',
                body: 'Перед стартом ДЗ выполните 4 цикла дыхания 4-7-8 (вдох 4с, задержка 7с, выдох 8с) и уберите телефон из поля зрения на время занятия.'
            });
        }

        return tips;
    }

    function computePearson(xs, ys) {
        if (xs.length < 3 || xs.length !== ys.length) return null;
        var n = xs.length;
        var meanX = xs.reduce(function (a, b) { return a + b; }, 0) / n;
        var meanY = ys.reduce(function (a, b) { return a + b; }, 0) / n;
        var num = 0, denX = 0, denY = 0;
        for (var i = 0; i < n; i++) {
            var dx = xs[i] - meanX;
            var dy = ys[i] - meanY;
            num += dx * dy;
            denX += dx * dx;
            denY += dy * dy;
        }
        var denom = Math.sqrt(denX * denY);
        if (denom === 0) return null;
        return Math.round((num / denom) * 100) / 100;
    }

    function generateWeeklyAnalysis(state, scheduler) {
        var checkins = (state.checkins || []).slice().sort(function (a, b) {
            return a.date.localeCompare(b.date);
        }).slice(-7);
        var habit = state.habit || {};
        var allBlocks = [];
        Object.keys(state.schedule || {}).forEach(function (d) {
            allBlocks = allBlocks.concat(state.schedule[d] || []);
        });

        if (checkins.length === 0) {
            return {
                summaryMetrics: null,
                findings: [{
                    level: 'info',
                    title: 'Недостаточно наблюдений',
                    body: 'Заполните утренний чек-ин хотя бы за 1–2 дня (или загрузите пример недели во вкладке «Аналитика»), чтобы алгоритм рассчитал тренды сна и ресурса.'
                }]
            };
        }

        var n = checkins.length;
        var avgSleep = checkins.reduce(function (s, c) { return s + c.sleepHours; }, 0) / n;
        var avgR = checkins.reduce(function (s, c) { return s + c.resourceIndex; }, 0) / n;

        // разброс по времени сна
        var variance = checkins.reduce(function (s, c) {
            return s + Math.pow(c.sleepHours - avgSleep, 2);
        }, 0) / n;
        var sleepStd = Math.sqrt(variance);

        // сравниваем начало и конец недели
        var trendDelta = 0;
        if (n >= 4) {
            var mid = Math.floor(n / 2);
            var firstHalf = checkins.slice(0, mid).reduce(function (s, c) { return s + c.resourceIndex; }, 0) / mid;
            var secondHalf = checkins.slice(mid).reduce(function (s, c) { return s + c.resourceIndex; }, 0) / (n - mid);
            trendDelta = Math.round(secondHalf - firstHalf);
        }

        // связь между сном и силами
        var corr = computePearson(
            checkins.map(function (c) { return c.sleepHours; }),
            checkins.map(function (c) { return c.resourceIndex; })
        );

        // самый частый фактор стресса
        var triggerCounts = {};
        checkins.forEach(function (c) {
            (c.stressTriggers || []).forEach(function (t) {
                triggerCounts[t] = (triggerCounts[t] || 0) + 1;
            });
        });
        var topTriggerKey = null;
        var topTriggerCount = 0;
        Object.keys(triggerCounts).forEach(function (k) {
            if (triggerCounts[k] > topTriggerCount) {
                topTriggerCount = triggerCounts[k];
                topTriggerKey = k;
            }
        });

        var totalBlocks = allBlocks.length;
        var completedBlocks = allBlocks.filter(function (b) { return b.completed; }).length;
        var completionPct = totalBlocks > 0 ? Math.round((completedBlocks / totalBlocks) * 100) : 0;

        var findings = [];

        // вывод 1: стабильность сна
        if (avgSleep < 7.2) {
            findings.push({
                level: 'warn',
                title: 'Хронический недобор сна (' + avgSleep.toFixed(1) + ' ч в среднем)',
                body: 'При среднем сне ниже 7.2 ч базовый ресурс падает. Рекомендация: зафиксируйте отбой не позднее 23:15, чтобы поднять средний запас сил выше 70%.'
            });
        } else {
            findings.push({
                level: 'good',
                title: 'Средняя длительность сна в норме (' + avgSleep.toFixed(1) + ' ч)',
                body: sleepStd > 1.0
                    ? 'Однако разброс сна высокий (±' + sleepStd.toFixed(1) + ' ч). Если вставать примерно в одно время, сбитый график выровняется.'
                    : 'Режим сна стабильный (разброс ±' + sleepStd.toFixed(1) + ' ч): это удерживает запас сил.'
            });
        }

        // вывод 2: динамика за неделю
        if (corr !== null) {
            var corrDesc = corr >= 0.5
                ? 'Сильная прямая связь со сном: когда спишь дольше, запас сил заметно выше.'
                : (corr <= -0.3
                    ? 'Обратная связь: в отдельные дни даже при долгом сне мешали стресс или духота.'
                    : 'Умеренная связь со сном: на самочувствие также сильно влияют настроение и нагрузка.');
            findings.push({
                level: 'info',
                title: 'Средний запас сил за период: ' + Math.round(avgR) + '% (' + (trendDelta >= 0 ? '+' : '') + trendDelta + '% к началу периода)',
                body: corrDesc
            });
        }

        // вывод 3: что больше всего мешает
        if (topTriggerKey) {
            var label = scheduler.TRIGGER_LABELS[topTriggerKey] || topTriggerKey;
            findings.push({
                level: 'warn',
                title: 'Главный фактор просадки: «' + label + '» (' + topTriggerCount + ' дн.)',
                body: 'Этот триггер встречался чаще всего. В дни с ним снижайте объём необязательного ДЗ на 25–30%.'
            });
        }

        if (habit.hasHabit && habit.habitDurationMinutes > 0) {
            var weeklyHours = Math.round((habit.habitDurationMinutes * 7 / 60) * 10) / 10;
            findings.push({
                level: 'warn',
                title: 'Недельные потери на привычку: ' + weeklyHours + ' ч',
                body: 'Позиция «' + habit.habitType + '» забирает ~' + habit.habitDurationMinutes + ' мин ежедневно. Перенос хотя бы половины этого времени в сон даст +12–18% к запасу сил.'
            });
        }

        return {
            summaryMetrics: {
                days: n,
                avgSleep: Math.round(avgSleep * 10) / 10,
                avgR: Math.round(avgR),
                completionPct: completionPct,
                totalBlocks: totalBlocks,
                completedBlocks: completedBlocks
            },
            findings: findings
        };
    }

    function answerAlgorithmicQuery(query, checkin, blocks, habit, scheduler) {
        var q = (query || '').toLowerCase();
        var r = checkin ? Math.round(checkin.resourceIndex) : 60;
        var mode = checkin ? checkin.mode : 'base';
        var sleepH = checkin ? checkin.sleepHours : 7.5;
        var sprint = mode === 'peak' ? 45 : (mode === 'gentle' ? 20 : 30);
        var brk = mode === 'gentle' ? 15 : 10;

        if (q.indexOf('дз') !== -1 || q.indexOf('домаш') !== -1 || q.indexOf('успеть') !== -1) {
            var hwCount = (blocks || []).filter(function (b) { return b.blockType === 'homework' && !b.completed; }).length;
            return 'При вашем текущем запасе сил (' + r + '%) оптимальный шаг: подходы по ' + sprint + ' мин с паузой ' + brk + ' мин. ' +
                (hwCount > 0 ? 'В плане на выбранный день осталось ' + hwCount + ' невыполненных блоков ДЗ. ' : '') +
                'Начинайте с письменных задач, пока концентрация максимальна, а устное чтение оставьте на конец.';
        }

        if (q.indexOf('сон') !== -1 || q.indexOf('спать') !== -1 || q.indexOf('лечь') !== -1 || q.indexOf('высп') !== -1) {
            var wakeMin = checkin ? scheduler.timeToMinutes(checkin.sleepEnd) : scheduler.timeToMinutes('07:00');
            var targetBedMin = wakeMin - 8 * 60;
            var targetBed = scheduler.minutesToTime(targetBedMin);
            return 'В последний раз ты спал ' + sleepH + ' ч. Чтобы набрать полные 8 часов к подъёму в ' +
                scheduler.minutesToTime(wakeMin) + ', алгоритм рекомендует отбой в ' + targetBed + ' и отключение экрана за 45 минут до этого.';
        }

        if (q.indexOf('привыч') !== -1 || q.indexOf('залип') !== -1 || q.indexOf('телефон') !== -1 || q.indexOf('лень') !== -1 || q.indexOf('прокраст') !== -1) {
            var hMin = (habit && habit.hasHabit) ? habit.habitDurationMinutes : 60;
            return 'Сейчас отвлекающий фактор забирает ~' + hMin + ' мин в день. Используйте правило «10 минут старта»: откройте только первый блок ДЗ на ' +
                (mode === 'gentle' ? 15 : 20) + ' минут, убрав телефон в другую комнату. После завершения блока мозг снижает сопротивление.';
        }

        if (q.indexOf('ресурс') !== -1 || q.indexOf('устал') !== -1 || q.indexOf('сил') !== -1 || q.indexOf('почему') !== -1) {
            if (!checkin) {
                return 'Чек-ин за сегодня ещё не заполнен: сейчас используется базовый ориентир 60%. Заполните утренний чек-ин для точного расчёта.';
            }
            return 'Запас сил (' + r + '%) складывается из трёх вещей: сна (' + Math.round(checkin.sleepScore) + '%), настроения (' + Math.round(checkin.moodScore) + '%) и нагрузки дня (' + Math.round(checkin.stressScore) + '%). ' +
                (checkin.stressScore >= 30 ? 'Главный резерв роста: разгрузить вечер и снизить стресс-факторы.' : 'Главный рычаг роста: стабильный 8-часовой сон.');
        }

        return 'Алгоритм оценил ваш профиль (запас сил: ' + r + '%, сон ' + sleepH + ' ч): работайте блоками по ' + sprint + ' мин / отдых ' + brk + ' мин, ' +
            'делайте 40-минутную паузу после школы и оставляйте 45 минут перед сном без экранов.';
    }

    global.RestudyAdvisor = {
        generateDailyAdvice: generateDailyAdvice,
        generateWeeklyAnalysis: generateWeeklyAnalysis,
        answerAlgorithmicQuery: answerAlgorithmicQuery
    };
})(window);
