/**
 * SereneMind — On-Device AI Facial Mood & Expression Therapy Scanner
 * - Preloads models on modal open for fast detection
 * - Samples 4 frames (scoreThreshold 0.3, inputSize 320) and averages expressions for accuracy
 * - Auto-plays mood-balancing therapy audio AND auto-closes the scanner window
 */
(function () {
    const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.14/model/';
    const SCRIPT_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.14/dist/face-api.js';

    const MOOD_THERAPY = {
        sad: { label: 'SAD / LOW', trackId: 'dc-2' },         // SunRise
        angry: { label: 'STRESSED / TENSE', trackId: 'rx-1' }, // Mountain Streams
        fearful: { label: 'ANXIOUS', trackId: 'br-1' },        // Beautiful Calming
        disgusted: { label: 'OVERWHELMED', trackId: 'rx-3' },  // Forest Nature
        surprised: { label: 'ALERT', trackId: 'md-4' },        // Zen Meditation
        neutral: { label: 'CALM / UNFOCUSED', trackId: 'fc-2' }, // Warm Focus
        happy: { label: 'HAPPY / RADIANT', trackId: 'dc-1' },  // Morning SeaShore
        Anxious: { label: 'ANXIOUS', trackId: 'br-1' },
        Sad: { label: 'SAD / LOW', trackId: 'dc-2' },
        Tired: { label: 'TIRED', trackId: 'bs-1' },            // Forest Lullaby
        Unfocused: { label: 'UNFOCUSED', trackId: 'fc-2' },
        Overwhelmed: { label: 'OVERWHELMED', trackId: 'rx-1' },
        Happy: { label: 'HAPPY', trackId: 'dc-1' }
    };

    const modal = document.getElementById('scanner-modal');
    const videoEl = document.getElementById('scanner-video');
    const fallbackEl = document.getElementById('scanner-fallback-view');
    const resultEl = document.getElementById('scanner-result');
    const resultMoodEl = document.getElementById('scanner-result-mood');
    const resultRecEl = document.getElementById('scanner-result-rec');
    const statusTextEl = document.getElementById('mood-status-text');
    const captureBtn = document.getElementById('capture-mood-btn');
    const closeBtn = document.getElementById('close-scanner-btn');

    if (!modal || !videoEl || !captureBtn) return;

    let mediaStream = null;
    let modelsLoaded = false;
    let autoCloseTimer = null;
    let autoScanTimer = null;
    let isScanning = false;

    function loadFaceApiScript() {
        if (window.faceapi) return Promise.resolve();
        return new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src = SCRIPT_URL;
            s.async = true;
            s.onload = resolve;
            s.onerror = () => reject(new Error('Failed to load face-api'));
            document.head.appendChild(s);
        });
    }

    async function ensureModels() {
        if (modelsLoaded) return true;
        await loadFaceApiScript();
        await Promise.all([
            window.faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
            window.faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL)
        ]);
        modelsLoaded = true;
        return true;
    }

    function openScanner() {
        clearTimeout(autoCloseTimer);
        clearTimeout(autoScanTimer);
        modal.classList.remove('hidden');
        if (resultEl) resultEl.classList.add('hidden');

        const modelsPromise = ensureModels().catch(() => false);

        if (navigator.mediaDevices?.getUserMedia) {
            captureBtn.disabled = true;
            captureBtn.textContent = 'STARTING CAMERA...';
            navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
                audio: false
            }).then(async stream => {
                mediaStream = stream;
                videoEl.srcObject = stream;
                videoEl.classList.remove('hidden');
                fallbackEl?.classList.add('hidden');
                try { await videoEl.play(); } catch (_) {}
                captureBtn.textContent = 'PREPARING AUTO-SCAN...';
                await modelsPromise;
                // Wait briefly for camera auto-exposure, then auto-capture & match
                autoScanTimer = setTimeout(() => {
                    if (!modal.classList.contains('hidden')) {
                        captureAndAnalyze(true);
                    }
                }, 600);
            }).catch(() => {
                videoEl.classList.add('hidden');
                fallbackEl?.classList.remove('hidden');
                captureBtn.disabled = false;
                captureBtn.innerHTML = '<span>CAPTURE &amp; MATCH</span><span aria-hidden="true">-&gt;</span>';
            });
        }
    }

    function closeScanner() {
        clearTimeout(autoCloseTimer);
        clearTimeout(autoScanTimer);
        isScanning = false;
        modal.classList.add('hidden');
        if (mediaStream) {
            mediaStream.getTracks().forEach(t => t.stop());
            mediaStream = null;
        }
        videoEl.srcObject = null;
        captureBtn.disabled = false;
        captureBtn.innerHTML = '<span>CAPTURE &amp; MATCH</span><span aria-hidden="true">-&gt;</span>';
    }

    function applyMoodRecommendation(moodKey, confidencePct, shouldAutoClose = true) {
        const therapy = MOOD_THERAPY[moodKey] || MOOD_THERAPY.neutral;
        const tracks = window.SERENE_TRACKS || [];
        const track = tracks.find(t => t.id === therapy.trackId) || tracks[0];

        if (resultMoodEl) resultMoodEl.textContent = `DETECTED // ${therapy.label} (${confidencePct}%)`;
        if (resultRecEl) resultRecEl.textContent = `Playing ${track ? track.title : 'Therapy Audio'}`;
        if (resultEl) resultEl.classList.remove('hidden');
        if (statusTextEl) statusTextEl.textContent = `STATE // ${therapy.label}`;

        if (track && window.SerenePlayer) {
            window.SerenePlayer.playTrack(track.id);
            window.SerenePlayer.showToast(`MOOD // ${therapy.label} -> ${track.title.toUpperCase()}`);
        }

        if (shouldAutoClose) {
            clearTimeout(autoCloseTimer);
            autoCloseTimer = setTimeout(closeScanner, 900);
        }
    }

    async function captureAndAnalyze(allowAutoRetry = false) {
        if (isScanning || modal.classList.contains('hidden')) return;
        if (!mediaStream || videoEl.readyState < 2) {
            if (resultMoodEl) resultMoodEl.textContent = 'CAMERA // UNAVAILABLE';
            if (resultRecEl) resultRecEl.textContent = 'Select a mood chip above to start therapy audio.';
            if (resultEl) resultEl.classList.remove('hidden');
            captureBtn.disabled = false;
            captureBtn.innerHTML = '<span>CAPTURE &amp; MATCH</span><span aria-hidden="true">-&gt;</span>';
            return;
        }

        isScanning = true;
        captureBtn.disabled = true;
        captureBtn.textContent = 'ANALYZING FACE...';

        try {
            await ensureModels();
            const options = new window.faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.3 });
            const totals = {};
            let validFrames = 0;

            for (let i = 0; i < 4; i++) {
                if (modal.classList.contains('hidden')) return;
                const det = await window.faceapi
                    .detectSingleFace(videoEl, options)
                    .withFaceExpressions();
                if (det && det.expressions) {
                    validFrames += 1;
                    for (const [k, v] of Object.entries(det.expressions)) {
                        totals[k] = (totals[k] || 0) + v;
                    }
                }
                if (i < 3) await new Promise(r => setTimeout(r, 150));
            }

            if (validFrames === 0) {
                isScanning = false;
                if (allowAutoRetry && !modal.classList.contains('hidden')) {
                    captureBtn.textContent = 'RETRYING FACE LOCK...';
                    autoScanTimer = setTimeout(() => captureAndAnalyze(false), 800);
                    return;
                }
                if (resultMoodEl) resultMoodEl.textContent = 'NO FACE DETECTED // RETRY';
                if (resultRecEl) resultRecEl.textContent = 'Center your face in good lighting and tap Capture & Match, or pick a mood above.';
                if (resultEl) resultEl.classList.remove('hidden');
                captureBtn.disabled = false;
                captureBtn.innerHTML = '<span>CAPTURE &amp; MATCH</span><span aria-hidden="true">-&gt;</span>';
                return;
            }

            const averaged = Object.entries(totals)
                .map(([k, sum]) => [k, sum / validFrames])
                .sort((a, b) => b[1] - a[1]);

            const [topMood, avgConf] = averaged[0];
            const pct = Math.round(avgConf * 100);
            isScanning = false;
            applyMoodRecommendation(topMood, pct, true);
        } catch (_) {
            isScanning = false;
            if (resultMoodEl) resultMoodEl.textContent = 'AI OFFLINE // USE MANUAL';
            if (resultRecEl) resultRecEl.textContent = 'Select your current mood above to start therapy audio.';
            if (resultEl) resultEl.classList.remove('hidden');
            captureBtn.disabled = false;
            captureBtn.innerHTML = '<span>CAPTURE &amp; MATCH</span><span aria-hidden="true">-&gt;</span>';
        }
    }

    document.getElementById('open-scanner-header-btn')?.addEventListener('click', openScanner);
    document.getElementById('open-scanner-card-btn')?.addEventListener('click', openScanner);
    closeBtn?.addEventListener('click', closeScanner);
    modal.addEventListener('click', e => { if (e.target === modal) closeScanner(); });
    captureBtn.addEventListener('click', () => captureAndAnalyze(false));

    document.querySelectorAll('.modal-mood-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const mood = btn.getAttribute('data-modal-mood');
            applyMoodRecommendation(mood, 100, true);
        });
    });

    document.querySelectorAll('.quick-mood-chip').forEach(btn => {
        btn.addEventListener('click', () => {
            const mood = btn.getAttribute('data-quick-mood');
            applyMoodRecommendation(mood, 100, false);
        });
    });
})();
