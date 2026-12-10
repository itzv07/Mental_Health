/**
 * SereneMind — Obsidian & Ivory Editorial Audio Engine
 */
(function () {
    const BASE = window.SERENE_BASE || '';
    const STORAGE_KEYS = {
        theme: 'serenemind_theme',
        favorites: 'serenemind_favs',
        volume: 'serenemind_vol'
    };

    const categories = window.SERENE_CATEGORIES || [];
    const allTracks = window.SERENE_TRACKS || [];
    const pageCategory = document.body.dataset.category || 'all';
    const isHubPage = document.body.dataset.hub === 'true';

    const state = {
        category: pageCategory,
        search: '',
        showAll: false,
        favorites: new Set(JSON.parse(localStorage.getItem(STORAGE_KEYS.favorites) || '[]')),
        currentTrackId: allTracks.find(t => pageCategory === 'all' || t.category === pageCategory)?.id || allTracks[0]?.id || null,
        isPlaying: false,
        isLoop: true,
        volume: 72,
        darkMode: true,
        sleepRemainingSec: 0,
        sleepInterval: null
    };

    try {
        const savedVol = localStorage.getItem(STORAGE_KEYS.volume);
        if (savedVol !== null && Number.isFinite(Number(savedVol))) {
            state.volume = Math.min(100, Math.max(0, Number(savedVol)));
        }
        const savedTheme = localStorage.getItem(STORAGE_KEYS.theme);
        if (savedTheme === 'light') state.darkMode = false;
        else if (savedTheme === 'dark') state.darkMode = true;
    } catch (_) {}

    const audio = new Audio();
    audio.loop = state.isLoop;
    audio.preload = 'metadata';
    audio.volume = state.volume / 100;

    function resolveAsset(path) {
        return BASE + path;
    }

    function getCategoryName(catId) {
        const found = categories.find(c => c.id === catId);
        return found ? found.name : catId;
    }

    let toastTimer = null;
    function showToast(msg) {
        const el = document.getElementById('status-toast');
        if (!el) return;
        el.textContent = msg;
        el.classList.remove('hidden');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.classList.add('hidden'), 3200);
    }

    function formatTime(sec) {
        if (!Number.isFinite(sec) || sec < 0) return '00:00';
        const m = Math.floor(sec / 60);
        const s = Math.floor(sec % 60);
        return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
    }

    function applyTheme() {
        const root = document.documentElement;
        const icon = document.getElementById('theme-icon');
        const btn = document.getElementById('theme-toggle-btn');
        if (state.darkMode) {
            root.classList.add('dark');
            if (icon) icon.textContent = 'light_mode';
            if (btn) btn.setAttribute('aria-label', 'Switch to Light Broadsheet Mode');
        } else {
            root.classList.remove('dark');
            if (icon) icon.textContent = 'dark_mode';
            if (btn) btn.setAttribute('aria-label', 'Switch to Obsidian Mode');
        }
    }

    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            state.darkMode = !state.darkMode;
            try { localStorage.setItem(STORAGE_KEYS.theme, state.darkMode ? 'dark' : 'light'); } catch (_) {}
            applyTheme();
        });
    }

    function getCurrentTrack() {
        return allTracks.find(t => t.id === state.currentTrackId) || allTracks[0];
    }

    function getFilteredTracks() {
        const q = state.search.trim().toLowerCase();
        return allTracks.filter(t => {
            const matchCat = state.category === 'all'
                ? true
                : state.category === 'favorites'
                    ? state.favorites.has(t.id)
                    : t.category === state.category;
            const matchSearch = !q ||
                t.title.toLowerCase().includes(q) ||
                getCategoryName(t.category).toLowerCase().includes(q);
            return matchCat && matchSearch;
        });
    }

    function updatePlayerUI() {
        const track = getCurrentTrack();
        if (!track) return;
        const coverEl = document.getElementById('player-cover');
        const titleEl = document.getElementById('player-title');
        const catEl = document.getElementById('player-category');
        const durEl = document.getElementById('player-duration');
        const elapEl = document.getElementById('player-elapsed');
        const playIcon = document.getElementById('play-pause-icon');
        const seekEl = document.getElementById('seek-slider');
        const volEl = document.getElementById('volume-slider');
        const volLabel = document.getElementById('volume-label');
        const loopBtn = document.getElementById('loop-btn');

        if (coverEl) {
            coverEl.src = resolveAsset(track.image);
            coverEl.alt = track.title + ' artwork';
        }
        if (titleEl) titleEl.textContent = track.title;
        if (catEl) catEl.textContent = getCategoryName(track.category).toUpperCase();
        if (durEl) durEl.textContent = Number.isFinite(audio.duration) && audio.duration > 0 ? formatTime(audio.duration) : track.duration;
        if (elapEl) elapEl.textContent = formatTime(audio.currentTime);
        if (playIcon) playIcon.textContent = state.isPlaying ? 'pause' : 'play_arrow';
        if (seekEl && Number.isFinite(audio.duration) && audio.duration > 0) {
            seekEl.value = String(Math.min(100, Math.round((audio.currentTime / audio.duration) * 100)));
        } else if (seekEl) {
            seekEl.value = '0';
        }
        if (volEl) volEl.value = String(state.volume);
        if (volLabel) volLabel.textContent = state.volume + '%';
        if (loopBtn) {
            loopBtn.setAttribute('aria-pressed', state.isLoop ? 'true' : 'false');
            loopBtn.classList.toggle('text-sage-telemetry', state.isLoop);
        }
    }

    function updateMediaSession(track) {
        if (!('mediaSession' in navigator) || !track) return;
        try {
            navigator.mediaSession.metadata = new MediaMetadata({
                title: track.title,
                artist: 'SereneMind',
                album: getCategoryName(track.category),
                artwork: [{ src: resolveAsset(track.image), sizes: '512x512', type: 'image/jpeg' }]
            });
            navigator.mediaSession.setActionHandler('play', () => playTrack(track.id, true));
            navigator.mediaSession.setActionHandler('pause', pauseAudio);
            navigator.mediaSession.setActionHandler('previoustrack', playPrev);
            navigator.mediaSession.setActionHandler('nexttrack', playNext);
        } catch (_) {}
    }

    async function playTrack(id, forcePlay = true) {
        const track = allTracks.find(t => t.id === id);
        if (!track) return;

        const isSameTrack = state.currentTrackId === id && audio.src.includes(encodeURI(track.file));
        if (isSameTrack && !forcePlay) {
            if (audio.paused) {
                try {
                    await audio.play();
                    state.isPlaying = true;
                } catch (_) {
                    showToast('AUDIO // TAP PLAY TO RESUME');
                }
            } else {
                audio.pause();
                state.isPlaying = false;
            }
            updatePlayerUI();
            renderTracks();
            return;
        }

        state.currentTrackId = id;
        audio.src = encodeURI(resolveAsset(track.file));
        audio.load();
        try {
            await audio.play();
            state.isPlaying = true;
            updateMediaSession(track);
        } catch (_) {
            state.isPlaying = false;
            showToast('AUDIO // UNABLE TO AUTOPLAY');
        }
        updatePlayerUI();
        renderTracks();
    }

    function pauseAudio() {
        audio.pause();
        state.isPlaying = false;
        updatePlayerUI();
        renderTracks();
    }

    function playNext() {
        const list = getFilteredTracks();
        const pool = list.length ? list : allTracks;
        const idx = pool.findIndex(t => t.id === state.currentTrackId);
        playTrack(pool[(idx + 1) % pool.length].id, true);
    }

    function playPrev() {
        const list = getFilteredTracks();
        const pool = list.length ? list : allTracks;
        const idx = pool.findIndex(t => t.id === state.currentTrackId);
        playTrack(pool[(idx - 1 + pool.length) % pool.length].id, true);
    }

    function renderTracks() {
        const grid = document.getElementById('tracks-grid');
        if (!grid) return;

        const filtered = getFilteredTracks();
        const q = state.search.trim();
        const visible = (isHubPage && state.category === 'all' && !q && !state.showAll)
            ? filtered.slice(0, 12)
            : filtered;

        const headingEl = document.getElementById('library-heading');
        const countEl = document.getElementById('library-count');
        const favCountEl = document.getElementById('sidebar-fav-count');
        const toggleAllBtn = document.getElementById('toggle-all-btn');

        if (headingEl) {
            if (state.category === 'all') headingEl.innerHTML = 'ALL <em class="italic font-normal">SESSIONS</em>';
            else if (state.category === 'favorites') headingEl.innerHTML = 'SAVED <em class="italic font-normal">FAVORITES</em>';
            else headingEl.textContent = getCategoryName(state.category).toUpperCase();
        }
        if (countEl) countEl.textContent = `${visible.length} / ${filtered.length}`;
        if (favCountEl) favCountEl.textContent = (state.favorites.size < 10 ? '0' : '') + state.favorites.size;

        if (toggleAllBtn) {
            if (isHubPage && state.category === 'all' && !q && filtered.length > 12) {
                toggleAllBtn.classList.remove('hidden');
                toggleAllBtn.textContent = state.showAll ? 'SHOW 12 FEATURED ->' : `SHOW ALL ${filtered.length} SESSIONS ->`;
            } else {
                toggleAllBtn.classList.add('hidden');
            }
        }

        if (visible.length === 0) {
            grid.innerHTML = '<div class="col-span-full border border-ivory-rule dark:border-obsidian-rule p-gutter-xl text-center"><p class="font-mono text-label-code uppercase text-ink-dark-muted dark:text-ink-light-muted">NO SOUNDSCAPES MATCH // CLEAR SEARCH</p></div>';
            return;
        }

        grid.innerHTML = visible.map((t, i) => {
            const isFav = state.favorites.has(t.id);
            const isCurrent = state.currentTrackId === t.id && state.isPlaying;
            const num = (i + 1 < 10 ? '0' : '') + (i + 1);
            const catLabel = getCategoryName(t.category).toUpperCase();
            return `
                <article class="h-full border border-ivory-rule dark:border-obsidian-rule bg-ivory-low dark:bg-obsidian-low p-gutter-md flex flex-col justify-between gap-gutter-md">
                    <div class="flex flex-col gap-gutter-sm">
                        <div class="flex items-center justify-between font-mono text-label-telemetry uppercase text-ink-dark-muted dark:text-ink-light-muted border-b border-ivory-rule dark:border-obsidian-rule pb-gutter-xs">
                            <span>${num} // ${catLabel}</span>
                            <span class="tabular-nums">${t.duration}</span>
                        </div>
                        <div class="relative w-full aspect-square overflow-hidden border border-ivory-rule dark:border-obsidian-rule">
                            <img src="${resolveAsset(t.image)}" alt="${t.title}" loading="lazy" class="w-full h-full object-cover">
                            <button type="button" data-fav-id="${t.id}" aria-label="${isFav ? 'Remove from Favorites' : 'Save to Favorites'}: ${t.title}" aria-pressed="${isFav ? 'true' : 'false'}" class="absolute top-2 right-2 inline-flex items-center justify-center w-[40px] h-[40px] bg-ivory/90 dark:bg-obsidian/90 border border-ivory-rule dark:border-obsidian-rule text-ink-dark dark:text-ink-light">
                                <span class="material-symbols-outlined text-[18px] ${isFav ? 'text-sage-telemetry' : ''}" style="${isFav ? "font-variation-settings: 'FILL' 1;" : ''}" aria-hidden="true">favorite</span>
                            </button>
                        </div>
                        <h3 class="font-serif text-headline-sm text-ink-dark dark:text-ink-light uppercase">${t.title}</h3>
                        <p class="font-sans text-body-md text-ink-dark-muted dark:text-ink-light-muted text-pretty">${t.desc || ''}</p>
                    </div>
                    <footer class="flex items-center justify-between pt-gutter-sm border-t border-ivory-rule dark:border-obsidian-rule">
                        <span class="font-mono text-label-code uppercase ${isCurrent ? 'text-sage-telemetry' : 'text-ink-dark-muted dark:text-ink-light-muted'}">${isCurrent ? 'STATUS // PLAYING' : 'STATUS // READY'}</span>
                        <button type="button" data-play-id="${t.id}" aria-label="${isCurrent ? 'Pause ' : 'Play '}${t.title}" aria-pressed="${isCurrent ? 'true' : 'false'}" class="inline-flex items-center justify-center gap-gutter-xs min-h-[44px] px-gutter-md border border-ink-dark dark:border-ink-light ${isCurrent ? 'bg-ink-dark text-ivory dark:bg-ivory dark:text-ink-dark' : 'text-ink-dark dark:text-ink-light hover:bg-ink-dark hover:text-ivory dark:hover:bg-ivory dark:hover:text-ink-dark'} font-mono text-label-telemetry uppercase transition-colors">
                            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">${isCurrent ? 'pause' : 'play_arrow'}</span>
                            <span>${isCurrent ? 'PAUSE' : 'PLAY'}</span>
                        </button>
                    </footer>
                </article>
            `;
        }).join('');
    }

    document.getElementById('tracks-grid')?.addEventListener('click', e => {
        const playBtn = e.target.closest('[data-play-id]');
        if (playBtn) {
            const id = playBtn.getAttribute('data-play-id');
            playTrack(id, false);
            return;
        }
        const favBtn = e.target.closest('[data-fav-id]');
        if (favBtn) {
            const fid = favBtn.getAttribute('data-fav-id');
            if (state.favorites.has(fid)) {
                state.favorites.delete(fid);
                showToast('FAVORITES // REMOVED');
            } else {
                state.favorites.add(fid);
                showToast('FAVORITES // ADDED');
            }
            try { localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify([...state.favorites])); } catch (_) {}
            renderTracks();
        }
    });

    function setCategory(cat) {
        state.category = cat;
        document.querySelectorAll('.nav-item[data-nav-cat]').forEach(el => {
            const active = el.getAttribute('data-nav-cat') === cat;
            el.classList.toggle('bg-ink-dark', active);
            el.classList.toggle('dark:bg-ivory', active);
            el.classList.toggle('text-ivory', active);
            el.classList.toggle('dark:text-ink-dark', active);
            el.classList.toggle('border-ink-dark', active);
            el.classList.toggle('dark:border-ink-light', active);
            el.classList.toggle('border-transparent', !active);
            el.classList.toggle('text-ink-dark', !active);
            el.classList.toggle('dark:text-ink-light', !active);
        });
        document.querySelectorAll('.cat-pill[data-cat-pill]').forEach(el => {
            const active = el.getAttribute('data-cat-pill') === cat;
            el.setAttribute('aria-selected', active ? 'true' : 'false');
            el.classList.toggle('bg-ink-dark', active);
            el.classList.toggle('dark:bg-ivory', active);
            el.classList.toggle('text-ivory', active);
            el.classList.toggle('dark:text-ink-dark', active);
        });
        renderTracks();
    }

    if (isHubPage) {
        document.querySelectorAll('.nav-item[data-nav-cat]').forEach(el => {
            el.addEventListener('click', () => setCategory(el.getAttribute('data-nav-cat')));
        });
        document.querySelectorAll('.cat-pill[data-cat-pill]').forEach(el => {
            el.addEventListener('click', () => setCategory(el.getAttribute('data-cat-pill')));
        });
    }

    document.getElementById('toggle-all-btn')?.addEventListener('click', () => {
        state.showAll = !state.showAll;
        renderTracks();
    });
    document.getElementById('search-input')?.addEventListener('input', e => {
        state.search = e.target.value;
        renderTracks();
    });
    document.getElementById('search-form')?.addEventListener('submit', e => e.preventDefault());

    document.getElementById('play-pause-btn')?.addEventListener('click', () => {
        if (state.currentTrackId) playTrack(state.currentTrackId, false);
    });
    document.getElementById('prev-btn')?.addEventListener('click', playPrev);
    document.getElementById('next-btn')?.addEventListener('click', playNext);
    document.getElementById('loop-btn')?.addEventListener('click', () => {
        state.isLoop = !state.isLoop;
        audio.loop = state.isLoop;
        updatePlayerUI();
        showToast(state.isLoop ? 'LOOP // ENABLED' : 'LOOP // OFF');
    });
    document.getElementById('seek-slider')?.addEventListener('input', e => {
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
            audio.currentTime = (Number(e.target.value) / 100) * audio.duration;
        }
    });
    document.getElementById('volume-slider')?.addEventListener('input', e => {
        state.volume = Number(e.target.value);
        audio.volume = state.volume / 100;
        try { localStorage.setItem(STORAGE_KEYS.volume, String(state.volume)); } catch (_) {}
        const volLabel = document.getElementById('volume-label');
        if (volLabel) volLabel.textContent = state.volume + '%';
    });

    audio.addEventListener('timeupdate', () => {
        const elapEl = document.getElementById('player-elapsed');
        const durEl = document.getElementById('player-duration');
        const seekEl = document.getElementById('seek-slider');
        if (elapEl) elapEl.textContent = formatTime(audio.currentTime);
        if (durEl && Number.isFinite(audio.duration) && audio.duration > 0) durEl.textContent = formatTime(audio.duration);
        if (seekEl && Number.isFinite(audio.duration) && audio.duration > 0) {
            seekEl.value = String(Math.min(100, Math.round((audio.currentTime / audio.duration) * 100)));
        }
    });
    audio.addEventListener('ended', () => { if (!state.isLoop) playNext(); });

    // Sleep Timer
    const timerMenu = document.getElementById('sleep-timer-menu');
    const timerBtn = document.getElementById('sleep-timer-btn');
    if (timerBtn && timerMenu) {
        timerBtn.addEventListener('click', e => {
            e.stopPropagation();
            const isHidden = timerMenu.classList.toggle('hidden');
            timerBtn.setAttribute('aria-expanded', isHidden ? 'false' : 'true');
        });
        document.querySelectorAll('.timer-opt').forEach(btn => {
            btn.addEventListener('click', () => {
                const mins = Number(btn.getAttribute('data-timer-min'));
                clearInterval(state.sleepInterval);
                state.sleepRemainingSec = mins * 60;
                timerMenu.classList.add('hidden');
                timerBtn.setAttribute('aria-expanded', 'false');
                const labelEl = document.getElementById('sleep-timer-label');
                if (mins === 0) {
                    if (labelEl) labelEl.textContent = 'TIMER // OFF';
                    showToast('TIMER // OFF');
                    return;
                }
                if (labelEl) labelEl.textContent = `TIMER // ${mins < 10 ? '0' : ''}${mins}M`;
                showToast(`TIMER // ${mins} MIN SET`);
                state.sleepInterval = setInterval(() => {
                    state.sleepRemainingSec -= 1;
                    if (state.sleepRemainingSec <= 0) {
                        clearInterval(state.sleepInterval);
                        pauseAudio();
                        if (labelEl) labelEl.textContent = 'TIMER // OFF';
                        showToast('TIMER ENDED // PAUSED');
                    } else if (labelEl) {
                        const mLeft = Math.ceil(state.sleepRemainingSec / 60);
                        labelEl.textContent = `TIMER // ${mLeft < 10 ? '0' : ''}${mLeft}M`;
                    }
                }, 1000);
            });
        });
        document.addEventListener('click', () => {
            timerMenu.classList.add('hidden');
            timerBtn.setAttribute('aria-expanded', 'false');
        });
    }

    document.addEventListener('keydown', e => {
        if (e.code === 'Space' && !['INPUT', 'TEXTAREA', 'BUTTON', 'A'].includes(document.activeElement?.tagName)) {
            e.preventDefault();
            document.getElementById('play-pause-btn')?.click();
        }
    });

    window.SerenePlayer = {
        playTrack: (id) => playTrack(id, true),
        showToast
    };

    applyTheme();
    updatePlayerUI();
    renderTracks();
})();
