(function () {
    'use strict';

    const SETS = window.TFT_SETS;
    const setsById = new Map(SETS.map((set) => [set.id, set]));
    const DEFAULT_SET = setsById.has(window.TFT_DEFAULT_SET) ? window.TFT_DEFAULT_SET : SETS[0].id;

    const $ = (id) => document.getElementById(id);
    const ui = {
        tabs: $('setTabs'),
        panels: $('setPanels'),
        presets: $('communityPresets'),
        presetsTitle: $('presetsTitle'),
        presetList: $('presetList'),
        phaseButtons: $('phaseButtons'),
        volume: $('globalVolume'),
        realTime: $('realTime'),
        repeat: $('repeat'),
        loading: $('loadingIndicator'),
        status: $('mixerStatus'),
    };

    const trackUrls = new Map(); // checkbox id -> audio file URL
    const panels = new Map(); // set id -> promise of the set's built panel
    let activeSet = null;

    // ---------------------------------------------------------------------------
    // Building the page from sets.js

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text != null) node.textContent = text;
        return node;
    }

    function phaseOf(set, layer) {
        const phase = set.phases.find((p) => layer === p.id || layer.startsWith(p.id + '_'));
        return phase ? phase.id : '';
    }

    function fileUrl(set, file) {
        return set.trackDir + file + '.' + set.ext;
    }

    // Every track sets.js names for a set, grouped into the cards they're shown in.
    function trackGroups(set) {
        const groups = set.traits.map((trait) => ({
            title: trait.name,
            icon: trait.icon,
            tracks: (trait.layers || set.layers).map((layer) => ({
                file: trait.key + '_' + layer,
                label: layer,
                phase: phaseOf(set, layer),
            })),
        }));
        if (set.extras) {
            groups.push({
                title: set.extras.name,
                extra: true,
                tracks: set.extras.tracks.map((t) => ({ phase: '', ...t })),
            });
        }
        return groups;
    }

    async function fileExists(url) {
        try {
            const res = await fetch(url, { method: 'HEAD', cache: 'no-cache' });
            // Some servers answer a missing file with a 200 HTML page.
            return res.ok && !(res.headers.get('content-type') || '').includes('text/html');
        } catch (err) {
            return false;
        }
    }

    async function onlyExistingTracks(set, groups) {
        const found = await Promise.all(groups.map((group) =>
            Promise.all(group.tracks.map((t) => fileExists(fileUrl(set, t.file))))));
        return groups
            .map((group, g) => ({ ...group, tracks: group.tracks.filter((t, i) => found[g][i]) }))
            .filter((group) => group.tracks.length > 0);
    }

    function traitCard(set, group) {
        const card = el('div', 'trait');
        if (group.icon) {
            const img = el('img');
            img.src = group.icon;
            img.alt = group.title;
            img.addEventListener('error', () => img.remove());
            card.append(img);
        }
        card.append(el('h3', '', group.title));
        group.tracks.forEach((t) => {
            const id = set.idPrefix + t.file;
            trackUrls.set(id, fileUrl(set, t.file));
            const input = el('input', 'track' + (t.phase ? ' ' + t.phase : ''));
            input.type = 'checkbox';
            input.id = id;
            input.name = id;
            input.dataset.phase = t.phase;
            const label = el('label');
            label.htmlFor = id;
            // Let long layer names (planning_heartsteel_bottom) wrap at the underscores on narrow screens.
            t.label.split('_').forEach((part, i) => {
                if (i > 0) label.append('_', el('wbr'));
                label.append(part);
            });
            const row = el('div', 'track-row');
            row.append(input, label);
            card.append(row);
        });
        return card;
    }

    function emptyState(set) {
        const box = el('div', 'set-empty');
        box.append(el('h3', '', set.emptyTitle || 'Tracks coming soon'));
        if (set.emptyText) box.append(el('p', '', set.emptyText));
        return box;
    }

    // Adds the panel to the page straight away and resolves once its tracks are in it.
    async function buildPanel(set) {
        const panel = el('div', 'set-panel');
        panel.id = 'set-' + set.id;
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', 'tab-' + set.id);
        panel.hidden = true;
        ui.panels.append(panel);

        let groups = trackGroups(set);
        if (set.probe) {
            panel.append(el('p', 'set-note', 'Looking for tracks…'));
            groups = await onlyExistingTracks(set, groups);
            panel.textContent = '';
        }
        if (groups.length === 0) {
            panel.append(emptyState(set));
            return panel;
        }

        const grid = el('div', 'trait-container');
        groups.filter((g) => !g.extra).forEach((g) => grid.append(traitCard(set, g)));
        panel.append(grid);
        groups.filter((g) => g.extra).forEach((g) => {
            panel.append(el('hr'), traitCard(set, g));
        });
        return panel;
    }

    function renderTabs() {
        SETS.forEach((set) => {
            const tab = el('button', 'set-tab');
            tab.type = 'button';
            tab.id = 'tab-' + set.id;
            tab.setAttribute('role', 'tab');
            tab.setAttribute('aria-controls', 'set-' + set.id);
            tab.append(el('span', '', set.tabLabel));
            if (set.badge) tab.append(el('span', 'set-badge', set.badge));
            tab.addEventListener('click', () => showSet(set.id));
            ui.tabs.append(tab);
        });
    }

    function renderPhaseButtons(set) {
        ui.phaseButtons.textContent = '';
        set.phases.forEach((phase) => {
            const button = el('button', 'btn btn-warning', 'Random Select ' + phase.label + ' Tracks');
            button.type = 'button';
            button.addEventListener('click', () => randomSelect(phase.id));
            ui.phaseButtons.append(button, ' ');
        });
    }

    function renderPresets(set) {
        const presets = set.presets || [];
        ui.presets.hidden = presets.length === 0;
        ui.presetsTitle.textContent = set.presetsTitle || 'Community Presets';
        ui.presetList.textContent = '';
        presets.forEach((preset) => {
            const button = el('button', '', preset.name);
            button.type = 'button';
            button.addEventListener('click', () => setSelection(preset.tracks));
            const item = el('li');
            item.append(button);
            ui.presetList.append(item);
        });
    }

    async function showSet(id) {
        const set = setsById.get(id) || setsById.get(DEFAULT_SET);
        if (set === activeSet) return panels.get(set.id);
        stop();
        activeSet = set;

        SETS.forEach((s) => $('tab-' + s.id).setAttribute('aria-selected', String(s === set)));
        renderPhaseButtons(set);
        renderPresets(set);

        if (!panels.has(set.id)) panels.set(set.id, buildPanel(set));
        ui.panels.querySelectorAll('.set-panel').forEach((panel) => {
            panel.hidden = panel.id !== 'set-' + set.id;
        });
        return panels.get(set.id);
    }

    // ---------------------------------------------------------------------------
    // Track selection

    function activeInputs() {
        return Array.from(document.querySelectorAll('#set-' + activeSet.id + ' input.track'));
    }

    function selectedIds() {
        return activeInputs().filter((input) => input.checked).map((input) => input.id);
    }

    function setSelection(ids) {
        const wanted = new Set(ids);
        activeInputs().forEach((input) => { input.checked = wanted.has(input.id); });
        selectionChanged();
    }

    function randomSelect(phase) {
        const pool = activeInputs()
            .filter((input) => !phase || input.dataset.phase === phase)
            .map((input) => input.id);
        for (let i = pool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [pool[i], pool[j]] = [pool[j], pool[i]];
        }
        setSelection(pool.slice(0, 5));
    }

    function selectionChanged() {
        if (ui.realTime.checked) syncLiveTracks();
    }

    // ---------------------------------------------------------------------------
    // Audio

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    let context = null;
    let masterGain = null;
    const bufferCache = new Map(); // url -> promise of AudioBuffer

    // The current playback; null when stopped. Each started track is a "voice".
    let session = null;

    function getGlobalVolume() {
        const value = Number(ui.volume.value);
        return Number.isFinite(value) ? value : 1;
    }

    function ensureContext() {
        if (!context) {
            context = new AudioCtx();
            masterGain = context.createGain();
            masterGain.gain.value = getGlobalVolume();
            masterGain.connect(context.destination);
        }
        // Browsers keep audio suspended until a user gesture; play is always one.
        if (context.state === 'suspended') context.resume();
    }

    function decode(data) {
        return new Promise((resolve, reject) => {
            // Callback form, because older Safari has no promise version.
            const result = context.decodeAudioData(data, resolve, reject);
            if (result && result.catch) result.catch(() => {});
        });
    }

    function loadBuffer(url) {
        if (!bufferCache.has(url)) {
            const pending = fetch(url)
                .then((res) => {
                    if (!res.ok) throw new Error('HTTP ' + res.status);
                    return res.arrayBuffer();
                })
                .then(decode);
            pending.catch(() => bufferCache.delete(url)); // allow a retry
            bufferCache.set(url, pending);
        }
        return bufferCache.get(url);
    }

    function showStatus(message) {
        ui.status.textContent = message || '';
    }

    function updateLoading() {
        const busy = session && (session.loading || session.pending.size > 0);
        ui.loading.style.display = busy ? 'block' : 'none';
    }

    function startVoice(s, id, buffer, when, offset) {
        const source = context.createBufferSource();
        source.buffer = buffer;
        const gain = context.createGain();
        source.connect(gain);
        gain.connect(masterGain);
        const voice = { id, source, gain, audible: true, ended: false };
        source.onended = () => voiceEnded(s, voice);
        source.start(when, offset);
        s.voices.set(id, voice);
    }

    function setAudible(voice, audible) {
        if (voice.audible === audible) return;
        voice.audible = audible;
        voice.gain.gain.setTargetAtTime(audible ? 1 : 0, context.currentTime, 0.015);
    }

    function voiceEnded(s, voice) {
        if (session !== s) return;
        voice.ended = true;
        const stillPlaying = Array.from(s.voices.values()).some((v) => v.audible && !v.ended);
        if (stillPlaying) return;
        // Every audible track has finished; start the mix again together so the layers stay in sync.
        if (ui.repeat.checked) {
            play(ui.realTime.checked ? selectedIds() : s.ids);
        } else {
            stop();
        }
    }

    async function play(ids) {
        stop();
        showStatus('');
        if (ids.length === 0) return;
        ensureContext();

        const s = { ids, voices: new Map(), pending: new Set(), loading: true, startTime: 0 };
        session = s;
        updateLoading();

        const results = await Promise.allSettled(ids.map((id) => loadBuffer(trackUrls.get(id))));
        if (session !== s) return; // stopped or restarted while loading

        s.loading = false;
        const failed = [];
        results.forEach((result, i) => {
            if (result.status !== 'rejected') return;
            failed.push(ids[i]);
            console.warn('Could not load ' + ids[i], result.reason);
        });
        if (failed.length) showStatus('Could not load: ' + failed.join(', '));

        // Start every layer at the same moment, slightly ahead, so they're in sync.
        s.startTime = context.currentTime + 0.1;
        ids.forEach((id, i) => {
            if (results[i].status === 'fulfilled') startVoice(s, id, results[i].value, s.startTime, 0);
        });
        updateLoading();

        if (s.voices.size === 0) {
            stop();
            return;
        }
        if (ui.realTime.checked) syncLiveTracks(); // catch changes made while loading
    }

    function stop() {
        const s = session;
        session = null;
        updateLoading();
        if (!s) return;
        s.voices.forEach((voice) => {
            voice.source.onended = null;
            try {
                voice.source.stop();
            } catch (err) {
                // already stopped
            }
            voice.gain.disconnect();
        });
    }

    // Real-time mode: make the playing mix match the ticked boxes without restarting it.
    function syncLiveTracks() {
        const s = session;
        if (!s || s.loading) return;
        const wanted = new Set(selectedIds());
        s.voices.forEach((voice) => setAudible(voice, wanted.has(voice.id)));
        wanted.forEach((id) => {
            if (!s.voices.has(id) && !s.pending.has(id)) addLiveVoice(s, id);
        });
    }

    async function addLiveVoice(s, id) {
        s.pending.add(id);
        updateLoading();
        let buffer;
        try {
            buffer = await loadBuffer(trackUrls.get(id));
        } catch (err) {
            console.warn('Could not load ' + id, err);
            showStatus('Could not load: ' + id);
            return;
        } finally {
            s.pending.delete(id);
            updateLoading();
        }
        const input = $(id);
        if (session !== s || !input || !input.checked) return;

        // Join at the mix's current position so the new layer lines up with the others.
        const offset = context.currentTime - s.startTime;
        if (offset < 0) {
            startVoice(s, id, buffer, s.startTime, 0);
        } else if (offset < buffer.duration) {
            startVoice(s, id, buffer, context.currentTime, offset);
        }
        // Past the end of this track: it joins when the mix repeats.
    }

    // ---------------------------------------------------------------------------
    // Sharing

    function mixUrl() {
        const url = new URL(window.location.href);
        url.search = '';
        url.hash = '';
        url.searchParams.set('set', activeSet.id);
        url.searchParams.set('selectedTracks', selectedIds().join(','));
        return url.toString();
    }

    function copyMixUrl() {
        navigator.clipboard.writeText(mixUrl())
            .then(() => alert('Mix URL copied to clipboard!'))
            .catch((err) => console.error('Error copying URL: ', err));
    }

    function tweetMix() {
        const text = encodeURIComponent(activeSet.shareText + ' ' + mixUrl());
        const hashtags = encodeURIComponent(activeSet.hashtags);
        window.open('https://x.com/intent/tweet?text=' + text + '&hashtags=' + hashtags, '_blank', 'noopener');
    }

    // Links made before Set 19 have no set= parameter; their track ids identify the set.
    function setForIds(ids) {
        const prefixed = SETS.find((set) => set.idPrefix && ids.some((id) => id.startsWith(set.idPrefix)));
        if (prefixed) return prefixed.id;
        const unprefixed = SETS.find((set) => !set.idPrefix);
        return unprefixed ? unprefixed.id : DEFAULT_SET;
    }

    async function init() {
        renderTabs();

        ui.panels.addEventListener('change', (event) => {
            if (event.target.matches('input.track')) selectionChanged();
        });
        $('playButton').addEventListener('click', () => play(selectedIds()));
        $('stopButton').addEventListener('click', stop);
        $('randomButton').addEventListener('click', () => randomSelect(''));
        $('clearButton').addEventListener('click', () => setSelection([]));
        $('shareButton').addEventListener('click', copyMixUrl);
        $('tweetButton').addEventListener('click', tweetMix);
        ui.realTime.addEventListener('change', selectionChanged);
        ui.volume.addEventListener('input', () => {
            if (masterGain) masterGain.gain.setTargetAtTime(getGlobalVolume(), context.currentTime, 0.01);
        });

        const params = new URLSearchParams(window.location.search);
        const ids = (params.get('selectedTracks') || '')
            .split(',')
            .map((id) => id.trim().replace(/\.+$/, '')) // old links could end with a dot
            .filter(Boolean);
        const setId = setsById.has(params.get('set')) ? params.get('set') : (ids.length ? setForIds(ids) : DEFAULT_SET);

        await showSet(setId);
        if (ids.length && activeSet.id === setId) setSelection(ids);
    }

    init();
})();
