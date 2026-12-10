/**
 * SereneMind — Paced Respiration Visualizer (4-4-4-4, 4-7-8, 4-2-6)
 */
(function () {
    const outer = document.getElementById('breath-orb-outer');
    const inner = document.getElementById('breath-orb-inner');
    const phaseEl = document.getElementById('breath-phase');
    const subEl = document.getElementById('breath-subtext');
    const countEl = document.getElementById('breath-countdown');
    const toggleBtn = document.getElementById('breath-toggle-btn');
    const iconEl = document.getElementById('breath-btn-icon');
    const labelEl = document.getElementById('breath-btn-label');

    if (!outer || !inner || !toggleBtn) return;

    const RHYTHMS = {
        box: {
            label: 'BOX // INHALE 4S · HOLD 4S · EXHALE 4S · HOLD 4S',
            steps: [
                { name: 'INHALE', sec: 4, scale: 'scale-110' },
                { name: 'HOLD', sec: 4, scale: 'scale-110' },
                { name: 'EXHALE', sec: 4, scale: 'scale-75' },
                { name: 'HOLD', sec: 4, scale: 'scale-75' }
            ]
        },
        '478': {
            label: '4-7-8 // INHALE 4S · HOLD 7S · EXHALE 8S',
            steps: [
                { name: 'INHALE', sec: 4, scale: 'scale-110' },
                { name: 'HOLD', sec: 7, scale: 'scale-110' },
                { name: 'EXHALE', sec: 8, scale: 'scale-75' }
            ]
        },
        calm: {
            label: 'CALM // INHALE 4S · HOLD 2S · EXHALE 6S',
            steps: [
                { name: 'INHALE', sec: 4, scale: 'scale-110' },
                { name: 'HOLD', sec: 2, scale: 'scale-110' },
                { name: 'EXHALE', sec: 6, scale: 'scale-75' }
            ]
        }
    };

    const breathState = { rhythm: 'box', running: false, stepIdx: 0, secLeft: 4, timer: null };

    function updateBreathUI() {
        const r = RHYTHMS[breathState.rhythm];
        const step = r.steps[breathState.stepIdx];
        if (subEl) subEl.textContent = r.label;
        if (phaseEl) {
            phaseEl.innerHTML = breathState.running
                ? `<em class="italic font-normal">${step.name}</em>`
                : 'READY TO <em class="italic font-normal">INHALE</em>';
        }
        if (countEl) countEl.textContent = (breathState.secLeft < 10 ? '0' : '') + breathState.secLeft;
        if (iconEl) iconEl.textContent = breathState.running ? 'pause' : 'play_arrow';
        if (labelEl) labelEl.textContent = breathState.running ? 'PAUSE BREATHING' : 'BEGIN BREATHING';

        outer.classList.remove('scale-75', 'scale-110');
        inner.classList.remove('scale-75', 'scale-90', 'scale-110');
        if (breathState.running) {
            outer.classList.add(step.scale);
            inner.classList.add(step.scale);
        } else {
            outer.classList.add('scale-75');
            inner.classList.add('scale-90');
        }
    }

    document.querySelectorAll('.rhythm-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            breathState.rhythm = btn.getAttribute('data-rhythm');
            breathState.stepIdx = 0;
            breathState.secLeft = RHYTHMS[breathState.rhythm].steps[0].sec;
            document.querySelectorAll('.rhythm-btn').forEach(b => {
                const active = b.getAttribute('data-rhythm') === breathState.rhythm;
                b.classList.toggle('bg-ink-dark', active);
                b.classList.toggle('text-ivory', active);
                b.classList.toggle('bg-ivory', !active);
                b.classList.toggle('text-ink-dark', !active);
                b.classList.toggle('border', !active);
                b.classList.toggle('border-ivory-rule', !active);
            });
            updateBreathUI();
        });
    });

    toggleBtn.addEventListener('click', () => {
        breathState.running = !breathState.running;
        if (breathState.running) {
            breathState.timer = setInterval(() => {
                breathState.secLeft -= 1;
                if (breathState.secLeft <= 0) {
                    const steps = RHYTHMS[breathState.rhythm].steps;
                    breathState.stepIdx = (breathState.stepIdx + 1) % steps.length;
                    breathState.secLeft = steps[breathState.stepIdx].sec;
                }
                updateBreathUI();
            }, 1000);
        } else {
            clearInterval(breathState.timer);
        }
        updateBreathUI();
    });

    updateBreathUI();
})();
