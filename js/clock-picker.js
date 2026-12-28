/* Шаг 4: круглый циферблат для выбора времени */

(function (global) {
    'use strict';

    var PRESETS = {
        sleep_start: ['22:00', '22:30', '23:00', '23:30', '00:00', '00:30'],
        sleep_end: ['06:00', '06:30', '07:00', '07:30', '08:00', '08:30'],
        school_start: ['08:00', '08:30', '09:00'],
        school_end: ['13:30', '14:00', '14:30', '15:00', '15:30'],
        club_start: ['15:30', '16:00', '16:30', '17:00'],
        club_end: ['17:00', '17:30', '18:00', '18:30']
    };

    var CX = 115;
    var CY = 115;
    var R_OUTER = 84;
    var R_INNER = 53;
    var R_MIN = 82;

    function initClockPicker() {
        var dialog = document.getElementById('clock-md-dialog');
        var titleEl = document.getElementById('clock-dialog-title');
        var hoursBtn = document.getElementById('clock-hours-btn');
        var minutesBtn = document.getElementById('clock-minutes-btn');
        var svg = document.getElementById('clock-dial-svg');
        var handGroup = document.getElementById('clock-hand-group');
        var handLine = document.getElementById('clock-hand-line');
        var handCircle = document.getElementById('clock-hand-circle');
        var numbersGroup = document.getElementById('clock-numbers-group');
        var presetsEl = document.getElementById('clock-presets');
        var cancelBtn = document.getElementById('clock-cancel-btn');
        var applyBtn = document.getElementById('clock-apply-btn');

        if (!dialog || !svg) return null;

        var onApplyCallback = null;
        var selectedHour = 8;
        var selectedMinute = 30;
        var mode = 'hours';
        var currentAngle = 0;
        var isDragging = false;
        var dragDist = 0;
        var lastPos = { x: 0, y: 0 };

        function updateReadout() {
            if (hoursBtn) hoursBtn.textContent = String(selectedHour).padStart(2, '0');
            if (minutesBtn) minutesBtn.textContent = String(selectedMinute).padStart(2, '0');
        }

        function updateHand(angleDeg, isOuter, snapImmediate) {
            var r = mode === 'minutes' ? R_MIN : (isOuter ? R_OUTER : R_INNER);
            var targetY = CY - r;
            if (snapImmediate) {
                currentAngle = ((angleDeg % 360) + 360) % 360;
            } else {
                var normCur = ((currentAngle % 360) + 360) % 360;
                var normTarget = ((angleDeg % 360) + 360) % 360;
                var delta = normTarget - normCur;
                if (delta > 180) delta -= 360;
                if (delta < -180) delta += 360;
                currentAngle += delta;
            }
            if (handGroup) {
                handGroup.removeAttribute('transform');
                handGroup.style.transform = 'rotate(' + currentAngle + 'deg)';
            }
            if (handLine) handLine.setAttribute('y2', targetY);
            if (handCircle) handCircle.setAttribute('cy', targetY);
        }

        function appendText(label, x, y, size, selected) {
            var t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            t.setAttribute('x', x);
            t.setAttribute('y', y + 4);
            t.setAttribute('text-anchor', 'middle');
            t.setAttribute('font-size', size);
            t.setAttribute('font-family', 'var(--md-sys-typescale-font-mono)');
            t.setAttribute('font-weight', selected ? '700' : '600');
            t.setAttribute('fill', selected ? 'var(--md-sys-color-on-primary)' : 'var(--md-sys-color-on-surface-variant)');
            t.setAttribute('pointer-events', 'none');
            t.textContent = label;
            numbersGroup.appendChild(t);
        }

        function renderDial() {
            if (!numbersGroup) return;
            numbersGroup.innerHTML = '';

            if (mode === 'hours') {
                for (var i = 0; i < 12; i++) {
                    var outerVal = i === 0 ? 0 : i + 12;
                    var angOuter = (i * 30 - 90) * (Math.PI / 180);
                    appendText(
                        String(outerVal).padStart(2, '0'),
                        CX + R_OUTER * Math.cos(angOuter),
                        CY + R_OUTER * Math.sin(angOuter),
                        10,
                        selectedHour === outerVal
                    );

                    var innerVal = i === 0 ? 12 : i;
                    appendText(
                        String(innerVal),
                        CX + R_INNER * Math.cos(angOuter),
                        CY + R_INNER * Math.sin(angOuter),
                        11,
                        selectedHour === innerVal
                    );
                }
                var isOuter = selectedHour > 12 || selectedHour === 0;
                updateHand((selectedHour % 12) * 30, isOuter);
            } else {
                for (var m = 0; m < 12; m++) {
                    var mVal = m * 5;
                    var angMin = (m * 30 - 90) * (Math.PI / 180);
                    appendText(
                        String(mVal).padStart(2, '0'),
                        CX + R_MIN * Math.cos(angMin),
                        CY + R_MIN * Math.sin(angMin),
                        11,
                        selectedMinute === mVal
                    );
                }
                updateHand(selectedMinute * 6, false);
            }
        }

        function setMode(nextMode) {
            mode = nextMode;
            if (hoursBtn) hoursBtn.classList.toggle('active', mode === 'hours');
            if (minutesBtn) minutesBtn.classList.toggle('active', mode === 'minutes');
            renderDial();
        }

        function handlePointer(clientX, clientY) {
            var rect = svg.getBoundingClientRect();
            var scale = 230 / rect.width;
            var x = (clientX - rect.left) * scale;
            var y = (clientY - rect.top) * scale;
            var dx = x - CX;
            var dy = y - CY;
            var dist = Math.sqrt(dx * dx + dy * dy);
            var deg = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
            if (deg < 0) deg += 360;

            if (mode === 'hours') {
                var step = Math.round(deg / 30) % 12;
                var isOuter = dist > 68;
                selectedHour = isOuter ? (step === 0 ? 0 : step + 12) : (step === 0 ? 12 : step);
            } else {
                selectedMinute = Math.round(deg / 6) % 60;
            }
            updateReadout();
            renderDial();
        }

        function close() {
            if (typeof dialog.close === 'function') dialog.close();
            else dialog.removeAttribute('open');
            isDragging = false;
        }

        function applyAndClose() {
            var formatted = String(selectedHour).padStart(2, '0') + ':' + String(selectedMinute).padStart(2, '0');
            if (typeof onApplyCallback === 'function') {
                onApplyCallback(formatted);
            }
            close();
        }

        if (hoursBtn) hoursBtn.addEventListener('click', function () { setMode('hours'); });
        if (minutesBtn) minutesBtn.addEventListener('click', function () { setMode('minutes'); });
        if (cancelBtn) cancelBtn.addEventListener('click', close);
        if (applyBtn) applyBtn.addEventListener('click', applyAndClose);

        svg.addEventListener('pointerdown', function (e) {
            isDragging = true;
            svg.classList.add('dragging');
            dragDist = 0;
            lastPos = { x: e.clientX, y: e.clientY };
            svg.setPointerCapture(e.pointerId);
            handlePointer(e.clientX, e.clientY);
        });

        svg.addEventListener('pointermove', function (e) {
            if (!isDragging) return;
            dragDist += Math.hypot(e.clientX - lastPos.x, e.clientY - lastPos.y);
            lastPos = { x: e.clientX, y: e.clientY };
            handlePointer(e.clientX, e.clientY);
        });

        function endPointer() {
            if (!isDragging) return;
            isDragging = false;
            svg.classList.remove('dragging');
            if (mode === 'hours') {
                setTimeout(function () { setMode('minutes'); }, 150);
            } else if (dragDist < 10) {
                applyAndClose();
            }
        }

        svg.addEventListener('pointerup', endPointer);
        svg.addEventListener('pointercancel', function () { isDragging = false; svg.classList.remove('dragging'); });

        return {
            open: function (initialTime, title, presetKey, cb) {
                var parts = (initialTime || '08:30').split(':');
                selectedHour = parseInt(parts[0], 10);
                selectedMinute = parseInt(parts[1], 10);
                if (isNaN(selectedHour)) selectedHour = 8;
                if (isNaN(selectedMinute)) selectedMinute = 30;
                onApplyCallback = cb;

                if (titleEl) titleEl.textContent = title || 'Выберите время';

                if (presetsEl) {
                    presetsEl.innerHTML = '';
                    var list = PRESETS[presetKey] || ['08:30', '14:30', '16:00', '18:00'];
                    list.forEach(function (p) {
                        var chip = document.createElement('md-assist-chip');
                        chip.setAttribute('label', p);
                        chip.addEventListener('click', function () {
                            var hm = p.split(':').map(Number);
                            selectedHour = hm[0];
                            selectedMinute = hm[1];
                            updateReadout();
                            renderDial();
                        });
                        presetsEl.appendChild(chip);
                    });
                }

                svg.classList.add('dragging');
                currentAngle = (selectedHour % 12) * 30;
                updateReadout();
                setMode('hours');
                if (typeof dialog.show === 'function') dialog.show();
                else dialog.setAttribute('open', '');
                requestAnimationFrame(function () {
                    svg.classList.remove('dragging');
                });
            }
        };
    }

    global.RestudyClockPicker = {
        init: initClockPicker
    };
})(window);
