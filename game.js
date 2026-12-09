// game.js — Geography Maze: 2D World-Map Racing Vehicle, Physics, Collisions & Portals

(function () {
    'use strict';

    const {
        WORLD_W,
        WORLD_H,
        CONTINENT_PALETTE,
        COUNTRIES,
        COUNTRY_INTEL,
        CITIES,
        CITY_MAP,
        EDGES,
        LEVELS,
        edgeKey
    } = window.WORLD_DATA;

    const STORAGE_KEY = 'geography_maze_save_v2';
    const SAVE_VERSION = 3;
    const TIME_BONUS_WINDOW = 100;
    const TIME_BONUS_PER_SECOND = 3;
    const COUNTRY_DISCOVERY_POINTS = 25;
    const COLLISION_PENALTY = 50;
    const CLEAN_DUAL_TARGET_BONUS = 300;
    const ACHIEVEMENTS = [
        { id: 'worldScout', title: 'World Scout' },
        { id: 'accurateNavigator', title: 'Accurate Navigator' },
        { id: 'collisionFree', title: 'Collision-Free' },
        { id: 'dualTargeter', title: 'Dual Targeter' }
    ];

    // Track & Vehicle constants in fixed WORLD_W x WORLD_H space (1600 x 792)
    const CORRIDOR_R = 14;
    const CITY_R = 18;
    const VEHICLE_R = 5.2;
    const PORTAL_INTERACT_R = 26;

    // ================= DOM REFERENCES =================
    const canvas = document.getElementById('world-canvas');
    const ctx = canvas.getContext('2d');
    const mapStage = document.getElementById('map-stage');
    const miniMapPanel = document.getElementById('mini-map-panel');
    const miniMapCanvas = document.getElementById('mini-map-canvas');
    const miniMapCtx = miniMapCanvas.getContext('2d');
    const miniMapGuidance = document.getElementById('mini-map-guidance');
    const btnMiniMapToggle = document.getElementById('btn-mini-map-toggle');
    const miniMapCacheCanvas = document.createElement('canvas');
    const miniMapCacheCtx = miniMapCacheCanvas.getContext('2d');
    let miniMapCacheKey = '';

    const hud = document.getElementById('hud');
    const hudRegion = document.getElementById('hud-region');
    const hudLevelTitle = document.getElementById('hud-level-title');
    const hudStamps = document.getElementById('hud-stamps');
    const hudStampsText = document.getElementById('hud-stamps-text');
    const hudKeyBadge = document.getElementById('hud-key-badge');
    const hudKeyText = document.getElementById('hud-key-text');
    const hudT1 = document.getElementById('hud-t1');
    const hudT1Text = document.getElementById('hud-t1-text');
    const hudT2 = document.getElementById('hud-t2');
    const hudT2Text = document.getElementById('hud-t2-text');
    const hudScore = document.getElementById('hud-score');
    const hudBestScore = document.getElementById('hud-best-score');
    const hudFuelBar = document.getElementById('hud-fuel-bar');
    const hudFuelText = document.getElementById('hud-fuel-text');
    const hudSpeed = document.getElementById('hud-speed');
    const hudTimerPill = document.getElementById('hud-timer-pill');
    const hudTimerLabel = document.getElementById('hud-timer-label');
    const hudTimer = document.getElementById('hud-timer');
    const hudTimerTrack = document.getElementById('hud-timer-track');
    const hudTimerFill = document.getElementById('hud-timer-fill');
    const challengeStatus = document.getElementById('challenge-status');
    const challengeTitle = document.getElementById('challenge-title');
    const challengeDescription = document.getElementById('challenge-description');
    const challengeProgressFill = document.getElementById('challenge-progress-fill');
    const challengeProgressText = document.getElementById('challenge-progress-text');
    const careerDiscoveries = document.getElementById('career-discoveries');
    const careerCountriesRun = document.getElementById('career-countries-run');
    const careerCollisions = document.getElementById('career-collisions');
    const careerAccuracy = document.getElementById('career-accuracy');
    const careerPortals = document.getElementById('career-portals');
    const careerRewards = document.getElementById('career-rewards');
    const careerAchievements = document.getElementById('career-achievements');

    const mapLegend = document.getElementById('map-legend');
    const mapControls = document.getElementById('map-controls');
    const touchControls = document.getElementById('touch-controls');
    const btnCamFollow = document.getElementById('btn-cam-follow');
    const portalPromptBtn = document.getElementById('portal-prompt');
    const toastBanner = document.getElementById('toast-banner');

    const cluePanel = document.getElementById('clue-panel');
    const clueStepLabel = document.getElementById('clue-step-label');
    const clueStatusPill = document.getElementById('clue-status-pill');
    const btnClueToggle = document.getElementById('btn-clue-toggle');
    const dualProgressFill = document.getElementById('dual-progress-fill');
    const cardT1 = document.getElementById('card-t1');
    const t1CountryName = document.getElementById('t1-country-name');
    const t1Badge = document.getElementById('t1-badge');
    const t1Continent = document.getElementById('t1-continent');
    const t1Landmark = document.getElementById('t1-landmark');
    const t1Neighbors = document.getElementById('t1-neighbors');
    const t1Hint = document.getElementById('t1-hint');
    const cardT2 = document.getElementById('card-t2');
    const t2CountryName = document.getElementById('t2-country-name');
    const t2Badge = document.getElementById('t2-badge');
    const t2Continent = document.getElementById('t2-continent');
    const t2Landmark = document.getElementById('t2-landmark');
    const t2Neighbors = document.getElementById('t2-neighbors');
    const t2Hint = document.getElementById('t2-hint');
    const navCurrentCountry = document.getElementById('nav-current-country');
    const navGuidance = document.getElementById('nav-guidance');
    const btnGuidanceToggle = document.getElementById('btn-guidance-toggle');
    const btnRevealCountry = document.getElementById('btn-reveal-country');
    const btnClueRoute = document.getElementById('btn-clue-route');

    const screenStart = document.getElementById('screen-start');
    const screenLevels = document.getElementById('screen-levels');
    const screenInstructions = document.getElementById('screen-instructions');
    const screenPause = document.getElementById('screen-pause');
    const screenResult = document.getElementById('screen-result');

    const levelsGrid = document.getElementById('levels-grid');
    const startTotalStars = document.getElementById('start-total-stars');
    const startTotalScore = document.getElementById('start-total-score');
    const pauseLevelInfo = document.getElementById('pause-level-info');
    const pauseTimerInfo = document.getElementById('pause-timer-info');
    const btnCountdownToggle = document.getElementById('btn-countdown-toggle');
    const btnContinue = document.getElementById('btn-continue');
    const btnPauseSound = document.getElementById('btn-pause-sound');
    const btnSoundToggle = document.getElementById('btn-sound');
    const iconSoundOn = document.getElementById('icon-sound-on');
    const iconSoundOff = document.getElementById('icon-sound-off');

    const resultEyebrow = document.getElementById('result-eyebrow');
    const resultTitle = document.getElementById('result-title');
    const resultStars = document.getElementById('result-stars');
    const resultMsg = document.getElementById('result-msg');
    const resultBreakdown = document.getElementById('result-breakdown');
    const bdBase = document.getElementById('bd-base');
    const bdFuel = document.getElementById('bd-fuel');
    const bdBonus = document.getElementById('bd-bonus');
    const bdChallenge = document.getElementById('bd-challenge');
    const bdNavigation = document.getElementById('bd-navigation');
    const bdAchievement = document.getElementById('bd-achievement');
    const bdTotal = document.getElementById('bd-total');
    const btnResultNext = document.getElementById('btn-result-next');

    // ================= BUILD GRAPH & EDGE POLYLINE GEOMETRY =================
    const ADJ = {};
    for (const c of CITIES) ADJ[c.id] = [];
    const EDGE_MAP = {};

    function computeWorldControlPoint(ca, cb, kind) {
        const mx = (ca.wx + cb.wx) / 2;
        const my = (ca.wy + cb.wy) / 2;
        const dx = cb.wx - ca.wx;
        const dy = cb.wy - ca.wy;
        const dist = Math.hypot(dx, dy);
        if (dist < 1) return { x: mx, y: my };
        const nx = -dy / dist;
        const ny = dx / dist;
        const bend = kind === 'sea' ? Math.min(48, dist * 0.14) : 0;
        return { x: mx + nx * bend, y: my + ny * bend };
    }

    function buildEdgeWorldSegments(ca, cb, kind) {
        if (kind === 'road') {
            return [{ ax: ca.wx, ay: ca.wy, bx: cb.wx, by: cb.wy }];
        }
        const cp = computeWorldControlPoint(ca, cb, kind);
        const steps = 6;
        const segs = [];
        let px = ca.wx;
        let py = ca.wy;
        for (let i = 1; i <= steps; i++) {
            const t = i / steps;
            const u = 1 - t;
            const nx = u * u * ca.wx + 2 * u * t * cp.x + t * t * cb.wx;
            const ny = u * u * ca.wy + 2 * u * t * cp.y + t * t * cb.wy;
            segs.push({ ax: px, ay: py, bx: nx, by: ny });
            px = nx;
            py = ny;
        }
        return segs;
    }

    for (const [a, b, kind, cost] of EDGES) {
        const key = edgeKey(a, b);
        const ca = CITY_MAP[a];
        const cb = CITY_MAP[b];
        const segments = buildEdgeWorldSegments(ca, cb, kind);
        const edgeObj = { a, b, kind, cost, key, segments };
        EDGE_MAP[key] = edgeObj;
        if (ADJ[a]) ADJ[a].push({ to: b, kind, cost, key });
        if (ADJ[b]) ADJ[b].push({ to: a, kind, cost, key });
    }

    // ================= AUDIO ENGINE =================
    const AudioFX = {
        ctx: null,
        enabled: true,
        musicEnabled: true,
        sfxVolume: 0.7,
        musicVolume: 0.35,
        sfxBus: null,
        musicBus: null,
        musicTimer: null,
        musicStep: 0,
        musicMelody: [261.63, 329.63, 392, 523.25, 392, 329.63, 293.66, 349.23, 440, 587.33, 440, 349.23],
        musicBass: [130.81, 174.61, 146.83, 196],
        resumePromise: null,
        warnedUnavailable: false,
        lastHitTime: -Infinity,
        lastAccelTime: -Infinity,
        lastEngineUpdate: -Infinity,
        engineOscillator: null,
        engineGain: null,
        engineAudible: false,
        ensure(userGesture = false) {
            if (!this.ctx) {
                const AC = window.AudioContext || window.webkitAudioContext;
                if (!AC) {
                    if (!this.warnedUnavailable) {
                        console.warn('Web Audio is unavailable; gameplay will continue without audio.');
                        this.warnedUnavailable = true;
                    }
                    return null;
                }
                this.ctx = new AC();
                this.sfxBus = this.ctx.createGain();
                this.musicBus = this.ctx.createGain();
                this.sfxBus.gain.value = this.enabled ? this.sfxVolume : 0;
                this.musicBus.gain.value = this.musicEnabled ? this.musicVolume : 0;
                this.sfxBus.connect(this.ctx.destination);
                this.musicBus.connect(this.ctx.destination);
            }
            if (userGesture && this.ctx.state === 'suspended' && !this.resumePromise) {
                this.resumePromise = this.ctx.resume()
                    .catch((error) => console.warn('Could not resume game audio.', error))
                    .finally(() => { this.resumePromise = null; });
            }
            return this.ctx;
        },
        setBusGain(bus, value) {
            if (!bus || !this.ctx) return;
            bus.gain.cancelScheduledValues(this.ctx.currentTime);
            bus.gain.setTargetAtTime(value, this.ctx.currentTime, 0.035);
        },
        setSfxEnabled(enabled) {
            this.enabled = enabled;
            this.setBusGain(this.sfxBus, enabled ? this.sfxVolume : 0);
            if (!enabled) this.stopEngine();
        },
        setMusicEnabled(enabled) {
            this.musicEnabled = enabled;
            if (enabled && game.mode === 'PLAYING') this.startMusic();
            else {
                if (!enabled) this.stopMusic();
                this.setBusGain(this.musicBus, enabled ? this.musicVolume : 0);
            }
        },
        setSfxVolume(volume) {
            this.sfxVolume = volume;
            this.setBusGain(this.sfxBus, this.enabled ? volume : 0);
        },
        setMusicVolume(volume) {
            this.musicVolume = volume;
            if (volume > 0 && this.musicEnabled && game.mode === 'PLAYING') this.startMusic();
            else this.setBusGain(this.musicBus, this.musicEnabled ? volume : 0);
            if (volume === 0) this.stopMusic();
        },
        ensureEngine() {
            if (!this.enabled) return null;
            const ac = this.ensure();
            if (!ac) return null;
            if (!this.engineOscillator) {
                this.engineOscillator = ac.createOscillator();
                this.engineGain = ac.createGain();
                this.engineOscillator.type = 'triangle';
                this.engineOscillator.frequency.value = 48;
                this.engineGain.gain.value = 0.0001;
                this.engineOscillator.connect(this.engineGain);
                this.engineGain.connect(this.sfxBus);
                this.engineOscillator.start();
            }
            return ac;
        },
        updateEngine(throttle, speed) {
            if (!this.enabled) {
                this.stopEngine();
                return;
            }
            const ac = this.ensureEngine();
            if (!ac || !this.engineGain || !this.engineOscillator) return;
            if (ac.currentTime - this.lastEngineUpdate < 0.08) return;
            this.lastEngineUpdate = ac.currentTime;
            const speedRatio = Math.min(1, speed / 195);
            this.engineOscillator.frequency.setTargetAtTime(
                48 + throttle * 46 + speedRatio * 42,
                ac.currentTime,
                0.08
            );
            this.engineGain.gain.setTargetAtTime(
                0.0001 + throttle * 0.009 + speedRatio * 0.003,
                ac.currentTime,
                0.1
            );
            this.engineAudible = throttle > 0.01 || speedRatio > 0.02;
        },
        stopEngine() {
            if (this.ctx && this.engineGain && this.engineAudible) {
                this.engineGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.06);
                this.engineAudible = false;
            }
        },
        accelerate() {
            if (!this.enabled) return;
            const now = performance.now();
            if (now - this.lastAccelTime < 180) return;
            this.lastAccelTime = now;
            this.tone(105, 0.13, 'sawtooth', 0.018);
            this.tone(145, 0.15, 'triangle', 0.014, 0.045);
        },
        brake() {
            if (!this.enabled) return;
            this.tone(210, 0.09, 'sawtooth', 0.018);
            this.tone(125, 0.13, 'triangle', 0.014, 0.04);
        },
        tone(freq, dur, type = 'sine', vol = 0.08, delay = 0) {
            if (!this.enabled || vol <= 0) return;
            const ac = this.ensure();
            if (!ac || !this.sfxBus) return;
            const now = ac.currentTime + delay;
            const osc = ac.createOscillator();
            const gain = ac.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.setValueAtTime(0.001, now);
            gain.gain.exponentialRampToValueAtTime(vol, now + 0.012);
            gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
            osc.connect(gain);
            gain.connect(this.sfxBus);
            osc.start(now);
            osc.stop(now + dur + 0.02);
            osc.addEventListener('ended', () => {
                osc.disconnect();
                gain.disconnect();
            }, { once: true });
        },
        musicTone(freq, dur, vol, type) {
            const ac = this.ensure();
            if (!ac || !this.musicBus || !this.musicEnabled || this.musicVolume <= 0) return;
            const now = ac.currentTime;
            const osc = ac.createOscillator();
            const gain = ac.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.exponentialRampToValueAtTime(vol, now + 0.06);
            gain.gain.setTargetAtTime(0.0001, now + dur * 0.55, Math.max(0.04, dur * 0.18));
            osc.connect(gain);
            gain.connect(this.musicBus);
            osc.start(now);
            osc.stop(now + dur + 0.12);
            osc.addEventListener('ended', () => {
                osc.disconnect();
                gain.disconnect();
            }, { once: true });
        },
        playMusicStep() {
            const step = this.musicStep++;
            this.musicTone(this.musicMelody[step % this.musicMelody.length], 0.48, 0.075, 'sine');
            if (step % 3 === 0) {
                this.musicTone(
                    this.musicBass[Math.floor(step / 3) % this.musicBass.length],
                    0.9,
                    0.028,
                    'triangle'
                );
            }
        },
        startMusic() {
            if (!this.musicEnabled || this.musicVolume <= 0 || this.musicTimer) return;
            const ac = this.ensure(true);
            if (!ac || !this.musicBus) return;
            this.setBusGain(this.musicBus, this.musicVolume);
            this.playMusicStep();
            this.musicTimer = window.setInterval(() => this.playMusicStep(), 520);
        },
        stopMusic() {
            if (this.musicTimer) {
                window.clearInterval(this.musicTimer);
                this.musicTimer = null;
            }
        },
        pauseMusic() {
            this.stopMusic();
            this.setBusGain(this.musicBus, 0);
        },
        stamp() {
            this.tone(523.25, 0.14, 'triangle', 0.09, 0);
            this.tone(659.25, 0.18, 'triangle', 0.09, 0.08);
            this.tone(783.99, 0.24, 'sine', 0.08, 0.16);
        },
        key() {
            this.tone(587.33, 0.12, 'sine', 0.08, 0);
            this.tone(880, 0.18, 'triangle', 0.09, 0.07);
            this.tone(1174.66, 0.25, 'sine', 0.08, 0.14);
        },
        fuel() {
            this.tone(440, 0.1, 'sine', 0.07, 0);
            this.tone(660, 0.16, 'sine', 0.07, 0.06);
        },
        portal() {
            this.tone(330, 0.18, 'sine', 0.08, 0);
            this.tone(660, 0.22, 'triangle', 0.09, 0.05);
            this.tone(990, 0.26, 'sine', 0.07, 0.1);
        },
        discover() {
            this.tone(659.25, 0.12, 'sine', 0.07);
            this.tone(880, 0.16, 'triangle', 0.075, 0.09);
            this.tone(1046.5, 0.22, 'sine', 0.08, 0.19);
        },
        collide() {
            const now = performance.now();
            if (now - this.lastHitTime < 180) return;
            this.lastHitTime = now;
            this.tone(135, 0.1, 'sawtooth', 0.055, 0);
            this.tone(95, 0.12, 'triangle', 0.05, 0.03);
        },
        win() {
            [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
                this.tone(f, 0.28, 'triangle', 0.09, i * 0.1);
            });
        },
        lose() {
            [349.23, 311.13, 261.63].forEach((f, i) => {
                this.tone(f, 0.25, 'sawtooth', 0.055, i * 0.14);
            });
        }
    };

    // ================= SAVE DATA =================
    function createDefaultSave() {
        return {
            saveVersion: SAVE_VERSION,
            stars: {},
            scores: {},
            progress: {},
            completedDestinations: {},
            highScore: 0,
            levelStats: {},
            challengeCompletions: {},
            countdownEnabled: false,
            guidanceEnabled: true,
            miniMapExpanded: false,
            unlockedLevel: 1,
            discoveredCountries: [],
            achievements: {},
            activeRun: null,
            sound: true,
            musicEnabled: true,
            sfxVolume: 0.7,
            musicVolume: 0.35
        };
    }

    function isPlainRecord(value) {
        return value !== null && typeof value === 'object' && !Array.isArray(value);
    }

    function clampSavedNumber(value, min, max, fallback = min) {
        const number = Number(value);
        return Number.isFinite(number) ? Math.max(min, Math.min(max, number)) : fallback;
    }

    function sanitizeActiveRun(run) {
        if (!isPlainRecord(run)) return null;
        const levelIndex = Number(run.levelIndex);
        if (!Number.isInteger(levelIndex) || levelIndex < 0 || levelIndex >= LEVELS.length) return null;

        const level = LEVELS[levelIndex];
        const targets = [...level.checkpoints, level.destination];
        const targetIndices = Array.isArray(run.completedTargets)
            ? [...new Set(run.completedTargets
                .map(Number)
                .filter((index) => Number.isInteger(index) && index >= 0 && index < targets.length))]
            : [];
        let missionIndex = Math.floor(clampSavedNumber(run.missionIndex, 0, targets.length));
        if (level.targetMode === 'parallel') {
            missionIndex = targetIndices.length;
        } else {
            while (missionIndex > 0 && !targetIndices.includes(missionIndex - 1)) missionIndex -= 1;
            targetIndices.splice(0, targetIndices.length, ...targetIndices.filter((index) => index < missionIndex));
        }
        if (missionIndex >= targets.length) return null;

        const validCities = new Set(CITIES.map((city) => city.id));
        const validCountries = new Set(CITIES.map((city) => city.country));
        const readStringSet = (value, allowed = null) =>
            Array.isArray(value)
                ? [...new Set(value.filter((item) =>
                    typeof item === 'string' && (!allowed || allowed.has(item))
                ))]
                : [];
        const vehicleState = isPlainRecord(run.vehicle) ? run.vehicle : {};
        const savedAngle = Number(vehicleState.angle);
        const challenge = level.challenge;
        const maxChallengeProgress = challenge.type === 'route'
            ? challenge.waypoints.length
            : challenge.type === 'country-sprint'
                ? challenge.countryGoal
                : 1;

        return {
            levelIndex,
            vehicle: {
                x: clampSavedNumber(vehicleState.x, 0, WORLD_W, CITY_MAP[level.start].wx),
                y: clampSavedNumber(vehicleState.y, 0, WORLD_H, CITY_MAP[level.start].wy),
                vx: clampSavedNumber(vehicleState.vx, -1000, 1000, 0),
                vy: clampSavedNumber(vehicleState.vy, -1000, 1000, 0),
                angle: Number.isFinite(savedAngle)
                    ? Math.atan2(Math.sin(savedAngle), Math.cos(savedAngle))
                    : 0
            },
            fuel: clampSavedNumber(run.fuel, 0, level.maxFuel, level.maxFuel),
            score: clampSavedNumber(run.score, 0, 100000000),
            elapsed: clampSavedNumber(run.elapsed, 0, 10000000),
            countdownEnabled: run.countdownEnabled === true,
            missionIndex,
            completedTargets: targetIndices,
            visitedCities: readStringSet(run.visitedCities, validCities),
            visitedCountriesThisRun: readStringSet(run.visitedCountriesThisRun, validCountries),
            collectedStamps: readStringSet(run.collectedStamps, new Set(level.checkpoints)),
            collectedKeys: readStringSet(run.collectedKeys, new Set(level.keys.map((key) => key.id))),
            collectedBonuses: readStringSet(run.collectedBonuses, new Set(level.bonuses.map((bonus) => bonus.city))),
            revealedTargets: Array.isArray(run.revealedTargets)
                ? [...new Set(run.revealedTargets
                    .map(Number)
                    .filter((index) => Number.isInteger(index) && index >= 0 && index < targets.length))]
                : [],
            checkedDecoys: readStringSet(run.checkedDecoys, new Set(level.decoys || [])),
            challengeStatus: ['active', 'complete', 'failed'].includes(run.challengeStatus)
                ? run.challengeStatus
                : 'active',
            challengeProgress: Math.floor(clampSavedNumber(run.challengeProgress, 0, maxChallengeProgress)),
            challengeReward: clampSavedNumber(run.challengeReward, 0, challenge.reward || 0),
            challengeCurrentCity: validCities.has(run.challengeCurrentCity) ? run.challengeCurrentCity : level.start,
            collisionCount: Math.floor(clampSavedNumber(run.collisionCount, 0, 100000)),
            navigationMistakes: Math.floor(clampSavedNumber(run.navigationMistakes, 0, 100000)),
            portalUses: Math.floor(clampSavedNumber(run.portalUses, 0, 100000))
        };
    }

    function loadSave() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (!isPlainRecord(parsed)) throw new Error('Saved progress has an invalid format.');
                const readLevelMap = (source, min, max) => {
                    const result = {};
                    if (!isPlainRecord(source)) return result;
                    for (const level of LEVELS) {
                        if (source[level.id] === undefined) continue;
                        result[level.id] = clampSavedNumber(source[level.id], min, max);
                    }
                    return result;
                };
                const stars = readLevelMap(parsed.stars, 0, 3);
                const scores = readLevelMap(parsed.scores, 0, 100000000);
                const progress = readLevelMap(parsed.progress, 0, 100);
                for (const level of LEVELS) {
                    if (stars[level.id] !== undefined) stars[level.id] = Math.floor(stars[level.id]);
                    if (scores[level.id] !== undefined) scores[level.id] = Math.floor(scores[level.id]);
                }
                const levelStats = {};
                const challengeCompletions = {};
                const completedDestinations = {};
                for (const level of LEVELS) {
                    if (isPlainRecord(parsed.levelStats && parsed.levelStats[level.id])) {
                        levelStats[level.id] = parsed.levelStats[level.id];
                    }
                    if (parsed.challengeCompletions && parsed.challengeCompletions[level.id] === true) {
                        challengeCompletions[level.id] = true;
                    }
                    const validTargets = new Set([...level.checkpoints, level.destination]);
                    const savedTargets = parsed.completedDestinations && parsed.completedDestinations[level.id];
                    const targets = Array.isArray(savedTargets)
                        ? savedTargets.filter((cityId) => validTargets.has(cityId))
                        : (stars[level.id] > 0 ? [...validTargets] : []);
                    if (targets.length) completedDestinations[level.id] = [...new Set(targets)];
                }
                const legacyHighScore = LEVELS.reduce((highest, lvl) => {
                    const score = Number(scores[lvl.id]);
                    return Number.isFinite(score) ? Math.max(highest, score) : highest;
                }, 0);
                const savedHighScore = Number(parsed.highScore);
                const savedSfxVolume = Number(parsed.sfxVolume);
                const savedMusicVolume = Number(parsed.musicVolume);
                let legacyUnlock = 1;
                for (const lvl of LEVELS) {
                    if ((stars[lvl.id] || 0) > 0) legacyUnlock = Math.min(LEVELS[LEVELS.length - 1].id, lvl.id + 1);
                    else break;
                }
                const savedUnlock = Number.isInteger(parsed.unlockedLevel) ? parsed.unlockedLevel : 1;
                return {
                    saveVersion: SAVE_VERSION,
                    stars,
                    scores,
                    progress,
                    completedDestinations,
                    highScore: Number.isFinite(savedHighScore) ? Math.max(legacyHighScore, savedHighScore) : legacyHighScore,
                    levelStats,
                    challengeCompletions,
                    countdownEnabled: parsed.countdownEnabled === true,
                    guidanceEnabled: parsed.guidanceEnabled !== false,
                    miniMapExpanded: parsed.miniMapExpanded === true,
                    unlockedLevel: Math.max(legacyUnlock, Math.max(1, Math.min(LEVELS[LEVELS.length - 1].id, savedUnlock))),
                    discoveredCountries: Array.isArray(parsed.discoveredCountries)
                        ? [...new Set(parsed.discoveredCountries.filter((country) =>
                            typeof country === 'string' && CITIES.some((city) => city.country === country)
                        ))]
                        : [],
                    achievements: Object.fromEntries(ACHIEVEMENTS
                        .filter((achievement) => parsed.achievements && parsed.achievements[achievement.id] === true)
                        .map((achievement) => [achievement.id, true])),
                    activeRun: sanitizeActiveRun(parsed.activeRun),
                    sound: parsed.sound !== false,
                    musicEnabled: parsed.musicEnabled !== false,
                    sfxVolume: Number.isFinite(savedSfxVolume)
                        ? Math.max(0, Math.min(1, savedSfxVolume))
                        : 0.7,
                    musicVolume: Number.isFinite(savedMusicVolume)
                        ? Math.max(0, Math.min(1, savedMusicVolume))
                        : 0.35
                };
            }
        } catch (error) {
            console.warn('Could not load Geography Maze progress from localStorage.', error);
        }
        return createDefaultSave();
    }

    let storageWriteWarningShown = false;

    function persistSave() {
        try {
            saveData.saveVersion = SAVE_VERSION;
            localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData));
            storageWriteWarningShown = false;
            return true;
        } catch (error) {
            if (!storageWriteWarningShown) {
                storageWriteWarningShown = true;
                console.warn('Could not save Geography Maze progress to localStorage.', error);
                showToast('Progress could not be saved in this browser. Check storage permissions or available space.', 5000);
            }
            return false;
        }
    }

    const saveData = loadSave();
    AudioFX.enabled = saveData.sound;
    AudioFX.musicEnabled = saveData.musicEnabled;
    AudioFX.sfxVolume = saveData.sfxVolume;
    AudioFX.musicVolume = saveData.musicVolume;

    // ================= VIEWPORT & CAMERA =================
    let viewWidth = 1280;
    let viewHeight = 720;
    let dpr = 1;

    const camera = {
        zoom: 1,
        targetZoom: 1,
        panX: 0,
        targetPanX: 0,
        panY: 0,
        targetPanY: 0,
        followVehicle: false,
        shake: 0,
        dragging: false,
        dragStartX: 0,
        dragStartY: 0
    };

    const pointer = {
        sx: -9999,
        sy: -9999,
        hoveredCity: null,
        hoveredCountry: null,
        hoveredEdge: null
    };

    const keysDown = new Set();

    // Ambient clouds
    const clouds = Array.from({ length: 8 }, (_, i) => ({
        nx: (i * 0.14 + 0.05) % 1,
        ny: 0.1 + ((i * 0.23) % 0.78),
        rx: 0.04 + (i % 3) * 0.022,
        ry: 0.015 + (i % 2) * 0.008,
        speed: 0.003 + (i % 4) * 0.0012
    }));

    // Controllable Racing Vehicle State (in WORLD_W x WORLD_H space)
    const vehicle = {
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        angle: 0,
        steerAngle: 0, // visual front wheel angle
        throttle: 0,   // 0..1
        braking: false,
        speed: 0,
        boostTimer: 0,
        portalCooldown: 0,
        speedPenaltyTimer: 0,
        controlLockTimer: 0,
        steerDampTimer: 0,
        restrictionLabel: '',
        lastHitToast: 0,
        skidMarks: []
    };

    // Game State
    const game = {
        mode: 'START', // START | LEVEL_SELECT | INSTRUCTIONS | PLAYING | PAUSED | RESULT
        returnMode: 'START',
        levelIndex: 0,
        level: LEVELS[0],
        nearestCity: LEVELS[0].start,
        fuel: 100,
        maxFuel: 100,
        score: 0,
        elapsed: 0,
        countdownEnabled: false,
        challengeStatus: 'active',
        challengeProgress: 0,
        challengeReward: 0,
        challengeCurrentCity: null,
        collisionCount: 0,
        lastCollisionAt: -Infinity,
        achievementsThisRun: [],
        visitedCities: new Set(),
        visitedCountriesThisRun: new Set(),
        collectedStamps: new Set(),
        collectedKeys: new Set(),
        collectedBonuses: new Set(),
        portalUses: 0,
        blockedMap: new Map(),
        lockedMap: new Map(),
        obstacles: [],
        hazards: [],
        portals: [],
        nearbyPortal: null,
        missionTargets: [],
        missionIndex: 0,
        completedTargets: new Set(),
        revealedTargets: new Set(),
        navigationMistakes: 0,
        checkedDecoys: new Set(),
        countryFlash: null,
        feedbackState: '',
        feedbackTimer: 0,
        guidanceEnabled: saveData.guidanceEnabled,
        currentCountryName: '',
        currentCountryId: null,
        hintPath: [],
        hintTimer: 0,
        particles: [],
        visualPulses: [],
        floatingTexts: [],
        toastTimer: 0
    };

    let lastActiveRunSaveAt = 0;

    function persistActiveRun() {
        if (!game.missionTargets.length) return false;
        if (game.missionIndex >= game.missionTargets.length) {
            saveData.activeRun = null;
            const stored = persistSave();
            lastActiveRunSaveAt = performance.now();
            return stored;
        }
        const activeScreen = ['PLAYING', 'PAUSED'].includes(game.mode) ||
            (['INSTRUCTIONS', 'LEVEL_SELECT'].includes(game.mode) &&
                ['PLAYING', 'PAUSED'].includes(game.returnMode));
        if (!activeScreen) return false;

        saveData.activeRun = {
            levelIndex: game.levelIndex,
            vehicle: {
                x: vehicle.x,
                y: vehicle.y,
                vx: vehicle.vx,
                vy: vehicle.vy,
                angle: vehicle.angle
            },
            fuel: game.fuel,
            score: game.score,
            elapsed: game.elapsed,
            countdownEnabled: game.countdownEnabled,
            missionIndex: game.missionIndex,
            completedTargets: [...game.completedTargets],
            visitedCities: [...game.visitedCities],
            visitedCountriesThisRun: [...game.visitedCountriesThisRun],
            collectedStamps: [...game.collectedStamps],
            collectedKeys: [...game.collectedKeys],
            collectedBonuses: [...game.collectedBonuses],
            revealedTargets: [...game.revealedTargets],
            checkedDecoys: [...game.checkedDecoys],
            challengeStatus: game.challengeStatus,
            challengeProgress: game.challengeProgress,
            challengeReward: game.challengeReward,
            challengeCurrentCity: game.challengeCurrentCity,
            collisionCount: game.collisionCount,
            navigationMistakes: game.navigationMistakes,
            portalUses: game.portalUses
        };
        const stored = persistSave();
        lastActiveRunSaveAt = performance.now();
        return stored;
    }

    function isLevelUnlocked(index) {
        return index >= 0 && index < LEVELS.length && LEVELS[index].id <= saveData.unlockedLevel;
    }

    function getLevelProgress(levelId) {
        const parsedProgress = Number(saveData.progress[levelId]);
        const savedProgress = Number.isFinite(parsedProgress) ? parsedProgress : 0;
        const completedProgress = (saveData.stars[levelId] || 0) > 0 ? 100 : 0;
        return Math.max(completedProgress, Math.min(100, Math.max(0, Math.floor(savedProgress))));
    }

    function persistLevelProgress(cityId) {
        const progress = Math.round((game.missionIndex / game.missionTargets.length) * 100);
        saveData.progress[game.level.id] = Math.max(getLevelProgress(game.level.id), progress);
        const completed = new Set(saveData.completedDestinations[game.level.id] || []);
        if (cityId) completed.add(cityId);
        saveData.completedDestinations[game.level.id] = [...completed];
        persistActiveRun();
    }

    function getNavigationAccuracy() {
        const attempts = game.missionIndex + game.navigationMistakes;
        return attempts ? Math.round((game.missionIndex / attempts) * 100) : 100;
    }

    function getRunPerformance() {
        const rewardsCollected =
            game.collectedStamps.size + game.collectedKeys.size + game.collectedBonuses.size;
        return {
            countriesVisited: game.visitedCountriesThisRun.size,
            rewardsCollected,
            stampsCollected: game.collectedStamps.size,
            targetsCompleted: game.missionIndex,
            permitsCollected: game.collectedKeys.size,
            pickupsCollected: game.collectedBonuses.size,
            portalUses: game.portalUses,
            collisions: game.collisionCount,
            navigationMistakes: game.navigationMistakes,
            navigationAccuracy: getNavigationAccuracy(),
            challengeStatus: game.challengeStatus,
            challengeReward: game.challengeReward
        };
    }

    function updateChallengeUI() {
        const challenge = game.level.challenge;
        if (!challenge) return;

        challengeTitle.textContent = challenge.title;
        challengeDescription.textContent = challenge.description;
        challengeStatus.textContent = game.challengeStatus === 'complete'
            ? 'COMPLETE'
            : game.challengeStatus === 'failed'
                ? 'MISSED'
                : 'IN PROGRESS';
        challengeStatus.dataset.state = game.challengeStatus;

        let progress = 0;
        if (challenge.type === 'clean-run') {
            progress = game.challengeStatus === 'complete' ? 100 : 0;
            challengeProgressText.textContent = `${game.collisionCount} collisions · finish the route clean`;
        } else if (challenge.type === 'country-sprint') {
            progress = Math.min(100, (game.visitedCountriesThisRun.size / challenge.countryGoal) * 100);
            const timeLeft = Math.max(0, challenge.deadlineSeconds - game.elapsed);
            challengeProgressText.textContent =
                `${game.visitedCountriesThisRun.size}/${challenge.countryGoal} countries · ${formatTime(timeLeft)} left`;
        } else {
            const total = challenge.waypoints.length;
            progress = Math.min(100, (game.challengeProgress / total) * 100);
            const nextCity = challenge.waypoints[game.challengeProgress];
            const nextName = nextCity ? CITY_MAP[nextCity].name : 'destination reached';
            challengeProgressText.textContent =
                `Path ${game.challengeProgress}/${total} · Next: ${nextName}`;
        }

        if (game.challengeStatus === 'complete') progress = 100;
        challengeProgressFill.style.width = `${progress}%`;
    }

    function completeRunChallenge() {
        if (game.challengeStatus !== 'active') return;
        const challenge = game.level.challenge;
        game.challengeStatus = 'complete';
        game.challengeReward = challenge.reward;
        saveData.challengeCompletions[game.level.id] = true;
        persistActiveRun();
        updateChallengeUI();
        showToast(`Challenge complete: +${challenge.reward} points!`, 3000);
    }

    function failRunChallenge() {
        if (game.challengeStatus !== 'active') return;
        game.challengeStatus = 'failed';
        updateChallengeUI();
        persistActiveRun();
    }

    function updateChallengeForCity(cityId) {
        if (game.challengeStatus !== 'active') return;
        const challenge = game.level.challenge;

        if (challenge.type === 'country-sprint') {
            if (game.elapsed > challenge.deadlineSeconds) {
                failRunChallenge();
            } else if (game.visitedCountriesThisRun.size >= challenge.countryGoal) {
                completeRunChallenge();
            }
        } else if (challenge.type === 'route') {
            const nextCity = challenge.waypoints[game.challengeProgress];
            if (cityId === nextCity) {
                game.challengeProgress += 1;
                if (game.challengeProgress === challenge.waypoints.length) {
                    completeRunChallenge();
                } else {
                    updateChallengeUI();
                }
            }
        }
    }

    function resolveChallengeAtLevelCompletion() {
        if (game.challengeStatus !== 'active') return;
        if (game.level.challenge.type === 'clean-run' && game.collisionCount === 0) {
            completeRunChallenge();
        } else {
            failRunChallenge();
        }
    }

    function updateCareerProgress() {
        const unlocked = ACHIEVEMENTS.filter((achievement) => saveData.achievements[achievement.id]);
        careerDiscoveries.textContent = `Countries discovered: ${saveData.discoveredCountries.length}`;
        careerCountriesRun.textContent = `Countries visited this level: ${game.visitedCountriesThisRun.size}`;
        careerCollisions.textContent = `Collisions this level: ${game.collisionCount}`;
        careerAccuracy.textContent = `Navigation accuracy: ${getNavigationAccuracy()}%`;
        careerPortals.textContent = `Portal warps: ${game.portalUses}`;
        careerRewards.textContent =
            `Collected rewards: ${game.collectedStamps.size} stamps · ${game.collectedKeys.size} permits · ${game.collectedBonuses.size} pickups`;
        careerAchievements.textContent = unlocked.length
            ? `Achievements ${unlocked.length}/${ACHIEVEMENTS.length}: ${unlocked.map((achievement) => achievement.title).join(', ')}`
            : `Achievements: 0/${ACHIEVEMENTS.length}`;
        careerAchievements.title = unlocked.length
            ? unlocked.map((achievement) => achievement.title).join(', ')
            : 'No achievements unlocked yet';
    }

    function unlockAchievement(id) {
        if (saveData.achievements[id]) return;
        saveData.achievements[id] = true;
        game.achievementsThisRun.push(id);
        persistActiveRun();
        updateCareerProgress();
        const achievement = ACHIEVEMENTS.find((item) => item.id === id);
        if (achievement && game.mode === 'PLAYING') {
            showToast(`Achievement unlocked: ${achievement.title}!`, 2600);
        }
    }

    function recordCollisionPenalty() {
        const now = performance.now();
        if (now - game.lastCollisionAt < 700) return;
        game.lastCollisionAt = now;
        game.collisionCount += 1;
        game.score = Math.max(0, game.score - COLLISION_PENALTY);
        if (game.level.challenge.type === 'clean-run') failRunChallenge();
        updateCareerProgress();
        persistActiveRun();
    }

    // ================= COORDINATE CONVERSIONS =================
    function getBaseMapRect() {
        const padX = Math.max(12, viewWidth * 0.016);
        const padY = Math.max(12, viewHeight * 0.022);
        const availW = Math.max(100, viewWidth - padX * 2);
        const availH = Math.max(100, viewHeight - padY * 2);
        const targetAspect = WORLD_W / WORLD_H;
        let w = availW;
        let h = w / targetAspect;
        if (h > availH) {
            h = availH;
            w = h * targetAspect;
        }
        return {
            x: (viewWidth - w) / 2,
            y: (viewHeight - h) / 2,
            w,
            h
        };
    }

    function normToScreen(nx, ny) {
        const base = getBaseMapRect();
        const cx = viewWidth / 2;
        const cy = viewHeight / 2;
        const bx = base.x + nx * base.w;
        const by = base.y + ny * base.h;
        const shakeX = camera.shake > 0 ? (Math.random() - 0.5) * camera.shake : 0;
        const shakeY = camera.shake > 0 ? (Math.random() - 0.5) * camera.shake : 0;
        return {
            x: (bx - cx) * camera.zoom + cx + camera.panX + shakeX,
            y: (by - cy) * camera.zoom + cy + camera.panY + shakeY
        };
    }

    function worldToScreen(wx, wy) {
        return normToScreen(wx / WORLD_W, wy / WORLD_H);
    }

    function getWorldScale() {
        const base = getBaseMapRect();
        return (base.w / WORLD_W) * camera.zoom;
    }

    function screenToNorm(sx, sy) {
        const base = getBaseMapRect();
        const cx = viewWidth / 2;
        const cy = viewHeight / 2;
        const bx = (sx - cx - camera.panX) / camera.zoom + cx;
        const by = (sy - cy - camera.panY) / camera.zoom + cy;
        return {
            nx: (bx - base.x) / base.w,
            ny: (by - base.y) / base.h
        };
    }

    function clampCameraTargets() {
        camera.targetZoom = Math.max(1, Math.min(4.5, camera.targetZoom));
        const maxPanX = (camera.targetZoom - 1) * viewWidth * 0.48;
        const maxPanY = (camera.targetZoom - 1) * viewHeight * 0.48;
        camera.targetPanX = Math.max(-maxPanX, Math.min(maxPanX, camera.targetPanX));
        camera.targetPanY = Math.max(-maxPanY, Math.min(maxPanY, camera.targetPanY));
    }

    function resetCamera(instant = false) {
        camera.followVehicle = false;
        camera.targetZoom = 1;
        camera.targetPanX = 0;
        camera.targetPanY = 0;
        if (btnCamFollow) btnCamFollow.classList.remove('active');
        if (instant) {
            camera.zoom = 1;
            camera.panX = 0;
            camera.panY = 0;
        }
    }

    function toggleFollowCam() {
        camera.followVehicle = !camera.followVehicle;
        btnCamFollow.classList.toggle('active', camera.followVehicle);
        if (camera.followVehicle) {
            if (camera.targetZoom < 2.0) camera.targetZoom = 2.25;
        } else {
            resetCamera();
        }
    }

    function zoomAt(factor, focalX = viewWidth / 2, focalY = viewHeight / 2) {
        const oldZoom = camera.targetZoom;
        const newZoom = Math.max(1, Math.min(4.5, oldZoom * factor));
        if (Math.abs(newZoom - oldZoom) < 0.001) return;
        if (!camera.followVehicle) {
            const cx = viewWidth / 2;
            const cy = viewHeight / 2;
            const ratio = newZoom / oldZoom;
            camera.targetPanX = (focalX - cx) - (focalX - cx - camera.targetPanX) * ratio;
            camera.targetPanY = (focalY - cy) - (focalY - cy - camera.targetPanY) * ratio;
        }
        camera.targetZoom = newZoom;
        clampCameraTargets();
    }

    // ================= GEOMETRY & COLLISION HELPERS =================
    function closestPointOnSegment(px, py, ax, ay, bx, by) {
        const abx = bx - ax;
        const aby = by - ay;
        const lenSq = abx * abx + aby * aby;
        if (lenSq < 1e-8) return { x: ax, y: ay, t: 0 };
        let t = ((px - ax) * abx + (py - ay) * aby) / lenSq;
        t = Math.max(0, Math.min(1, t));
        return { x: ax + t * abx, y: ay + t * aby, t };
    }

    function pointInRing(nx, ny, ring) {
        let inside = false;
        for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
            const xi = ring[i].nx;
            const yi = ring[i].ny;
            const xj = ring[j].nx;
            const yj = ring[j].ny;
            const intersect =
                yi > ny !== yj > ny &&
                nx < ((xj - xi) * (ny - yi)) / (yj - yi + 1e-12) + xi;
            if (intersect) inside = !inside;
        }
        return inside;
    }

    function findCountryAtNorm(nx, ny) {
        for (let i = COUNTRIES.length - 1; i >= 0; i--) {
            const country = COUNTRIES[i];
            for (const ring of country.normPolygons) {
                if (pointInRing(nx, ny, ring)) return country;
            }
        }
        return null;
    }

    // ================= LEVEL SETUP =================
    function isCityActive(cityId) {
        return !game.level.activeCities || game.level.activeCities.includes(cityId);
    }

    function isEdgeActive(key) {
        const edge = EDGE_MAP[key];
        return !!edge && isCityActive(edge.a) && isCityActive(edge.b);
    }

    function isEdgeOpen(key) {
        if (!isEdgeActive(key)) return false;
        if (game.blockedMap.has(key)) return false;
        const lock = game.lockedMap.get(key);
        if (lock && !game.collectedKeys.has(lock.keyId)) return false;
        return true;
    }

    function buildRuntimeObstacles(lvl) {
        return (lvl.obstacles || []).map((obs) => {
            const ca = CITY_MAP[obs.edge[0]];
            const cb = CITY_MAP[obs.edge[1]];
            const key = edgeKey(obs.edge[0], obs.edge[1]);
            const edgeObj = EDGE_MAP[key];
            // Evaluate base centerline point & tangent along edge
            let p0 = { x: ca.wx, y: ca.wy };
            let p1 = { x: cb.wx, y: cb.wy };
            if (edgeObj && edgeObj.segments.length > 1) {
                const idx = Math.min(
                    edgeObj.segments.length - 1,
                    Math.floor(obs.t * edgeObj.segments.length)
                );
                const s = edgeObj.segments[idx];
                p0 = { x: s.ax, y: s.ay };
                p1 = { x: s.bx, y: s.by };
            }
            const dx = p1.x - p0.x;
            const dy = p1.y - p0.y;
            const len = Math.hypot(dx, dy) || 1;
            const roadAngle = Math.atan2(dy, dx);
            const nx = -dy / len;
            const ny = dx / len;
            const baseT = edgeObj && edgeObj.segments.length > 1 ? 0.5 : obs.t;
            const baseX = p0.x + dx * baseT;
            const baseY = p0.y + dy * baseT;
            return {
                ...obs,
                baseX,
                baseY,
                nx,
                ny,
                angle: obs.perp ? roadAngle + Math.PI / 2 : roadAngle,
                x: baseX + nx * (obs.offset || 0) * CORRIDOR_R,
                y: baseY + ny * (obs.offset || 0) * CORRIDOR_R,
                radius: (obs.radius || 6.0) * 0.84,
                w: (obs.w || 10) * 0.86,
                h: (obs.h || 5.2) * 0.86
            };
        });
    }

    function buildRuntimeHazards(lvl) {
        return (lvl.hazards || []).map((haz) => {
            const ca = CITY_MAP[haz.edge[0]];
            const cb = CITY_MAP[haz.edge[1]];
            const key = edgeKey(haz.edge[0], haz.edge[1]);
            const edgeObj = EDGE_MAP[key];

            let p0 = { x: ca.wx, y: ca.wy };
            let p1 = { x: cb.wx, y: cb.wy };
            if (edgeObj && edgeObj.segments.length > 1) {
                const idx = Math.min(
                    edgeObj.segments.length - 1,
                    Math.floor(haz.t * edgeObj.segments.length)
                );
                const s = edgeObj.segments[idx];
                p0 = { x: s.ax, y: s.ay };
                p1 = { x: s.bx, y: s.by };
            }
            const dx = p1.x - p0.x;
            const dy = p1.y - p0.y;
            const len = Math.hypot(dx, dy) || 1;
            const roadAngle = Math.atan2(dy, dx);
            const tx = dx / len;
            const ty = dy / len;
            const nx = -ty;
            const ny = tx;
            const baseT = edgeObj && edgeObj.segments.length > 1 ? 0.5 : haz.t;
            const anchorX = p0.x + dx * baseT;
            const anchorY = p0.y + dy * baseT;

            return {
                ...haz,
                p0,
                p1,
                dx,
                dy,
                tx,
                ty,
                nx,
                ny,
                roadAngle,
                anchorX,
                anchorY,
                x: anchorX,
                y: anchorY,
                angle: haz.perp ? roadAngle + Math.PI / 2 : roadAngle,
                active: true,
                warning: false,
                radius: (haz.radius || 5.8) * 0.85,
                w: (haz.w || 9.5) * 0.85,
                h: (haz.h || 4.8) * 0.85,
                armLen: (haz.armLen || 11) * 0.85,
                armThick: (haz.armThick || 3.5) * 0.85
            };
        });
    }

    function updateDynamicHazards() {
        const t = game.elapsed;
        for (const h of game.hazards) {
            const phase = h.phase || 0;
            const spd = h.speed || 1.6;
            const amp = (h.amp || 0.5) * CORRIDOR_R;

            if (h.pattern === 'lateral') {
                const off = Math.sin(t * spd + phase) * amp;
                h.x = h.anchorX + h.nx * off;
                h.y = h.anchorY + h.ny * off;
            } else if (h.pattern === 'patrol') {
                const span = (h.span || 0.22) * Math.hypot(h.dx, h.dy);
                const along = Math.sin(t * spd + phase) * span;
                h.x = h.anchorX + h.tx * along;
                h.y = h.anchorY + h.ty * along;
            } else if (h.pattern === 'orbit') {
                const a = t * spd + phase;
                h.x = h.anchorX + h.tx * Math.cos(a) * amp * 1.15 + h.nx * Math.sin(a) * amp * 0.9;
                h.y = h.anchorY + h.ty * Math.cos(a) * amp * 1.15 + h.ny * Math.sin(a) * amp * 0.9;
            } else if (h.pattern === 'figure8') {
                const a = t * spd + phase;
                h.x = h.anchorX + h.tx * Math.sin(a) * amp * 1.2 + h.nx * Math.sin(2 * a) * amp * 0.85;
                h.y = h.anchorY + h.ty * Math.sin(a) * amp * 1.2 + h.ny * Math.sin(2 * a) * amp * 0.85;
            } else if (h.pattern === 'spin') {
                h.angle = h.roadAngle + t * (h.rotSpeed || 2.0);
            } else if (h.pattern === 'pulse') {
                const period = h.period || 4.2;
                const duty = h.duty || 0.45;
                const cyc = ((t + phase) % period) / period;
                h.active = cyc < duty;
                // Flash warning in the last 0.65s before closing
                h.warning = !h.active && cyc > 1 - 0.65 / period;
            }
        }
    }

    function startLevel(index, options = {}) {
        const idx = Math.max(0, Math.min(LEVELS.length - 1, index));
        if (!isLevelUnlocked(idx)) {
            showToast('Complete the previous expedition to unlock this level.', 2400);
            return;
        }
        const lvl = LEVELS[idx];
        const resume = options.resume === true;
        const savedRun = resume ? saveData.activeRun : null;
        if (resume && (!savedRun || savedRun.levelIndex !== idx)) {
            showToast('There is no saved expedition to continue.', 2400);
            return;
        }
        if (!resume && saveData.activeRun && options.skipConfirm !== true) {
            const savedLevel = LEVELS[saveData.activeRun.levelIndex];
            const description = savedLevel
                ? `Your unfinished Level ${savedLevel.id} expedition will be discarded.`
                : 'Your unfinished expedition will be discarded.';
            if (!window.confirm(`Start Level ${lvl.id}? ${description} Completed levels, scores, achievements, and settings will be kept.`)) {
                return;
            }
        }
        if (!resume) saveData.activeRun = null;

        game.levelIndex = idx;
        game.level = lvl;
        game.nearestCity = lvl.start;
        game.fuel = lvl.maxFuel;
        game.maxFuel = lvl.maxFuel;
        game.score = 0;
        game.elapsed = 0;
        game.countdownEnabled = options.resume && saveData.activeRun
            ? saveData.activeRun.countdownEnabled
            : saveData.countdownEnabled;
        game.challengeStatus = 'active';
        game.challengeProgress = 0;
        game.challengeReward = 0;
        game.challengeCurrentCity = lvl.start;
        game.collisionCount = 0;
        game.lastCollisionAt = -Infinity;
        game.achievementsThisRun = [];
        game.visitedCities = new Set([lvl.start]);
        game.visitedCountriesThisRun = new Set([CITY_MAP[lvl.start].country]);
        game.collectedStamps = new Set();
        game.collectedKeys = new Set();
        game.collectedBonuses = new Set();
        game.portalUses = 0;
        game.blockedMap = new Map();
        game.lockedMap = new Map();

        for (const blk of lvl.blockedEdges) {
            game.blockedMap.set(edgeKey(blk.pair[0], blk.pair[1]), blk.reason);
        }
        for (const lck of lvl.lockedEdges) {
            game.lockedMap.set(edgeKey(lck.pair[0], lck.pair[1]), lck);
        }

        game.obstacles = buildRuntimeObstacles(lvl);
        game.hazards = buildRuntimeHazards(lvl);
        game.portals = lvl.portals || [];
        game.nearbyPortal = null;
        game.missionTargets = [...lvl.checkpoints, lvl.destination];
        game.missionIndex = 0;
        game.completedTargets = new Set();
        game.revealedTargets = new Set();
        game.navigationMistakes = 0;
        game.checkedDecoys = new Set();
        game.countryFlash = null;
        game.feedbackState = '';
        game.feedbackTimer = 0;
        game.currentCountryName = CITY_MAP[lvl.start].country;
        game.currentCountryId = (COUNTRY_INTEL[CITY_MAP[lvl.start].country] || {}).countryId || null;
        game.hintPath = [];
        game.hintTimer = 0;
        game.particles = [];
        game.visualPulses = [];
        game.floatingTexts = [];

        // Place vehicle at start city facing an open neighbor road
        const startCity = CITY_MAP[lvl.start];
        vehicle.x = startCity.wx;
        vehicle.y = startCity.wy;
        vehicle.vx = 0;
        vehicle.vy = 0;
        vehicle.speed = 0;
        vehicle.throttle = 0;
        vehicle.braking = false;
        vehicle.steerAngle = 0;
        vehicle.boostTimer = 0;
        vehicle.portalCooldown = 0;
        vehicle.speedPenaltyTimer = 0;
        vehicle.controlLockTimer = 0;
        vehicle.steerDampTimer = 0;
        vehicle.restrictionLabel = '';
        vehicle.skidMarks = [];

        const openAdj = (ADJ[lvl.start] || []).find((e) => isEdgeOpen(e.key));
        if (openAdj) {
            const target = CITY_MAP[openAdj.to];
            vehicle.angle = Math.atan2(target.wy - startCity.wy, target.wx - startCity.wx);
        } else {
            vehicle.angle = 0;
        }

        if (resume) restoreActiveRun(savedRun);
        resetCamera();
        setMode('PLAYING');
        updateCountryNavigation(0);
        updateHUD();
        if (persistActiveRun()) {
            showToast(
                resume
                    ? `Resumed Level ${lvl.id} from your last checkpoint.`
                    : `Expedition ${lvl.id}: Read the clue & drive to the target country!`,
                2800
            );
        }
    }

    function restoreActiveRun(savedRun) {
        game.fuel = savedRun.fuel;
        game.score = savedRun.score;
        game.elapsed = savedRun.elapsed;
        game.missionIndex = savedRun.missionIndex;
        game.completedTargets = new Set(savedRun.completedTargets);
        game.visitedCities = new Set([game.level.start, ...savedRun.visitedCities]);
        game.visitedCountriesThisRun = new Set([
            CITY_MAP[game.level.start].country,
            ...savedRun.visitedCountriesThisRun
        ]);
        game.collectedStamps = new Set(savedRun.collectedStamps);
        game.collectedKeys = new Set(savedRun.collectedKeys);
        game.collectedBonuses = new Set(savedRun.collectedBonuses);
        game.revealedTargets = new Set(savedRun.revealedTargets);
        game.checkedDecoys = new Set(savedRun.checkedDecoys);
        game.challengeStatus = savedRun.challengeStatus;
        game.challengeProgress = savedRun.challengeProgress;
        game.challengeReward = savedRun.challengeReward;
        game.challengeCurrentCity = savedRun.challengeCurrentCity;
        game.collisionCount = savedRun.collisionCount;
        game.navigationMistakes = savedRun.navigationMistakes;
        game.portalUses = savedRun.portalUses;

        vehicle.x = savedRun.vehicle.x;
        vehicle.y = savedRun.vehicle.y;
        vehicle.vx = savedRun.vehicle.vx;
        vehicle.vy = savedRun.vehicle.vy;
        vehicle.speed = Math.hypot(vehicle.vx, vehicle.vy);
        vehicle.angle = savedRun.vehicle.angle;
    }

    // ================= COUNTRY CLUE & NAVIGATION SYSTEM =================
    function getActiveTargetCityId() {
        if (!game.missionTargets.length) return game.level.destination;
        const idx = getActiveTargetIndex();
        return game.missionTargets[idx];
    }

    function isTargetCompleted(index) {
        return game.level.targetMode === 'parallel'
            ? game.completedTargets.has(index)
            : game.missionIndex > index;
    }

    function getActiveTargetIndex() {
        const remaining = game.missionTargets
            .map((cityId, index) => ({ cityId, index }))
            .filter((target) => !isTargetCompleted(target.index));
        if (!remaining.length) return game.missionTargets.length - 1;
        if (game.level.targetMode !== 'parallel') return remaining[0].index;

        return remaining.reduce((nearest, target) => {
            const city = CITY_MAP[target.cityId];
            const nearestCity = CITY_MAP[game.missionTargets[nearest.index]];
            return Math.hypot(vehicle.x - city.wx, vehicle.y - city.wy) <
                Math.hypot(vehicle.x - nearestCity.wx, vehicle.y - nearestCity.wy)
                ? target
                : nearest;
        }).index;
    }

    function getActiveTargetCity() {
        return CITY_MAP[getActiveTargetCityId()];
    }

    function getIntelForCity(city) {
        return COUNTRY_INTEL[city.country] || {
            countryId: null,
            continent: city.continent,
            neighbors: [],
            landmark: city.name,
            geoHint: `Located in ${city.continent}.`
        };
    }

    function getActiveTargetIntel() {
        return getIntelForCity(getActiveTargetCity());
    }

    function getCardinalBearing(dx, dy) {
        // Screen/world y increases downward (South is +dy)
        const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
        if (deg >= -22.5 && deg < 22.5) return 'E';
        if (deg >= 22.5 && deg < 67.5) return 'SE';
        if (deg >= 67.5 && deg < 112.5) return 'S';
        if (deg >= 112.5 && deg < 157.5) return 'SW';
        if (deg >= 157.5 || deg < -157.5) return 'W';
        if (deg >= -157.5 && deg < -112.5) return 'NW';
        if (deg >= -112.5 && deg < -67.5) return 'N';
        return 'NE';
    }

    function updateCountryNavigation(dt) {
        if (game.countryFlash) {
            game.countryFlash.timer -= dt;
            if (game.countryFlash.timer <= 0) game.countryFlash = null;
        }
        if (game.feedbackTimer > 0) {
            game.feedbackTimer -= dt;
            if (game.feedbackTimer <= 0) game.feedbackState = '';
        }

        const polyCountry = findCountryAtNorm(vehicle.x / WORLD_W, vehicle.y / WORLD_H);
        const nearest = CITY_MAP[game.nearestCity];
        if (polyCountry) {
            game.currentCountryName = polyCountry.name;
            game.currentCountryId = polyCountry.id;
        } else if (nearest) {
            game.currentCountryName = `Sea Lane (${nearest.country})`;
            game.currentCountryId = null;
        }

        updateCluePanelUI();
    }

    function updateCluePanelUI() {
        if (game.mode !== 'PLAYING' && game.mode !== 'PAUSED') return;

        const targetCount = game.missionTargets.length;
        const t1Id = game.missionTargets[0];
        const t2Id = game.missionTargets[1];
        const t1City = CITY_MAP[t1Id];
        const t2City = targetCount > 1 ? CITY_MAP[t2Id] : t1City;
        const t1Intel = getIntelForCity(t1City);
        const t2Intel = getIntelForCity(t2City);

        const doneCount = Math.min(targetCount, game.missionIndex);
        const t1Done = isTargetCompleted(0);
        const t2Done = targetCount > 1 && isTargetCompleted(1);
        const hasSecondTarget = targetCount > 1;

        cardT2.classList.toggle('hidden', !hasSecondTarget);
        clueStepLabel.textContent = hasSecondTarget
            ? `${game.level.targetMode === 'parallel' ? 'SIMULTANEOUS' : 'DUAL'} TARGETS • ${doneCount}/${targetCount}`
            : `SINGLE TARGET • ${doneCount}/${targetCount}`;
        dualProgressFill.style.width = `${(doneCount / targetCount) * 100}%`;

        // Populate Target 1 Card
        cardT1.classList.remove('active', 'queued', 'done');
        t1Badge.classList.remove('active', 'queued', 'done');
        if (t1Done) {
            cardT1.classList.add('done');
            t1Badge.classList.add('done');
            t1Badge.textContent = '✓ DONE';
            t1CountryName.textContent = `Target #1: ${t1City.country} (${t1City.name})`;
        } else {
            cardT1.classList.add('active');
            t1Badge.classList.add('active');
            t1Badge.textContent = 'ACTIVE';
            t1CountryName.textContent = game.revealedTargets.has(0)
                ? `Target #1: ${t1City.country} (${t1City.name})`
                : 'Target #1: ??? (Read Clues)';
        }
        t1Continent.textContent = t1Intel.continent;
        t1Landmark.textContent = t1Intel.landmark;
        t1Neighbors.textContent = t1Intel.neighbors.length ? t1Intel.neighbors.join(', ') : 'Island';
        t1Hint.textContent = t1Intel.geoHint;

        // Populate Target 2 Card
        cardT2.classList.remove('active', 'queued', 'done');
        t2Badge.classList.remove('active', 'queued', 'done');
        if (t2Done) {
            cardT2.classList.add('done');
            t2Badge.classList.add('done');
            t2Badge.textContent = '✓ DONE';
            t2CountryName.textContent = `Target #2: ${t2City.country} (${t2City.name})`;
        } else if (t1Done || game.level.targetMode === 'parallel') {
            cardT2.classList.add('active');
            t2Badge.classList.add('active');
            t2Badge.textContent = 'ACTIVE';
            t2CountryName.textContent = game.revealedTargets.has(1)
                ? `Target #2: ${t2City.country} (${t2City.name})`
                : 'Target #2: ??? (Read Clues)';
        } else {
            cardT2.classList.add('queued');
            t2Badge.classList.add('queued');
            t2Badge.textContent = 'AFTER #1';
            t2CountryName.textContent = game.revealedTargets.has(1)
                ? `Target #2: ${t2City.country} (${t2City.name})`
                : 'Target #2: ??? (Read Clues)';
        }
        t2Continent.textContent = t2Intel.continent;
        t2Landmark.textContent = t2Intel.landmark;
        t2Neighbors.textContent = t2Intel.neighbors.length ? t2Intel.neighbors.join(', ') : 'Island';
        t2Hint.textContent = t2Intel.geoHint;

        // Live Vehicle Location & Guidance toward Active Target
        navCurrentCountry.textContent = game.currentCountryName || 'Open Sea';
        const targetCity = getActiveTargetCity();
        const intel = getActiveTargetIntel();
        const activeNum = getActiveTargetIndex() + 1;

        const dx = targetCity.wx - vehicle.x;
        const dy = targetCity.wy - vehicle.y;
        const dist = Math.hypot(dx, dy);
        const km = Math.round(dist * 18);
        const bearing = getCardinalBearing(dx, dy);

        const baseCurName = game.currentCountryName.replace(/^Sea Lane \((.+)\)$/, '$1');
        const inTargetPoly =
            (intel.countryId && game.currentCountryId === intel.countryId) ||
            baseCurName === targetCity.country;
        const inNeighbor = intel.neighbors.some(
            (n) => n.replace(' (sea)', '') === baseCurName
        );

        cluePanel.classList.remove('state-correct', 'state-wrong', 'state-near');
        clueStatusPill.classList.remove('good', 'bad', 'warn');

        if (game.feedbackState === 'correct') {
            cluePanel.classList.add('state-correct');
            clueStatusPill.classList.add('good');
            clueStatusPill.textContent = 'VERIFIED ✓';
            navGuidance.textContent = `Target #${activeNum}: ${bearing} • ${km} km`;
        } else if (game.feedbackState === 'wrong') {
            cluePanel.classList.add('state-wrong');
            clueStatusPill.classList.add('bad');
            clueStatusPill.textContent = 'WRONG TARGET!';
            navGuidance.textContent = `To #${activeNum}: ${bearing} • ${km} km`;
        } else if (inTargetPoly) {
            cluePanel.classList.add('state-near');
            clueStatusPill.classList.add('good');
            clueStatusPill.textContent = `IN TARGET #${activeNum}!`;
            navGuidance.textContent = `Reach Dest #${activeNum} (${bearing}, ${km} km)`;
        } else if (inNeighbor) {
            cluePanel.classList.add('state-near');
            clueStatusPill.classList.add('warn');
            clueStatusPill.textContent = `BORDERING #${activeNum}!`;
            navGuidance.textContent = `Neighbor! To #${activeNum}: ${bearing} (${km} km)`;
        } else {
            clueStatusPill.textContent = `LOCATE #${activeNum}`;
            navGuidance.textContent = `To #${activeNum}: ${bearing} • ${km} km`;
        }
    }

    function revealActiveCountry() {
        if (game.mode !== 'PLAYING') return;
        const idx = getActiveTargetIndex();
        if (game.revealedTargets.has(idx)) return;
        const targetCity = getActiveTargetCity();
        game.revealedTargets.add(idx);
        game.score = Math.max(0, game.score - 50);
        AudioFX.fuel();
        updateHUD();
        updateCluePanelUI();
        persistActiveRun();
        showToast(`Target #${idx + 1} Revealed: ${targetCity.country} (${targetCity.name})`, 2600);
    }

    // ================= PATHFINDER (DIJKSTRA HINT) =================
    function computeOptimalPath() {
        const lvl = game.level;
        const cpIndex = {};
        lvl.checkpoints.forEach((c, i) => (cpIndex[c] = i));
        const keyIndex = {};
        lvl.keys.forEach((k, i) => (keyIndex[k.id] = i));

        let initCpMask = 0;
        lvl.checkpoints.forEach((c, i) => {
            if (game.collectedStamps.has(c)) initCpMask |= 1 << i;
        });
        let initKeyMask = 0;
        lvl.keys.forEach((k, i) => {
            if (game.collectedKeys.has(k.id)) initKeyMask |= 1 << i;
        });

        const targetId = getActiveTargetCityId();

        // Focus pathfinder on current active clue target
        const startState = `${game.nearestCity}|0|${initKeyMask}`;
        const dist = new Map([[startState, 0]]);
        const parent = new Map();
        const queue = [{ state: startState, city: game.nearestCity, cp: 0, km: initKeyMask, cost: 0 }];

        while (queue.length > 0) {
            queue.sort((a, b) => a.cost - b.cost);
            const cur = queue.shift();
            if (cur.cost > (dist.get(cur.state) ?? Infinity)) continue;

            if (cur.city === targetId) {
                const path = [cur.city];
                let s = cur.state;
                let prev = parent.get(s);
                while (prev) {
                    path.unshift(prev.prevCity);
                    s = prev.prevState;
                    prev = parent.get(s);
                }
                return path;
            }

            // Road transitions
            for (const edge of ADJ[cur.city]) {
                if (!isEdgeActive(edge.key) || game.blockedMap.has(edge.key)) continue;
                const lock = game.lockedMap.get(edge.key);
                if (lock) {
                    const ki = keyIndex[lock.keyId];
                    if ((cur.km & (1 << ki)) === 0) continue;
                }
                let nextCp = cur.cp;
                if (edge.to in cpIndex) nextCp |= 1 << cpIndex[edge.to];
                let nextKm = cur.km;
                for (const k of lvl.keys) {
                    if (k.city === edge.to) nextKm |= 1 << keyIndex[k.id];
                }
                const nextState = `${edge.to}|${nextCp}|${nextKm}`;
                const nextCost = cur.cost + edge.cost;
                if (nextCost < (dist.get(nextState) ?? Infinity)) {
                    dist.set(nextState, nextCost);
                    parent.set(nextState, { prevState: cur.state, prevCity: cur.city });
                    queue.push({ state: nextState, city: edge.to, cp: nextCp, km: nextKm, cost: nextCost });
                }
            }

            // Portal transitions
            for (const p of game.portals) {
                let destCity = null;
                if (p.a === cur.city) destCity = p.b;
                else if (p.b === cur.city) destCity = p.a;
                if (!destCity) continue;

                let nextCp = cur.cp;
                if (destCity in cpIndex) nextCp |= 1 << cpIndex[destCity];
                let nextKm = cur.km;
                for (const k of lvl.keys) {
                    if (k.city === destCity) nextKm |= 1 << keyIndex[k.id];
                }
                const nextState = `${destCity}|${nextCp}|${nextKm}`;
                const nextCost = cur.cost + 0.5;
                if (nextCost < (dist.get(nextState) ?? Infinity)) {
                    dist.set(nextState, nextCost);
                    parent.set(nextState, { prevState: cur.state, prevCity: cur.city });
                    queue.push({ state: nextState, city: destCity, cp: nextCp, km: nextKm, cost: nextCost });
                }
            }
        }
        return [];
    }

    // ================= VEHICLE PHYSICS & COLLISIONS =================
    function updateVehiclePhysics(dt) {
        if (vehicle.boostTimer > 0) vehicle.boostTimer = Math.max(0, vehicle.boostTimer - dt);
        if (vehicle.portalCooldown > 0) vehicle.portalCooldown = Math.max(0, vehicle.portalCooldown - dt);
        if (vehicle.speedPenaltyTimer > 0) vehicle.speedPenaltyTimer = Math.max(0, vehicle.speedPenaltyTimer - dt);
        if (vehicle.controlLockTimer > 0) vehicle.controlLockTimer = Math.max(0, vehicle.controlLockTimer - dt);
        if (vehicle.steerDampTimer > 0) vehicle.steerDampTimer = Math.max(0, vehicle.steerDampTimer - dt);

        const lockedOut = vehicle.controlLockTimer > 0;
        const accelPressed = !lockedOut && (keysDown.has('w') || keysDown.has('arrowup'));
        const brakePressed = !lockedOut && (keysDown.has('s') || keysDown.has('arrowdown'));
        const leftPressed = !lockedOut && (keysDown.has('a') || keysDown.has('arrowleft'));
        const rightPressed = !lockedOut && (keysDown.has('d') || keysDown.has('arrowright'));

        const steerInput = (rightPressed ? 1 : 0) - (leftPressed ? 1 : 0);
        vehicle.steerAngle += (steerInput * 0.48 - vehicle.steerAngle) * Math.min(1, dt * 14);
        if (brakePressed && !vehicle.braking) AudioFX.brake();
        vehicle.braking = brakePressed;

        const cosA = Math.cos(vehicle.angle);
        const sinA = Math.sin(vehicle.angle);
        // Decompose velocity into forward & lateral components
        let forwardVel = vehicle.vx * cosA + vehicle.vy * sinA;
        let lateralVel = -vehicle.vx * sinA + vehicle.vy * cosA;

        const slowed = vehicle.speedPenaltyTimer > 0;
        const dampened = vehicle.steerDampTimer > 0;
        const maxFwd = slowed ? 92 : vehicle.boostTimer > 0 ? 255 : 195;
        const maxRev = slowed ? -48 : -88;
        const baseAccel = vehicle.boostTimer > 0 ? 430 : 320;
        const accelRate = dampened ? baseAccel * 0.58 : baseAccel;
        const brakeRate = 430;
        const revRate = dampened ? 120 : 185;

        if (accelPressed) {
            forwardVel += accelRate * dt;
            vehicle.throttle = Math.min(1, vehicle.throttle + dt * 6);
        } else if (brakePressed) {
            if (forwardVel > 12) {
                forwardVel -= brakeRate * dt;
            } else {
                forwardVel -= revRate * dt;
            }
            vehicle.throttle = Math.max(0, vehicle.throttle - dt * 8);
        } else {
            // Smooth rolling friction (stronger drag when restricted/slowed)
            const drag = dampened ? 4.2 : 2.6;
            forwardVel *= Math.exp(-drag * dt);
            if (Math.abs(forwardVel) < 1.2) forwardVel = 0;
            vehicle.throttle = Math.max(0, vehicle.throttle - dt * 5);
        }

        // Clamp forward & reverse velocity limits
        forwardVel = Math.max(maxRev, Math.min(maxFwd, forwardVel));

        // Steering & rotation (scales smoothly with speed + low-speed pivot assist)
        const speedNorm = Math.min(1, Math.abs(forwardVel) / 75);
        const turnFactor = 0.52 + 0.48 * speedNorm;
        const reverseSign = forwardVel < -4 ? -1 : 1;
        const turnRate = dampened ? 2.15 : 3.45;
        vehicle.angle += steerInput * turnRate * turnFactor * reverseSign * dt;

        // Lateral tire grip (drifts slightly at high speed, settles quickly)
        lateralVel *= Math.exp(-8.5 * dt);

        // Reconstruct world velocity
        const newCos = Math.cos(vehicle.angle);
        const newSin = Math.sin(vehicle.angle);
        vehicle.vx = forwardVel * newCos - lateralVel * newSin;
        vehicle.vy = forwardVel * newSin + lateralVel * newCos;
        vehicle.speed = Math.hypot(vehicle.vx, vehicle.vy);

        // Integrate position (sub-stepped for impenetrable wall & obstacle collision)
        const prevX = vehicle.x;
        const prevY = vehicle.y;
        const subSteps = 3;
        const subDt = dt / subSteps;
        for (let s = 0; s < subSteps; s++) {
            vehicle.x += vehicle.vx * subDt;
            vehicle.y += vehicle.vy * subDt;
            resolveObstacleCollisions();
            resolveDynamicHazardCollisions();
            resolveWallCollisions();
            resolveObstacleCollisions();
            resolveDynamicHazardCollisions();
        }

        // Fuel consumption proportional to distance traveled
        const distMoved = Math.hypot(vehicle.x - prevX, vehicle.y - prevY);
        if (distMoved > 0.05) {
            game.fuel = Math.max(0, game.fuel - distMoved * 0.0115);
        }

        // Engine glow exhaust & skid/drift trails
        emitVehicleFX(forwardVel, lateralVel, steerInput);

        // Check pickups, portals, checkpoints, and destination
        checkCityAndPortalTriggers();
    }

    function resolveWallCollisions() {
        // Vehicle is valid if inside ANY open road segment capsule OR ANY city plaza circle
        let bestMargin = -Infinity;
        let bestClosestX = vehicle.x;
        let bestClosestY = vehicle.y;
        let bestAllowed = CORRIDOR_R - VEHICLE_R;

        const maxSegAllowed = CORRIDOR_R - VEHICLE_R;
        const maxCityAllowed = CITY_R - VEHICLE_R;

        for (const c of CITIES) {
            if (!isCityActive(c.id)) continue;
            const dx = vehicle.x - c.wx;
            const dy = vehicle.y - c.wy;
            const d = Math.hypot(dx, dy);
            const margin = maxCityAllowed - d;
            if (margin >= 0) return; // Strictly inside city plaza
            if (margin > bestMargin) {
                bestMargin = margin;
                bestClosestX = c.wx;
                bestClosestY = c.wy;
                bestAllowed = maxCityAllowed;
            }
        }

        for (const key in EDGE_MAP) {
            if (!isEdgeActive(key)) continue;
            if (!isEdgeOpen(key)) continue;
            const edge = EDGE_MAP[key];
            for (const seg of edge.segments) {
                const cp = closestPointOnSegment(vehicle.x, vehicle.y, seg.ax, seg.ay, seg.bx, seg.by);
                const d = Math.hypot(vehicle.x - cp.x, vehicle.y - cp.y);
                const margin = maxSegAllowed - d;
                if (margin >= 0) return; // Strictly inside open corridor
                if (margin > bestMargin) {
                    bestMargin = margin;
                    bestClosestX = cp.x;
                    bestClosestY = cp.y;
                    bestAllowed = maxSegAllowed;
                }
            }
        }

        // Vehicle hit corridor wall — push cleanly back inside & bounce/slide velocity
        const dx = vehicle.x - bestClosestX;
        const dy = vehicle.y - bestClosestY;
        const dist = Math.hypot(dx, dy) || 1;
        const outX = dx / dist;
        const outY = dy / dist;

        vehicle.x = bestClosestX + outX * bestAllowed;
        vehicle.y = bestClosestY + outY * bestAllowed;

        const outwardVel = vehicle.vx * outX + vehicle.vy * outY;
        if (outwardVel > 0) {
            const restitution = 0.28;
            vehicle.vx -= (1 + restitution) * outwardVel * outX;
            vehicle.vy -= (1 + restitution) * outwardVel * outY;
            vehicle.vx *= 0.88;
            vehicle.vy *= 0.88;

            if (outwardVel > 45) {
                recordCollisionPenalty();
                AudioFX.collide();
                camera.shake = Math.min(5, camera.shake + 2.2);
                const sp = worldToScreen(vehicle.x + outX * VEHICLE_R, vehicle.y + outY * VEHICLE_R);
                spawnBurst(sp.x, sp.y, '#fbbf24', 5);
                spawnVisualPulse(sp.x, sp.y, '#fbbf24', 44);
                notifyClosedBoundaryIfNear();
            }
        }
    }

    function notifyClosedBoundaryIfNear() {
        const now = performance.now();
        if (now - vehicle.lastHitToast < 1800) return;

        // Check if near a blocked or locked edge entrance
        for (const key in EDGE_MAP) {
            if (isEdgeOpen(key)) continue;
            const edge = EDGE_MAP[key];
            for (const seg of edge.segments) {
                const cp = closestPointOnSegment(vehicle.x, vehicle.y, seg.ax, seg.ay, seg.bx, seg.by);
                if (Math.hypot(vehicle.x - cp.x, vehicle.y - cp.y) < CORRIDOR_R + 10) {
                    vehicle.lastHitToast = now;
                    if (game.blockedMap.has(key)) {
                        showToast(`Closed Wall: ${game.blockedMap.get(key)}!`, 2000);
                    } else if (game.lockedMap.has(key)) {
                        const lock = game.lockedMap.get(key);
                        const kObj = game.level.keys.find((k) => k.id === lock.keyId);
                        showToast(
                            `${lock.label} Locked — Collect ${kObj ? kObj.label : 'Permit'} in ${kObj ? CITY_MAP[kObj.city].name : ''}!`,
                            2400
                        );
                    }
                    return;
                }
            }
        }
    }

    function resolveOBBCollision(cxBox, cyBox, w, h, angle, onHit) {
        const dx = vehicle.x - cxBox;
        const dy = vehicle.y - cyBox;
        const cos = Math.cos(-angle);
        const sin = Math.sin(-angle);
        const lx = dx * cos - dy * sin;
        const ly = dx * sin + dy * cos;

        const hw = w / 2;
        const hh = h / 2;
        const cx = Math.max(-hw, Math.min(hw, lx));
        const cy = Math.max(-hh, Math.min(hh, ly));
        const distX = lx - cx;
        const distY = ly - cy;
        const distSq = distX * distX + distY * distY;

        if (distSq < VEHICLE_R * VEHICLE_R) {
            const dist = Math.sqrt(distSq) || 0.001;
            let nlx = distX / dist;
            let nly = distY / dist;
            if (distSq < 1e-6) {
                if (hw - Math.abs(lx) < hh - Math.abs(ly)) {
                    nlx = lx >= 0 ? 1 : -1;
                    nly = 0;
                } else {
                    nlx = 0;
                    nly = ly >= 0 ? 1 : -1;
                }
            }
            const pen = VEHICLE_R - dist;
            const wCos = Math.cos(angle);
            const wSin = Math.sin(angle);
            const wx = nlx * wCos - nly * wSin;
            const wy = nlx * wSin + nly * wCos;

            vehicle.x += wx * pen;
            vehicle.y += wy * pen;
            onHit(wx, wy);
        }
    }

    function resolveObstacleCollisions() {
        for (const obs of game.obstacles) {
            if (obs.kind === 'barrier' || obs.kind === 'blocked' || obs.kind === 'restriction') {
                resolveOBBCollision(obs.x, obs.y, obs.w, obs.h, obs.angle, (wx, wy) =>
                    applyObstacleBounce(wx, wy, obs)
                );
            } else {
                // Circle-vs-Circle exact collision (mountain or water zone)
                const dx = vehicle.x - obs.x;
                const dy = vehicle.y - obs.y;
                const minDist = VEHICLE_R + obs.radius;
                const distSq = dx * dx + dy * dy;
                if (distSq < minDist * minDist) {
                    const dist = Math.sqrt(distSq) || 0.001;
                    const nx = dx / dist;
                    const ny = dy / dist;
                    const pen = minDist - dist;
                    vehicle.x += nx * pen;
                    vehicle.y += ny * pen;
                    applyObstacleBounce(nx, ny, obs);
                }
            }
        }
    }

    function resolveDynamicHazardCollisions() {
        for (const h of game.hazards) {
            if (!h.active) continue;

            if (h.kind === 'storm') {
                const dx = vehicle.x - h.x;
                const dy = vehicle.y - h.y;
                const minDist = VEHICLE_R + h.radius;
                const distSq = dx * dx + dy * dy;
                if (distSq < minDist * minDist) {
                    const dist = Math.sqrt(distSq) || 0.001;
                    const nx = dx / dist;
                    const ny = dy / dist;
                    const pen = minDist - dist;
                    vehicle.x += nx * pen;
                    vehicle.y += ny * pen;
                    applyHazardBounce(nx, ny, h);
                }
            } else if (h.kind === 'spinner') {
                // Check both perpendicular rotating arms accurately
                resolveOBBCollision(h.x, h.y, h.armLen, h.armThick, h.angle, (wx, wy) =>
                    applyHazardBounce(wx, wy, h)
                );
                resolveOBBCollision(h.x, h.y, h.armLen, h.armThick, h.angle + Math.PI / 2, (wx, wy) =>
                    applyHazardBounce(wx, wy, h)
                );
            } else {
                // moving-barrier or active temp-roadblock
                resolveOBBCollision(h.x, h.y, h.w, h.h, h.angle, (wx, wy) =>
                    applyHazardBounce(wx, wy, h)
                );
            }
        }
    }

    function applyHazardBounce(nx, ny, haz) {
        const vn = vehicle.vx * nx + vehicle.vy * ny;
        // Apply bounce even if hazard moved into a stationary vehicle (vn <= 0 or gentle push)
        const pushSpeed = vn < 0 ? Math.abs(vn) : 28;
        if (vn < 0) {
            const bounce = haz.kind === 'storm' ? 0.62 : haz.kind === 'spinner' ? 0.68 : 0.5;
            vehicle.vx -= (1 + bounce) * vn * nx;
            vehicle.vy -= (1 + bounce) * vn * ny;
            vehicle.vx *= 0.66;
            vehicle.vy *= 0.66;
        } else {
            // Swept by moving hazard: add impulse along hazard normal
            vehicle.vx += nx * 42;
            vehicle.vy += ny * 42;
        }

        // Apply speed penalties & temporary movement restrictions
        if (haz.kind === 'storm') {
            vehicle.speedPenaltyTimer = Math.max(vehicle.speedPenaltyTimer, 1.75);
            vehicle.steerDampTimer = Math.max(vehicle.steerDampTimer, 1.55);
            vehicle.restrictionLabel = 'STORM DRAG';
        } else if (haz.kind === 'spinner') {
            vehicle.speedPenaltyTimer = Math.max(vehicle.speedPenaltyTimer, 1.45);
            vehicle.controlLockTimer = Math.max(vehicle.controlLockTimer, 0.3);
            vehicle.restrictionLabel = 'ROTOR STUN';
        } else if (haz.kind === 'temp-roadblock') {
            vehicle.speedPenaltyTimer = Math.max(vehicle.speedPenaltyTimer, 1.35);
            vehicle.controlLockTimer = Math.max(vehicle.controlLockTimer, 0.28);
            vehicle.restrictionLabel = 'GATE BLOCKED';
        } else {
            vehicle.speedPenaltyTimer = Math.max(vehicle.speedPenaltyTimer, 1.3);
            vehicle.steerDampTimer = Math.max(vehicle.steerDampTimer, 1.2);
            vehicle.restrictionLabel = 'BARRIER HIT';
        }

        if (pushSpeed > 20) {
            recordCollisionPenalty();
            AudioFX.collide();
            camera.shake = Math.min(6.5, camera.shake + 3.2);
            const sp = worldToScreen(vehicle.x, vehicle.y);
            const spark =
                haz.kind === 'storm'
                    ? '#38bdf8'
                    : haz.kind === 'spinner'
                    ? '#c084fc'
                    : '#f97316';
            spawnBurst(sp.x, sp.y, spark, 11);
            spawnVisualPulse(sp.x, sp.y, spark, 54);
            const now = performance.now();
            if (now - vehicle.lastHitToast > 1500) {
                vehicle.lastHitToast = now;
                showToast(`${haz.label} — Speed & Control Restricted!`, 1600);
            }
        }
    }

    function applyObstacleBounce(nx, ny, obs) {
        const vn = vehicle.vx * nx + vehicle.vy * ny;
        if (vn < 0) {
            const impactSpeed = Math.abs(vn);
            const bounce =
                obs.kind === 'restriction'
                    ? 0.55
                    : obs.kind === 'blocked' || obs.kind === 'barrier'
                        ? 0.48
                        : obs.kind === 'mountain'
                            ? 0.44
                            : 0.32;

            vehicle.vx -= (1 + bounce) * vn * nx;
            vehicle.vy -= (1 + bounce) * vn * ny;
            vehicle.vx *= 0.68;
            vehicle.vy *= 0.68;

            // Apply speed reduction & temporary movement restriction based on obstacle type
            if (obs.kind === 'water') {
                vehicle.speedPenaltyTimer = Math.max(vehicle.speedPenaltyTimer, 1.65);
                vehicle.steerDampTimer = Math.max(vehicle.steerDampTimer, 1.45);
                vehicle.restrictionLabel = 'WATER DRAG';
            } else if (obs.kind === 'restriction') {
                vehicle.speedPenaltyTimer = Math.max(vehicle.speedPenaltyTimer, 1.55);
                vehicle.steerDampTimer = Math.max(vehicle.steerDampTimer, 1.65);
                vehicle.restrictionLabel = 'RESTRICTED';
            } else {
                vehicle.speedPenaltyTimer = Math.max(vehicle.speedPenaltyTimer, 1.15);
                if (impactSpeed > 42) {
                    vehicle.controlLockTimer = Math.max(vehicle.controlLockTimer, 0.28);
                    vehicle.restrictionLabel = 'IMPACT STUN';
                } else {
                    vehicle.restrictionLabel = 'SLOWED';
                }
            }

            if (impactSpeed > 24) {
                recordCollisionPenalty();
                AudioFX.collide();
                camera.shake = Math.min(6, camera.shake + 3.0);
                const sp = worldToScreen(vehicle.x, vehicle.y);
                const sparkColor =
                    obs.kind === 'water'
                        ? '#38bdf8'
                        : obs.kind === 'restriction'
                            ? '#c084fc'
                            : obs.kind === 'mountain'
                                ? '#cbd5e1'
                                : '#ef4444';
                spawnBurst(sp.x, sp.y, sparkColor, 11);
                spawnVisualPulse(sp.x, sp.y, sparkColor, 50);
                const now = performance.now();
                if (now - vehicle.lastHitToast > 1500) {
                    vehicle.lastHitToast = now;
                    const effectNote =
                        obs.kind === 'water'
                            ? 'Speed Reduced!'
                            : obs.kind === 'restriction'
                                ? 'Movement Restricted!'
                                : 'Blocked!';
                    showToast(`${obs.label} — ${effectNote}`, 1600);
                }
            }
        }
    }

    function emitVehicleFX(forwardVel, lateralVel, steerInput) {
        // Skid/wake trail when turning hard or braking
        if ((Math.abs(lateralVel) > 22 || (vehicle.braking && Math.abs(forwardVel) > 40)) && Math.random() < 0.7) {
            const backX = vehicle.x - Math.cos(vehicle.angle) * 6;
            const backY = vehicle.y - Math.sin(vehicle.angle) * 6;
            vehicle.skidMarks.push({ x: backX, y: backY, life: 1.4 });
            if (vehicle.skidMarks.length > 90) vehicle.skidMarks.shift();
        }

        // Engine glow exhaust particles when accelerating or boosting
        if ((vehicle.throttle > 0.25 || vehicle.boostTimer > 0) && Math.random() < 0.75) {
            const tailX = vehicle.x - Math.cos(vehicle.angle) * 9;
            const tailY = vehicle.y - Math.sin(vehicle.angle) * 9;
            const sp = worldToScreen(tailX, tailY);
            const exhaustColor =
                vehicle.boostTimer > 0 ? '#5ce1e6' : Math.abs(forwardVel) > 140 ? '#fde047' : '#f97316';
            game.particles.push({
                x: sp.x + (Math.random() - 0.5) * 3,
                y: sp.y + (Math.random() - 0.5) * 3,
                vx: -Math.cos(vehicle.angle) * (25 + Math.random() * 25),
                vy: -Math.sin(vehicle.angle) * (25 + Math.random() * 25),
                life: 0.28,
                maxLife: 0.28,
                size: vehicle.boostTimer > 0 ? 3.2 : 2.1,
                color: exhaustColor
            });
        }
        void steerInput;
    }

    function checkCityAndPortalTriggers() {
        const lvl = game.level;

        // Nearest city tracking + node pickup triggers
        let bestCity = game.nearestCity;
        let bestD = Infinity;
        let cityAtVehicle = null;
        for (const c of CITIES) {
            if (!isCityActive(c.id)) continue;
            const d = Math.hypot(vehicle.x - c.wx, vehicle.y - c.wy);
            if (d < bestD) {
                bestD = d;
                bestCity = c.id;
            }
            if (d <= CITY_R + 2) {
                cityAtVehicle = c.id;
                handleCityVisit(c);
            }
        }
        if (!cityAtVehicle) game.challengeCurrentCity = null;
        game.nearestCity = bestCity;

        // Nearby portal detection
        let foundPortal = null;
        for (const p of game.portals) {
            const ca = CITY_MAP[p.a];
            const cb = CITY_MAP[p.b];
            if (Math.hypot(vehicle.x - ca.wx, vehicle.y - ca.wy) <= PORTAL_INTERACT_R) {
                foundPortal = { portal: p, from: p.a, to: p.b };
                break;
            }
            if (Math.hypot(vehicle.x - cb.wx, vehicle.y - cb.wy) <= PORTAL_INTERACT_R) {
                foundPortal = { portal: p, from: p.b, to: p.a };
                break;
            }
        }
        game.nearbyPortal = foundPortal;

        if (foundPortal && vehicle.portalCooldown <= 0) {
            portalPromptBtn.textContent = `SPACE: Warp → ${CITY_MAP[foundPortal.to].name}`;
            portalPromptBtn.classList.remove('hidden');
        } else {
            portalPromptBtn.classList.add('hidden');
        }

        // Out of fuel check
        if (game.fuel <= 0) {
            triggerLoss('Your racing craft ran out of fuel!');
        }
        void lvl;
    }

    function handleCityVisit(city) {
        const cityId = city.id;
        const lvl = game.level;
        game.nearestCity = cityId;
        game.visitedCities.add(cityId);
        game.visitedCountriesThisRun.add(city.country);
        if (game.challengeCurrentCity !== cityId) {
            game.challengeCurrentCity = cityId;
            updateChallengeForCity(cityId);
        }
        const sp = worldToScreen(city.wx, city.wy);
        if (!saveData.discoveredCountries.includes(city.country)) {
            saveData.discoveredCountries.push(city.country);
            game.score += COUNTRY_DISCOVERY_POINTS;
            persistActiveRun();
            AudioFX.discover();
            spawnFloatText(sp.x, sp.y - 20, `New Country! +${COUNTRY_DISCOVERY_POINTS}`, '#5ce1e6');
            if (saveData.discoveredCountries.length >= 5) unlockAchievement('worldScout');
            updateCareerProgress();
        }

        const activeTargetCity = getActiveTargetCity();
        const activeIntel = getActiveTargetIntel();

        const targetIndex = game.missionTargets.indexOf(cityId);
        const isPendingTarget = targetIndex >= 0 && !isTargetCompleted(targetIndex);
        if (isPendingTarget && (game.level.targetMode === 'parallel' || targetIndex === game.missionIndex)) {
            if (lvl.checkpoints.includes(cityId)) {
                game.collectedStamps.add(cityId);
            }
            const completedNum = targetIndex + 1;
            const targetIntel = getIntelForCity(city);
            game.score += 250;
            game.countryFlash = {
                countryId: targetIntel.countryId,
                color: '#4ade80',
                timer: 1.5,
                maxTimer: 1.5
            };
            game.feedbackState = 'correct';
            game.feedbackTimer = 1.7;
            AudioFX.stamp();
            spawnBurst(sp.x, sp.y, '#4ade80', 28);
            spawnBurst(sp.x, sp.y, '#f5c451', 16);
            spawnVisualPulse(sp.x, sp.y, '#4ade80', 72);
            spawnVisualPulse(sp.x, sp.y, '#f5c451', 52);
            spawnFloatText(sp.x, sp.y - 20, `✓ #${completedNum} ${city.country}! +250`, '#4ade80');

            if (game.level.targetMode === 'parallel') {
                game.completedTargets.add(targetIndex);
                game.missionIndex = game.completedTargets.size;
            } else {
                game.completedTargets.add(targetIndex);
                game.missionIndex += 1;
            }
            persistLevelProgress(cityId);
            game.hintPath = [];

            if (game.missionIndex < game.missionTargets.length) {
                showToast(
                    game.level.targetMode === 'parallel'
                        ? `Target #${completedNum} complete! Find the remaining country.`
                        : `Destination #${completedNum} (${city.country}) complete! Now navigate to Destination #${completedNum + 1}!`,
                    2800
                );
                updateHUD();
                updateCluePanelUI();
                return;
            } else {
                resolveChallengeAtLevelCompletion();
                const dualBonus = game.missionTargets.length > 1 && game.collisionCount === 0
                    ? CLEAN_DUAL_TARGET_BONUS
                    : 0;
                const accuracyBonus = Math.max(0, 200 - game.navigationMistakes * 50);
                if (game.navigationMistakes === 0) unlockAchievement('accurateNavigator');
                if (game.collisionCount === 0) unlockAchievement('collisionFree');
                if (game.missionTargets.length > 1) unlockAchievement('dualTargeter');
                updateHUD();
                updateCluePanelUI();
                triggerWin(dualBonus, accuracyBonus);
                return;
            }
        }

        // 2. Check Out-of-Order Target #2 Visit — Prevent premature level completion!
        if (
            game.level.targetMode !== 'parallel' &&
            game.missionTargets.length > 1 &&
            game.missionIndex === 0 &&
            cityId === game.missionTargets[1]
        ) {
            const now = performance.now();
            if (now - vehicle.lastHitToast > 2200) {
                vehicle.lastHitToast = now;
                game.navigationMistakes += 1;
                game.score = Math.max(0, game.score - 15);
                const earlyIntel = getIntelForCity(city);
                game.countryFlash = {
                    countryId: earlyIntel.countryId,
                    color: '#f59e0b',
                    timer: 1.2,
                    maxTimer: 1.2
                };
                game.feedbackState = 'wrong';
                game.feedbackTimer = 2.0;
                AudioFX.collide();
                spawnBurst(sp.x, sp.y, '#f59e0b', 18);
                spawnVisualPulse(sp.x, sp.y, '#f59e0b', 54);
                spawnFloatText(sp.x, sp.y - 20, 'Reach Dest #1 First!', '#fde047');
                persistActiveRun();
                showToast(`Cannot complete Dest #2 (${city.country}) yet — reach Destination #1 first!`, 2800);
                updateHUD();
                updateCluePanelUI();
            }
        }

        // 3. Check Decoy Candidate Hubs (Incorrect Navigation Feedback!)
        if (
            (lvl.decoys || []).includes(cityId) &&
            !game.checkedDecoys.has(cityId)
        ) {
            game.checkedDecoys.add(cityId);
            game.navigationMistakes += 1;
            game.score = Math.max(0, game.score - 25);
            const wrongIntel = COUNTRY_INTEL[city.country];
            game.countryFlash = {
                countryId: wrongIntel ? wrongIntel.countryId : null,
                color: '#ef4444',
                timer: 1.25,
                maxTimer: 1.25
            };
            game.feedbackState = 'wrong';
            game.feedbackTimer = 2.1;
            camera.shake = Math.min(6, camera.shake + 3.5);
            AudioFX.collide();
            spawnBurst(sp.x, sp.y, '#ef4444', 22);
            spawnVisualPulse(sp.x, sp.y, '#ef4444', 62);
            spawnFloatText(sp.x, sp.y - 20, `✗ Wrong: ${city.country}`, '#fca5a5');
            persistActiveRun();

            const bearing = getCardinalBearing(
                activeTargetCity.wx - vehicle.x,
                activeTargetCity.wy - vehicle.y
            );
            showToast(
                `Incorrect (${city.country})! Clue #${getActiveTargetIndex() + 1}: ${activeIntel.continent}, ${activeIntel.landmark} — Head ${bearing}`,
                3000
            );
            updateHUD();
            updateCluePanelUI();
        }

        // 5. Permit / Key & Bonus Pickups
        for (const k of lvl.keys) {
            if (k.city === cityId && !game.collectedKeys.has(k.id)) {
                game.collectedKeys.add(k.id);
                game.score += 100;
                AudioFX.key();
                spawnBurst(sp.x, sp.y, '#5ce1e6', 26);
                spawnFloatText(sp.x, sp.y - 18, `${k.label}!`, '#5ce1e6');
                showToast(`Acquired ${k.label}! Border gate unlocked.`, 2500);
                updateHUD();
                persistActiveRun();
            }
        }

        // 6. Bonus Pickups
        for (const b of lvl.bonuses) {
            if (b.city === cityId && !game.collectedBonuses.has(b.city)) {
                game.collectedBonuses.add(b.city);
                if (b.type === 'fuel') {
                    game.fuel = Math.min(game.maxFuel, game.fuel + b.value);
                    AudioFX.fuel();
                    spawnBurst(sp.x, sp.y, '#4ade80', 18);
                    spawnFloatText(sp.x, sp.y - 18, `+${b.value} Fuel!`, '#4ade80');
                    showToast(`${b.label}: +${b.value} Fuel restored!`, 2000);
                } else {
                    game.score += b.value;
                    AudioFX.stamp();
                    spawnBurst(sp.x, sp.y, '#fbbf24', 18);
                    spawnFloatText(sp.x, sp.y - 18, `+${b.value} Relic!`, '#fbbf24');
                    showToast(`Found ${b.label} (+${b.value} pts)!`, 2000);
                }
                updateHUD();
                persistActiveRun();
            }
        }

        // 5. Out-of-order later target gentle reminder
        if (
            game.level.targetMode !== 'parallel' &&
            game.missionTargets.slice(game.missionIndex + 1).includes(cityId)
        ) {
            const now = performance.now();
            if (now - vehicle.lastHitToast > 2600) {
                vehicle.lastHitToast = now;
                showToast(`${city.country} is a later stop — follow the active clue first!`, 2200);
            }
        }
    }

    function interactWithPortal() {
        if (game.mode !== 'PLAYING') return;
        if (!game.nearbyPortal || vehicle.portalCooldown > 0) return;

        const { portal, from, to } = game.nearbyPortal;
        const fromCity = CITY_MAP[from];
        const toCity = CITY_MAP[to];

        const pFrom = worldToScreen(fromCity.wx, fromCity.wy);
        spawnBurst(pFrom.x, pFrom.y, portal.color, 26);
        spawnVisualPulse(pFrom.x, pFrom.y, portal.color, 68);

        vehicle.x = toCity.wx;
        vehicle.y = toCity.wy;
        vehicle.portalCooldown = 0.9;
        vehicle.boostTimer = 0.85;
        game.portalUses += 1;
        updateCareerProgress();

        // Face an open exit; the short boost applies when the player accelerates.
        const exitAdj = (ADJ[to] || []).find((e) => isEdgeOpen(e.key) && e.to !== from);
        if (exitAdj) {
            const nextC = CITY_MAP[exitAdj.to];
            vehicle.angle = Math.atan2(nextC.wy - toCity.wy, nextC.wx - toCity.wx);
        }
        vehicle.vx = 0;
        vehicle.vy = 0;
        vehicle.speed = 0;

        AudioFX.portal();
        const pTo = worldToScreen(toCity.wx, toCity.wy);
        spawnBurst(pTo.x, pTo.y, portal.color, 30);
        spawnVisualPulse(pTo.x, pTo.y, portal.color, 76);
        spawnFloatText(pTo.x, pTo.y - 20, `${portal.label}!`, portal.color);
        showToast(`Warped via ${portal.label} to ${toCity.name}!`, 2100);
        handleCityVisit(toCity);
        persistActiveRun();
    }

    function triggerWin(dualBonus = 300, accuracyBonus = 200) {
        const lvl = game.level;
        const basePts = 400 + lvl.id * 100;
        const fuelPts = Math.round(game.fuel * 8);
        const timeWindow = game.countdownEnabled ? lvl.countdownSeconds : TIME_BONUS_WINDOW;
        const remainingTime = Math.max(0, timeWindow - game.elapsed);
        const timePts = Math.round(remainingTime * TIME_BONUS_PER_SECOND);
        const navigationPts = game.score;
        const challengePts = game.challengeReward;
        const achievementPts = dualBonus + accuracyBonus;
        const total = navigationPts + challengePts + basePts + fuelPts + timePts + achievementPts;

        const fuelUsed = lvl.maxFuel - game.fuel;
        let stars = 1;
        if (fuelUsed <= lvl.parFuel + 18) stars = 2;
        if (fuelUsed <= lvl.parFuel && game.navigationMistakes === 0) stars = 3;

        const prevStars = saveData.stars[lvl.id] || 0;
        const prevScore = saveData.scores[lvl.id] || 0;
        const performance = getRunPerformance();
        game.score = total;
        game.challengeReward = 0;
        saveData.stars[lvl.id] = Math.max(prevStars, stars);
        saveData.scores[lvl.id] = Math.max(prevScore, total);
        saveData.highScore = Math.max(saveData.highScore, total);
        saveData.progress[lvl.id] = 100;
        saveData.completedDestinations[lvl.id] = [
            ...new Set([...(saveData.completedDestinations[lvl.id] || []), ...game.missionTargets])
        ];
        saveData.activeRun = null;
        if (total >= prevScore) saveData.levelStats[lvl.id] = performance;
        if (game.levelIndex < LEVELS.length - 1) {
            saveData.unlockedLevel = Math.max(saveData.unlockedLevel, LEVELS[game.levelIndex + 1].id);
        }
        persistSave();
        updateHUD();

        AudioFX.win();
        const targets = game.missionTargets.map((cityId) => CITY_MAP[cityId]);
        const finalTarget = targets[targets.length - 1];
        const pt = worldToScreen(finalTarget.wx, finalTarget.wy);
        spawnBurst(pt.x, pt.y, '#f5c451', 42);
        spawnBurst(pt.x, pt.y, '#5ce1e6', 28);
        spawnVisualPulse(pt.x, pt.y, '#f5c451', 96);
        spawnVisualPulse(pt.x, pt.y, '#5ce1e6', 72);

        showResultModal(true, {
            stars,
            navigationPts,
            challengePts,
            basePts,
            fuelPts,
            timePts,
            achievementPts,
            total,
            performance,
            achievements: game.achievementsThisRun.map((id) =>
                ACHIEVEMENTS.find((achievement) => achievement.id === id).title
            ),
            msg: targets.length > 1
                ? `Completed both targets (${targets[0].country} → ${finalTarget.country}) with ${game.collisionCount} collision${game.collisionCount === 1 ? '' : 's'} • Clean dual +${dualBonus}, Accuracy +${accuracyBonus}.`
                : `Reached ${finalTarget.country} with ${game.collisionCount} collision${game.collisionCount === 1 ? '' : 's'} • Accuracy +${accuracyBonus}.`
        });
    }

    function triggerLoss(reason, title = 'Out of Fuel!') {
        failRunChallenge();
        saveData.activeRun = null;
        persistSave();
        AudioFX.lose();
        showResultModal(false, { stars: 0, msg: reason, title, performance: getRunPerformance() });
    }

    // ================= UI & OVERLAYS =================
    function updateCountdownToggle() {
        btnCountdownToggle.textContent =
            `Countdown timer: ${saveData.countdownEnabled ? 'On' : 'Off'}`;
        btnCountdownToggle.setAttribute('aria-pressed', String(saveData.countdownEnabled));
        btnCountdownToggle.classList.toggle('timer-setting-on', saveData.countdownEnabled);
    }

    function setMode(newMode) {
        if (
            ['PLAYING', 'PAUSED'].includes(game.mode) &&
            ['PAUSED', 'LEVEL_SELECT', 'INSTRUCTIONS', 'START'].includes(newMode)
        ) {
            persistActiveRun();
        }
        game.mode = newMode;
        keysDown.clear();
        touchControls.querySelectorAll('.pressed').forEach((button) => button.classList.remove('pressed'));
        const playingUI = newMode === 'PLAYING' || newMode === 'PAUSED' || newMode === 'RESULT';
        hud.classList.toggle('hidden', !playingUI);
        miniMapPanel.classList.toggle('hidden', !playingUI);
        cluePanel.classList.toggle('hidden', newMode !== 'PLAYING');
        mapLegend.classList.toggle('hidden', !playingUI);
        mapControls.classList.toggle('hidden', !playingUI);
        touchControls.classList.toggle('hidden', newMode !== 'PLAYING');

        screenStart.classList.toggle('hidden', newMode !== 'START');
        screenLevels.classList.toggle('hidden', newMode !== 'LEVEL_SELECT');
        screenInstructions.classList.toggle('hidden', newMode !== 'INSTRUCTIONS');
        screenPause.classList.toggle('hidden', newMode !== 'PAUSED');
        screenResult.classList.toggle('hidden', newMode !== 'RESULT');

        if (newMode !== 'PLAYING') {
            AudioFX.stopEngine();
            AudioFX.pauseMusic();
            vehicle.braking = false;
            toastBanner.classList.add('hidden');
            portalPromptBtn.classList.add('hidden');
            game.toastTimer = 0;
        } else {
            AudioFX.ensure(true);
            AudioFX.startMusic();
        }

        if (newMode === 'START') {
            refreshStartStats();
            updateCountdownToggle();
        } else if (newMode === 'LEVEL_SELECT') {
            renderLevelCards();
        } else if (newMode === 'PAUSED') {
            pauseLevelInfo.textContent = `Level ${game.level.id} — ${game.level.title}`;
            pauseTimerInfo.textContent = game.countdownEnabled
                ? `Countdown on · ${formatTime(Math.max(0, game.level.countdownSeconds - game.elapsed))} remaining`
                : 'Countdown off · no time limit for this run';
            syncAudioSettings();
        }
    }

    function refreshStartStats() {
        let starsSum = 0;
        let scoreSum = 0;
        for (const lvl of LEVELS) {
            starsSum += saveData.stars[lvl.id] || 0;
            scoreSum += saveData.scores[lvl.id] || 0;
        }
        startTotalStars.textContent = `${starsSum} / ${LEVELS.length * 3}`;
        startTotalScore.textContent = scoreSum.toLocaleString();
        const activeRun = saveData.activeRun;
        btnContinue.classList.toggle('hidden', !activeRun);
        if (activeRun) {
            btnContinue.textContent = `Continue Level ${LEVELS[activeRun.levelIndex].id}`;
        }
    }

    function restartCurrentLevel() {
        if (!window.confirm(
            `Restart Level ${game.level.id}? This will discard progress in the current run, but keep completed levels, scores, achievements, and settings.`
        )) {
            return;
        }
        startLevel(game.levelIndex, { skipConfirm: true });
    }

    function resetGameProgress() {
        if (!window.confirm(
            'Reset all Geography Maze progress? This permanently clears unlocked levels, scores, discoveries, achievements, saved expeditions, and game settings.'
        )) {
            return;
        }
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch (error) {
            console.warn('Could not reset Geography Maze progress in localStorage.', error);
            showToast('Progress could not be reset because browser storage is unavailable.', 4000);
            return;
        }

        for (const key of Object.keys(saveData)) delete saveData[key];
        Object.assign(saveData, createDefaultSave());
        AudioFX.setSfxEnabled(saveData.sound);
        AudioFX.setMusicEnabled(saveData.musicEnabled);
        AudioFX.setSfxVolume(saveData.sfxVolume);
        AudioFX.setMusicVolume(saveData.musicVolume);
        game.guidanceEnabled = saveData.guidanceEnabled;
        btnGuidanceToggle.classList.toggle('active', game.guidanceEnabled);
        btnGuidanceToggle.textContent = `Compass: ${game.guidanceEnabled ? 'On' : 'Off'}`;
        miniMapPanel.classList.toggle('expanded', saveData.miniMapExpanded);
        btnMiniMapToggle.textContent = saveData.miniMapExpanded ? 'Collapse' : 'Expand';
        btnMiniMapToggle.setAttribute('aria-expanded', String(saveData.miniMapExpanded));
        persistSave();
        syncAudioSettings();
        updateCareerProgress();
        setMode('START');
        showToast('Game progress reset. You can begin a fresh expedition.', 3000);
    }

    function renderLevelCards() {
        levelsGrid.innerHTML = '';
        for (let i = 0; i < LEVELS.length; i++) {
            const lvl = LEVELS[i];
            const stars = saveData.stars[lvl.id] || 0;
            const best = saveData.scores[lvl.id] || 0;
            const challengeEarned = !!saveData.challengeCompletions[lvl.id];
            const unlocked = isLevelUnlocked(i);
            const progress = getLevelProgress(lvl.id);
            const status = !unlocked
                ? `Locked · Complete Level ${lvl.id - 1} to unlock`
                : progress >= 100
                    ? 'Complete'
                    : progress > 0
                        ? 'In progress'
                        : 'Available';
            const actionLabel = unlocked ? `Play level ${lvl.id}` : `Level ${lvl.id}`;
            const lockDescription = unlocked ? '' : ` Locked: complete level ${lvl.id - 1} first.`;

            const card = document.createElement('button');
            card.className = 'level-card';
            card.disabled = !unlocked;
            card.setAttribute(
                'aria-label',
                `${actionLabel}: ${lvl.title}. ${status}, ${progress}% complete, ${stars} of 3 stars, best score ${best > 0 ? best.toLocaleString() : 'none'}. Optional countdown: ${formatTime(lvl.countdownSeconds)}. ${challengeEarned ? `Challenge badge earned: ${lvl.challenge.title}.` : `Optional challenge: ${lvl.challenge.title}.`}${lockDescription}`
            );
            card.innerHTML = `
        <div>
          <div class="lvl-top">
            <span class="lvl-region">${lvl.region}</span>
            <span class="lvl-diff ${lvl.difficulty}">${lvl.difficulty}</span>
          </div>
          <div class="lvl-name">${lvl.id}. ${lvl.title}</div>
          <p class="lvl-desc">${lvl.description}</p>
          <div class="lvl-progress">
            <div class="lvl-progress-meta">
              <span class="lvl-progress-status ${progress >= 100 ? 'complete' : progress > 0 ? 'in-progress' : ''}">${status}</span>
              <strong>${progress}%</strong>
            </div>
            <div class="lvl-progress-track" role="progressbar" aria-label="Level ${lvl.id} completion" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}">
              <span style="width: ${progress}%"></span>
            </div>
          </div>
          <p class="lvl-time-limit">Optional countdown: ${formatTime(lvl.countdownSeconds)}</p>
          <p class="lvl-challenge ${challengeEarned ? 'earned' : ''}">
            ${challengeEarned ? 'Challenge badge earned' : 'Challenge'}: ${lvl.challenge.title}
          </p>
        </div>
        <div class="lvl-foot">
          <span class="lvl-stars">${[1, 2, 3].map((n) => `<span class="${n <= stars ? 'lit' : ''}">★</span>`).join('')}</span>
          <span class="lvl-best">${best > 0 ? `Best score: ${best.toLocaleString()}` : 'Best score: —'}</span>
        </div>
      `;
            card.addEventListener('click', () => {
                if (!unlocked || screenLevels.classList.contains('is-leaving')) return;
                AudioFX.ensure(true);
                const finishTransition = (event) => {
                    if (event.target !== screenLevels || event.animationName !== 'fadeOut') return;
                    screenLevels.removeEventListener('animationend', finishTransition);
                    screenLevels.classList.remove('is-leaving');
                    startLevel(i);
                };
                screenLevels.addEventListener('animationend', finishTransition);
                screenLevels.classList.add('is-leaving');
            });
            levelsGrid.appendChild(card);
        }
    }

    function showResultModal(won, data) {
        setMode('RESULT');
        screenResult.classList.toggle('is-victory', won);
        screenResult.classList.toggle('is-defeat', !won);
        resultBreakdown.classList.toggle('hidden', !won);
        const performanceText = data.performance
            ? ` Performance: ${data.performance.navigationAccuracy}% navigation accuracy, ${data.performance.collisions} collisions, ${data.performance.portalUses} portal warps, ${data.performance.rewardsCollected} rewards collected.`
            : '';
        const challengeText = data.performance
            ? data.performance.challengeStatus === 'complete'
                ? ` Challenge completed (+${data.performance.challengeReward} points).`
                : ' Level challenge not completed.'
            : '';

        const starEls = resultStars.querySelectorAll('.star');
        starEls.forEach((el, idx) => {
            el.classList.toggle('lit', won && idx < data.stars);
        });

        if (won) {
            resultEyebrow.textContent = 'EXPEDITION COMPLETE';
            resultTitle.textContent = 'Destination Reached!';
            const achievementText = data.achievements.length
                ? ` Achievements earned: ${data.achievements.join(', ')}.`
                : '';
            resultMsg.textContent = `${data.msg}${achievementText}${challengeText}${performanceText}`;
            bdBase.textContent = `+${data.basePts}`;
            bdFuel.textContent = `+${data.fuelPts}`;
            bdNavigation.textContent = `${data.navigationPts >= 0 ? '+' : ''}${data.navigationPts}`;
            bdBonus.textContent = `+${data.timePts}`;
            bdChallenge.textContent = `+${data.challengePts}`;
            bdAchievement.textContent = `+${data.achievementPts}`;
            bdTotal.textContent = data.total.toLocaleString();
            const hasNext = game.levelIndex < LEVELS.length - 1;
            btnResultNext.textContent = hasNext ? 'Next Expedition →' : 'Play Again';
        } else {
            resultEyebrow.textContent = 'EXPEDITION HALTED';
            resultTitle.textContent = data.title || 'Out of Fuel!';
            resultMsg.textContent = `${data.msg}${challengeText}${performanceText}`;
            btnResultNext.textContent = 'Try Again';
        }
    }

    function updateHUD() {
        const lvl = game.level;
        hudRegion.textContent = lvl.region;
        hudLevelTitle.textContent = `${lvl.id}. ${lvl.title}`;

        const targetCount = game.missionTargets.length;
        const doneCount = Math.min(targetCount, game.missionIndex);
        hudStampsText.textContent = `Progress ${doneCount}/${targetCount}`;
        hudStamps.classList.toggle('done', doneCount === targetCount);

        const t1City = CITY_MAP[game.missionTargets[0]];
        const t2City = targetCount > 1 ? CITY_MAP[game.missionTargets[1]] : null;
        const t1Done = isTargetCompleted(0);
        const t2Done = targetCount > 1 && isTargetCompleted(1);
        hudT2.classList.toggle('hidden', targetCount < 2);

        hudT1Text.textContent = t1Done
            ? `1: ${t1City.country} ✓`
            : game.revealedTargets.has(0)
            ? `1: ${t1City.country}`
            : '1: ???';
        hudT1.classList.toggle('done', t1Done);
        hudT1.classList.toggle('obj-target', !t1Done);

        hudT2Text.textContent = !t2City
            ? ''
            : t2Done
                ? `2: ${t2City.country} ✓`
                : game.revealedTargets.has(1)
                    ? `2: ${t2City.country}`
                    : '2: ???';
        hudT2.classList.toggle('done', t2Done);
        hudT2.classList.toggle(
            'obj-target',
            game.level.targetMode === 'parallel' ? !t2Done : t1Done && !t2Done
        );

        if (lvl.keys.length > 0) {
            hudKeyBadge.classList.remove('hidden');
            const allKeys = game.collectedKeys.size === lvl.keys.length;
            hudKeyText.textContent = allKeys ? 'Permit ✓' : 'Permit Needed';
            hudKeyBadge.classList.toggle('done', allKeys);
        } else {
            hudKeyBadge.classList.add('hidden');
        }

        hudScore.textContent = (game.score + game.challengeReward).toLocaleString();
        hudBestScore.textContent = saveData.highScore.toLocaleString();
        updateCareerProgress();
        updateChallengeUI();

        const pct = Math.max(0, Math.min(100, (game.fuel / game.maxFuel) * 100));
        hudFuelBar.style.width = `${pct}%`;
        hudFuelBar.classList.toggle('low', pct <= 22);
        hudFuelText.textContent = `${Math.ceil(game.fuel)}%`;
        if (hudSpeed) {
            hudSpeed.textContent = `${Math.round(vehicle.speed * 0.9)} km/h`;
        }
        const timerLimit = game.countdownEnabled ? lvl.countdownSeconds : TIME_BONUS_WINDOW;
        const timerRemaining = Math.max(0, timerLimit - game.elapsed);
        const warningAt = Math.min(30, timerLimit * 0.2);
        const criticalAt = Math.min(10, timerLimit * 0.07);
        const timerWarning = game.countdownEnabled && timerRemaining <= warningAt && timerRemaining > criticalAt;
        const timerCritical = game.countdownEnabled && timerRemaining <= criticalAt;
        hudTimerLabel.textContent = !game.countdownEnabled
            ? 'BONUS'
            : timerCritical
                ? 'HURRY'
                : timerWarning
                    ? 'LOW'
                    : 'LEFT';
        hudTimer.textContent = formatTime(timerRemaining);
        hudTimer.setAttribute(
            'aria-label',
            game.countdownEnabled
                ? `${formatTime(timerRemaining)} remaining`
                : `${formatTime(timerRemaining)} until the time bonus expires`
        );
        hudTimerPill.title = game.countdownEnabled
            ? `Time remaining in this level (${formatTime(timerRemaining)})`
            : 'Remaining time for the optional time bonus';
        hudTimerTrack.classList.toggle('hidden', !game.countdownEnabled);
        hudTimerFill.style.width = `${Math.max(0, (timerRemaining / timerLimit) * 100)}%`;
        hudTimerPill.classList.toggle(
            'timer-warning',
            timerWarning
        );
        hudTimerPill.classList.toggle('timer-critical', timerCritical);
    }

    function formatTime(sec) {
        const s = Math.floor(sec);
        const m = Math.floor(s / 60);
        const r = s % 60;
        return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
    }

    function showToast(text, durationMs = 2000) {
        toastBanner.textContent = text;
        toastBanner.classList.remove('hidden');
        game.toastTimer = durationMs / 1000;
    }

    function syncAudioSettings() {
        document.querySelectorAll('[data-audio-volume]').forEach((input) => {
            const type = input.dataset.audioVolume;
            const volume = type === 'music' ? AudioFX.musicVolume : AudioFX.sfxVolume;
            input.value = String(Math.round(volume * 100));
            document.querySelectorAll(`[data-audio-output="${type}"]`).forEach((output) => {
                output.textContent = `${Math.round(volume * 100)}%`;
            });
        });
        document.querySelectorAll('[data-audio-toggle]').forEach((button) => {
            const enabled = button.dataset.audioToggle === 'music'
                ? AudioFX.musicEnabled
                : AudioFX.enabled;
            const label = button.dataset.audioToggle === 'music' ? 'Music' : 'Sound FX';
            button.textContent = `${label}: ${enabled ? 'On' : 'Muted'}`;
            button.setAttribute('aria-pressed', String(enabled));
        });
        iconSoundOn.classList.toggle('hidden', !AudioFX.enabled);
        iconSoundOff.classList.toggle('hidden', AudioFX.enabled);
        btnSoundToggle.setAttribute('aria-pressed', String(AudioFX.enabled));
        btnSoundToggle.setAttribute('aria-label', 'Sound effects');
        btnSoundToggle.title = `${AudioFX.enabled ? 'Mute' : 'Unmute'} Sound FX [M]`;
        btnPauseSound.textContent = `Sound FX: ${AudioFX.enabled ? 'On' : 'Off'}`;
    }

    function setAudioVolume(type, percent) {
        const numericPercent = Number(percent);
        if (!Number.isFinite(numericPercent)) {
            console.warn(`Ignoring invalid ${type} volume:`, percent);
            return;
        }
        const volume = Math.max(0, Math.min(1, numericPercent / 100));
        if (type === 'music') {
            saveData.musicVolume = volume;
            AudioFX.setMusicVolume(volume);
        } else {
            saveData.sfxVolume = volume;
            AudioFX.setSfxVolume(volume);
        }
        syncAudioSettings();
    }

    function toggleAudioSetting(type) {
        AudioFX.ensure(true);
        if (type === 'music') {
            saveData.musicEnabled = !AudioFX.musicEnabled;
            AudioFX.setMusicEnabled(saveData.musicEnabled);
        } else {
            saveData.sound = !AudioFX.enabled;
            AudioFX.setSfxEnabled(saveData.sound);
            if (AudioFX.enabled) AudioFX.fuel();
        }
        persistSave();
        syncAudioSettings();
    }

    function toggleSound() {
        AudioFX.ensure(true);
        AudioFX.setSfxEnabled(!AudioFX.enabled);
        saveData.sound = AudioFX.enabled;
        persistSave();
        syncAudioSettings();
        if (AudioFX.enabled) AudioFX.fuel();
    }

    // ================= PARTICLES & TEXT =================
    function spawnBurst(x, y, color, count = 16) {
        for (let i = 0; i < count; i++) {
            const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
            const spd = 45 + Math.random() * 110;
            game.particles.push({
                x,
                y,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                life: 0.65 + Math.random() * 0.35,
                maxLife: 1.0,
                size: 2.2 + Math.random() * 2.4,
                color
            });
        }
    }

    function spawnVisualPulse(x, y, color, maxRadius = 56) {
        if (game.visualPulses.length >= 24) game.visualPulses.shift();
        game.visualPulses.push({
            x,
            y,
            color,
            maxRadius,
            life: 0.58,
            maxLife: 0.58
        });
    }

    function spawnFloatText(x, y, text, color) {
        game.floatingTexts.push({
            x,
            y,
            text,
            color,
            life: 1.4,
            maxLife: 1.4
        });
    }

    // ================= CANVAS RENDERER =================
    function resizeCanvas() {
        const rect = mapStage.getBoundingClientRect();
        viewWidth = Math.max(320, rect.width);
        viewHeight = Math.max(240, rect.height);
        dpr = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = Math.round(viewWidth * dpr);
        canvas.height = Math.round(viewHeight * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawOceanAndGraticule(nowSec) {
        const grad = ctx.createRadialGradient(
            viewWidth * 0.5,
            viewHeight * 0.45,
            40,
            viewWidth * 0.5,
            viewHeight * 0.5,
            Math.max(viewWidth, viewHeight) * 0.75
        );
        grad.addColorStop(0, '#0f2d4a');
        grad.addColorStop(0.55, '#091f36');
        grad.addColorStop(1, '#051120');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, viewWidth, viewHeight);

        ctx.save();
        ctx.strokeStyle = 'rgba(92, 225, 230, 0.045)';
        ctx.lineWidth = 1.2;
        for (let row = 0; row < 10; row++) {
            const baseY = (viewHeight / 10) * (row + 0.5);
            ctx.beginPath();
            for (let x = 0; x <= viewWidth; x += 48) {
                const y = baseY + Math.sin(x * 0.015 + nowSec * 0.9 + row) * 6;
                if (x === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
        }
        ctx.restore();

        ctx.save();
        for (let lon = -150; lon <= 150; lon += 30) {
            ctx.beginPath();
            for (let lat = -58; lat <= 84; lat += 6) {
                const norm = window.WORLD_DATA.projectToNorm(lon, lat);
                const pt = normToScreen(norm.nx, norm.ny);
                if (lat === -58) ctx.moveTo(pt.x, pt.y);
                else ctx.lineTo(pt.x, pt.y);
            }
            ctx.strokeStyle = lon === 0 ? 'rgba(92, 225, 230, 0.14)' : 'rgba(130, 180, 225, 0.07)';
            ctx.lineWidth = lon === 0 ? 1.1 : 0.7;
            ctx.stroke();
        }
        for (let lat = -40; lat <= 80; lat += 20) {
            ctx.beginPath();
            for (let lon = -180; lon <= 180; lon += 10) {
                const norm = window.WORLD_DATA.projectToNorm(lon, lat);
                const pt = normToScreen(norm.nx, norm.ny);
                if (lon === -180) ctx.moveTo(pt.x, pt.y);
                else ctx.lineTo(pt.x, pt.y);
            }
            ctx.strokeStyle = lat === 0 ? 'rgba(245, 196, 81, 0.16)' : 'rgba(130, 180, 225, 0.07)';
            ctx.lineWidth = lat === 0 ? 1.1 : 0.7;
            ctx.stroke();
        }
        ctx.restore();
    }

    function shadeHex(hex, amt) {
        const num = parseInt(hex.slice(1), 16);
        const r = Math.max(0, Math.min(255, ((num >> 16) & 255) + amt));
        const g = Math.max(0, Math.min(255, ((num >> 8) & 255) + amt));
        const b = Math.max(0, Math.min(255, (num & 255) + amt));
        return `rgb(${r},${g},${b})`;
    }

    function drawCountries() {
        ctx.save();
        ctx.shadowColor = 'rgba(72, 187, 214, 0.24)';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#0e283b';
        for (const country of COUNTRIES) {
            for (const ring of country.normPolygons) {
                ctx.beginPath();
                ring.forEach((p, idx) => {
                    const s = normToScreen(p.nx, p.ny);
                    if (idx === 0) ctx.moveTo(s.x, s.y);
                    else ctx.lineTo(s.x, s.y);
                });
                ctx.closePath();
                ctx.fill();
            }
        }
        ctx.restore();

        for (let i = 0; i < COUNTRIES.length; i++) {
            const country = COUNTRIES[i];
            const pal = CONTINENT_PALETTE[country.continent] || CONTINENT_PALETTE.Asia;
            const isHovered = pointer.hoveredCountry && pointer.hoveredCountry.id === country.id;
            const isFlashed = game.countryFlash && game.countryFlash.countryId === country.id;
            const isCurrent = game.mode === 'PLAYING' && game.currentCountryId === country.id;

            ctx.save();
            ctx.fillStyle = isHovered
                ? pal.tint
                : isCurrent
                    ? shadeHex(pal.fill, 10)
                    : i % 2 === 0
                        ? pal.fill
                        : shadeHex(pal.fill, -6);
            ctx.strokeStyle = isFlashed
                ? game.countryFlash.color
                : isHovered
                    ? '#f5c451'
                    : isCurrent
                        ? '#5ce1e6'
                        : pal.stroke;
            ctx.lineWidth = isFlashed ? 2.6 : isHovered || isCurrent ? 1.8 : 1.05;
            ctx.lineJoin = 'round';

            for (const ring of country.normPolygons) {
                ctx.beginPath();
                ring.forEach((p, idx) => {
                    const s = normToScreen(p.nx, p.ny);
                    if (idx === 0) ctx.moveTo(s.x, s.y);
                    else ctx.lineTo(s.x, s.y);
                });
                ctx.closePath();
                ctx.fill();
                if (isFlashed) {
                    ctx.save();
                    ctx.globalAlpha = Math.max(0.15, (game.countryFlash.timer / game.countryFlash.maxTimer) * 0.45);
                    ctx.fillStyle = game.countryFlash.color;
                    ctx.fill();
                    ctx.restore();
                }
                ctx.stroke();
            }
            ctx.restore();
        }

        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const fontSize = Math.max(7.5, Math.min(11.5, 8.2 * Math.sqrt(camera.zoom)));
        ctx.font = `700 ${fontSize}px "Segoe UI", sans-serif`;
        for (const country of COUNTRIES) {
            if (!country.labelNorm) continue;
            if (
                camera.zoom < 1.28 &&
                !['US', 'CA', 'MX', 'BR', 'PE', 'AR', 'GB', 'FR', 'ES', 'DE', 'IT', 'GR', 'PL', 'RU', 'CN', 'IN', 'JP', 'AU', 'NZ', 'EG', 'DZ', 'CD', 'KE', 'ZA', 'GL', 'SA', 'IR', 'KZ', 'ID'].includes(country.id)
            ) {
                continue;
            }
            const pt = normToScreen(country.labelNorm.nx, country.labelNorm.ny);
            ctx.fillStyle = 'rgba(225, 240, 255, 0.34)';
            ctx.fillText(country.name.toUpperCase(), pt.x, pt.y);
        }
        ctx.restore();
    }

    function traceEdgePath(edgeObj) {
        const segs = edgeObj.segments;
        const p0 = worldToScreen(segs[0].ax, segs[0].ay);
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        for (const s of segs) {
            const p = worldToScreen(s.bx, s.by);
            ctx.lineTo(p.x, p.y);
        }
    }

    function drawTrackCorridorsAndWalls(nowSec) {
        const scale = getWorldScale();
        const activePlay = game.mode !== 'START';

        // 1. Draw Blocked & Locked stubs underneath as walled-off hazard corridors
        if (activePlay) {
            for (const key in EDGE_MAP) {
                if (!isEdgeActive(key)) continue;
                if (isEdgeOpen(key)) continue;
                const edge = EDGE_MAP[key];
                const isBlk = game.blockedMap.has(key);
                ctx.save();
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                traceEdgePath(edge);
                ctx.strokeStyle = isBlk ? 'rgba(127, 29, 29, 0.45)' : 'rgba(120, 53, 15, 0.45)';
                ctx.lineWidth = CORRIDOR_R * 1.4 * scale;
                ctx.setLineDash([7, 7]);
                ctx.stroke();
                ctx.restore();
            }
        }

        // 2. Union Pass A: Outer Corridor Guardrail Walls (exact match to collision perimeter!)
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#6e87a0';
        ctx.fillStyle = '#6e87a0';
        const wallWidth = (CORRIDOR_R * 2 + 4.5) * scale;
        const cityWallR = (CITY_R + 2.2) * scale;

        for (const key in EDGE_MAP) {
            if (activePlay && !isEdgeOpen(key)) continue;
            if (activePlay && !isEdgeActive(key)) continue;
            traceEdgePath(EDGE_MAP[key]);
            ctx.lineWidth = wallWidth;
            ctx.stroke();
        }
        for (const c of CITIES) {
            if (activePlay && !isCityActive(c.id)) continue;
            const pt = worldToScreen(c.wx, c.wy);
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, cityWallR, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();

        // 3. Union Pass B: Inner Drivable Road / Sea-Bridge Deck
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        const deckWidth = CORRIDOR_R * 2 * scale;
        const cityDeckR = CITY_R * scale;

        // Sea-lanes deck
        for (const key in EDGE_MAP) {
            const edge = EDGE_MAP[key];
            if (edge.kind !== 'sea') continue;
            if (activePlay && !isEdgeOpen(key)) continue;
            traceEdgePath(edge);
            ctx.strokeStyle = '#11384d';
            ctx.lineWidth = deckWidth;
            ctx.stroke();
        }

        // Overland road deck
        for (const key in EDGE_MAP) {
            const edge = EDGE_MAP[key];
            if (edge.kind !== 'road') continue;
            if (activePlay && !isEdgeOpen(key)) continue;
            traceEdgePath(edge);
            ctx.strokeStyle = '#1d2734';
            ctx.lineWidth = deckWidth;
            ctx.stroke();
        }

        // City plazas
        for (const c of CITIES) {
            if (activePlay && !isCityActive(c.id)) continue;
            const pt = worldToScreen(c.wx, c.wy);
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, cityDeckR, 0, Math.PI * 2);
            ctx.fillStyle = '#222f40';
            ctx.fill();
        }
        ctx.restore();

        // 4. Road Centerlines & Sea-Lane Animated Currents
        ctx.save();
        ctx.lineCap = 'round';
        for (const key in EDGE_MAP) {
            const edge = EDGE_MAP[key];
            if (activePlay && !isEdgeOpen(key)) continue;
            traceEdgePath(edge);
            if (edge.kind === 'road') {
                ctx.strokeStyle = 'rgba(245, 196, 81, 0.42)';
                ctx.lineWidth = Math.max(1, 1.8 * scale);
                ctx.setLineDash([6 * scale, 6 * scale]);
                ctx.lineDashOffset = 0;
            } else {
                ctx.strokeStyle = 'rgba(92, 225, 230, 0.55)';
                ctx.lineWidth = Math.max(1, 1.8 * scale);
                ctx.setLineDash([5 * scale, 7 * scale]);
                ctx.lineDashOffset = -nowSec * 16;
            }
            ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.restore();

        // 5. Hint Navigation Path Highlight
        if (activePlay && game.hintPath.length >= 2) {
            ctx.save();
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.strokeStyle = '#5ce1e6';
            ctx.lineWidth = Math.max(3, 4.5 * scale);
            ctx.setLineDash([10, 7]);
            ctx.lineDashOffset = -nowSec * 36;
            for (let i = 0; i < game.hintPath.length - 1; i++) {
                const key = edgeKey(game.hintPath[i], game.hintPath[i + 1]);
                if (EDGE_MAP[key]) {
                    traceEdgePath(EDGE_MAP[key]);
                    ctx.stroke();
                }
            }
            ctx.restore();
        }

        // 6. Blocked & Locked Barrier Badges
        if (activePlay) {
            for (const key in EDGE_MAP) {
                if (isEdgeOpen(key)) continue;
                const edge = EDGE_MAP[key];
                const midSeg = edge.segments[Math.floor(edge.segments.length / 2)];
                const mid = worldToScreen((midSeg.ax + midSeg.bx) / 2, (midSeg.ay + midSeg.by) / 2);
                const isBlk = game.blockedMap.has(key);

                ctx.save();
                if (isBlk) {
                    const pulse = 1 + Math.sin(nowSec * 4) * 0.1;
                    ctx.beginPath();
                    ctx.arc(mid.x, mid.y, 8 * pulse, 0, Math.PI * 2);
                    ctx.fillStyle = '#7f1d1d';
                    ctx.fill();
                    ctx.strokeStyle = '#fca5a5';
                    ctx.lineWidth = 1.6;
                    ctx.stroke();

                    ctx.beginPath();
                    ctx.moveTo(mid.x - 3.2, mid.y - 3.2);
                    ctx.lineTo(mid.x + 3.2, mid.y + 3.2);
                    ctx.moveTo(mid.x + 3.2, mid.y - 3.2);
                    ctx.lineTo(mid.x - 3.2, mid.y + 3.2);
                    ctx.strokeStyle = '#fff';
                    ctx.lineWidth = 1.8;
                    ctx.stroke();
                } else {
                    ctx.beginPath();
                    ctx.arc(mid.x, mid.y, 8.5, 0, Math.PI * 2);
                    ctx.fillStyle = '#78350f';
                    ctx.fill();
                    ctx.strokeStyle = '#fcd34d';
                    ctx.lineWidth = 1.6;
                    ctx.stroke();
                    ctx.fillStyle = '#fef3c7';
                    ctx.fillRect(mid.x - 3.5, mid.y - 1, 7, 5);
                    ctx.beginPath();
                    ctx.arc(mid.x, mid.y - 1.5, 2.5, Math.PI, 0);
                    ctx.strokeStyle = '#fef3c7';
                    ctx.lineWidth = 1.4;
                    ctx.stroke();
                }
                ctx.restore();
            }
        }
    }

    function drawObstacles(nowSec) {
        if (game.mode === 'START') return;
        const scale = getWorldScale();

        for (const obs of game.obstacles) {
            const pt = worldToScreen(obs.x, obs.y);
            ctx.save();
            ctx.translate(pt.x, pt.y);

            if (obs.kind === 'barrier') {
                ctx.rotate(obs.angle);
                const pw = obs.w * scale;
                const ph = obs.h * scale;
                ctx.fillStyle = '#dc2626';
                ctx.strokeStyle = '#fef08a';
                ctx.lineWidth = 1.4;
                ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
                ctx.strokeRect(-pw / 2, -ph / 2, pw, ph);
                ctx.fillStyle = '#fef08a';
                ctx.fillRect(-pw / 3, -ph / 2, pw / 5, ph);
                ctx.fillRect(pw / 8, -ph / 2, pw / 5, ph);
            } else if (obs.kind === 'blocked') {
                ctx.rotate(obs.angle);
                const pw = obs.w * scale;
                const ph = obs.h * scale;
                ctx.fillStyle = '#7f1d1d';
                ctx.strokeStyle = '#fca5a5';
                ctx.lineWidth = 1.6;
                roundRect(ctx, -pw / 2, -ph / 2, pw, ph, 2.5);
                ctx.fill();
                ctx.stroke();
                // Bold X stop marks
                ctx.beginPath();
                ctx.moveTo(-pw * 0.3, -ph * 0.3);
                ctx.lineTo(pw * 0.3, ph * 0.3);
                ctx.moveTo(pw * 0.3, -ph * 0.3);
                ctx.lineTo(-pw * 0.3, ph * 0.3);
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 1.6;
                ctx.stroke();
            } else if (obs.kind === 'restriction') {
                ctx.rotate(obs.angle);
                const pw = obs.w * scale;
                const ph = obs.h * scale;
                const pulse = 0.72 + Math.sin(nowSec * 3.5) * 0.2;
                ctx.fillStyle = `rgba(126, 34, 206, ${0.42 * pulse})`;
                ctx.strokeStyle = '#f59e0b';
                ctx.lineWidth = 1.5;
                ctx.setLineDash([4, 3]);
                ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
                ctx.strokeRect(-pw / 2, -ph / 2, pw, ph);
                ctx.setLineDash([]);
                // Diagonal caution hatch
                ctx.beginPath();
                ctx.moveTo(-pw * 0.35, -ph * 0.35);
                ctx.lineTo(0, ph * 0.35);
                ctx.moveTo(0, -ph * 0.35);
                ctx.lineTo(pw * 0.35, ph * 0.35);
                ctx.strokeStyle = 'rgba(253, 224, 71, 0.8)';
                ctx.lineWidth = 1.3;
                ctx.stroke();
            } else if (obs.kind === 'water') {
                const r = obs.radius * scale;
                const ripple = 1 + Math.sin(nowSec * 3 + obs.x) * 0.08;
                ctx.beginPath();
                ctx.arc(0, 0, r * ripple, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(14, 116, 144, 0.72)';
                ctx.fill();
                ctx.strokeStyle = '#38bdf8';
                ctx.lineWidth = 1.6;
                ctx.stroke();
                // Animated inner wave arcs
                ctx.rotate(nowSec * 1.4);
                ctx.beginPath();
                ctx.arc(0, 0, r * 0.55, 0, Math.PI * 1.15);
                ctx.strokeStyle = '#bae6fd';
                ctx.lineWidth = 1.4;
                ctx.stroke();
            } else {
                // Mountain Peak (circle collider, multi-peak snow-capped polygon visual)
                const r = obs.radius * scale;
                ctx.beginPath();
                ctx.arc(0, 0, r, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(30, 41, 59, 0.75)';
                ctx.fill();

                // Main mountain triangle silhouette
                ctx.beginPath();
                ctx.moveTo(0, -r * 1.05);
                ctx.lineTo(r * 0.95, r * 0.75);
                ctx.lineTo(-r * 0.95, r * 0.75);
                ctx.closePath();
                ctx.fillStyle = '#64748b';
                ctx.fill();
                ctx.strokeStyle = '#cbd5e1';
                ctx.lineWidth = 1.3;
                ctx.stroke();

                // Snow cap
                ctx.beginPath();
                ctx.moveTo(0, -r * 1.05);
                ctx.lineTo(r * 0.36, -r * 0.32);
                ctx.lineTo(0, -r * 0.45);
                ctx.lineTo(-r * 0.36, -r * 0.32);
                ctx.closePath();
                ctx.fillStyle = '#f8fafc';
                ctx.fill();
            }
            ctx.restore();
        }
    }

    function drawDynamicHazards(nowSec) {
        if (game.mode === 'START') return;
        const scale = getWorldScale();

        for (const h of game.hazards) {
            const pt = worldToScreen(h.x, h.y);
            ctx.save();
            ctx.translate(pt.x, pt.y);

            if (h.kind === 'storm') {
                const r = h.radius * scale;
                // Outer animated storm aura
                const aura = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.4);
                aura.addColorStop(0, 'rgba(56, 189, 248, 0.55)');
                aura.addColorStop(1, 'rgba(56, 189, 248, 0)');
                ctx.fillStyle = aura;
                ctx.beginPath();
                ctx.arc(0, 0, r * 1.4, 0, Math.PI * 2);
                ctx.fill();

                ctx.rotate(nowSec * 4.5);
                ctx.beginPath();
                ctx.arc(0, 0, r, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(14, 165, 233, 0.38)';
                ctx.fill();
                ctx.strokeStyle = '#7dd3fc';
                ctx.lineWidth = 1.8;
                ctx.setLineDash([4, 3]);
                ctx.stroke();
                ctx.setLineDash([]);

                // Spiral cyclone arms
                for (let k = 0; k < 3; k++) {
                    ctx.rotate((Math.PI * 2) / 3);
                    ctx.beginPath();
                    ctx.arc(r * 0.25, 0, r * 0.42, 0, Math.PI);
                    ctx.strokeStyle = '#e0f2fe';
                    ctx.lineWidth = 1.5;
                    ctx.stroke();
                }
            } else if (h.kind === 'spinner') {
                const len = h.armLen * scale;
                const thick = h.armThick * scale;
                ctx.rotate(h.angle);
                // Dual perpendicular rotating arms
                for (let a = 0; a < 2; a++) {
                    ctx.rotate(a === 0 ? 0 : Math.PI / 2);
                    ctx.fillStyle = '#a855f7';
                    ctx.strokeStyle = '#f5d0fe';
                    ctx.lineWidth = 1.2;
                    roundRect(ctx, -len / 2, -thick / 2, len, thick, 2);
                    ctx.fill();
                    ctx.stroke();
                }
                // Center pivot hub
                ctx.beginPath();
                ctx.arc(0, 0, thick * 0.75, 0, Math.PI * 2);
                ctx.fillStyle = '#fde047';
                ctx.fill();
            } else if (h.kind === 'temp-roadblock') {
                ctx.rotate(h.angle);
                const pw = h.w * scale;
                const ph = h.h * scale;
                if (h.active) {
                    // Deployed solid temporary roadblock
                    ctx.fillStyle = '#ef4444';
                    ctx.strokeStyle = '#fef08a';
                    ctx.lineWidth = 1.6;
                    roundRect(ctx, -pw / 2, -ph / 2, pw, ph, 2.5);
                    ctx.fill();
                    ctx.stroke();
                    ctx.fillStyle = '#fef08a';
                    ctx.fillRect(-pw * 0.28, -ph / 2, pw * 0.16, ph);
                    ctx.fillRect(pw * 0.12, -ph / 2, pw * 0.16, ph);
                } else {
                    // Open / recessed state with warning pulse before closing
                    const flash = h.warning && Math.sin(nowSec * 20) > 0;
                    ctx.strokeStyle = flash ? '#f59e0b' : 'rgba(148, 163, 184, 0.5)';
                    ctx.fillStyle = flash ? 'rgba(245, 158, 11, 0.28)' : 'rgba(15, 23, 42, 0.35)';
                    ctx.lineWidth = 1.3;
                    ctx.setLineDash([3, 3]);
                    ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
                    ctx.strokeRect(-pw / 2, -ph / 2, pw, ph);
                    ctx.setLineDash([]);
                }
            } else {
                // moving-barrier
                ctx.rotate(h.angle);
                const pw = h.w * scale;
                const ph = h.h * scale;
                ctx.fillStyle = '#f97316';
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 1.4;
                roundRect(ctx, -pw / 2, -ph / 2, pw, ph, 2.5);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = '#0f172a';
                ctx.fillRect(-pw * 0.25, -ph / 2, pw * 0.18, ph);
                ctx.fillRect(pw * 0.08, -ph / 2, pw * 0.18, ph);
            }

            ctx.restore();
        }
    }

    function drawPortals(nowSec) {
        if (game.mode === 'START') return;
        const scale = getWorldScale();

        for (const p of game.portals) {
            for (const cid of [p.a, p.b]) {
                const c = CITY_MAP[cid];
                const pt = worldToScreen(c.wx, c.wy);
                const r = 13 * scale;

                ctx.save();
                ctx.translate(pt.x, pt.y);
                ctx.rotate(nowSec * 2.2);

                // Outer spinning portal ring
                ctx.beginPath();
                ctx.arc(0, 0, r, 0, Math.PI * 2);
                ctx.strokeStyle = p.color;
                ctx.lineWidth = Math.max(1.8, 2.2 * scale);
                ctx.setLineDash([6, 4]);
                ctx.stroke();
                ctx.setLineDash([]);

                // Counter-rotating inner ring
                ctx.rotate(-nowSec * 4.4);
                ctx.beginPath();
                ctx.arc(0, 0, r * 0.65, 0, Math.PI * 2);
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 1.2;
                ctx.setLineDash([3, 4]);
                ctx.stroke();
                ctx.restore();

                drawBadgePill(ctx, pt.x, pt.y + 18 * scale, 'PORTAL', '#1e1b4b', p.color);
            }
        }
    }

    function drawCitiesAndMarkers(nowSec) {
        const activePlay = game.mode !== 'START';
        const lvl = game.level;
        const t1Id = game.missionTargets[0];
        const t2Id = game.missionTargets[1];
        const t1Done = isTargetCompleted(0);
        const t2Done = isTargetCompleted(1);
        const activeTargetIndex = getActiveTargetIndex();
        const decoySet = new Set(lvl.decoys || []);
        const nextChallengeWaypoint = activePlay && lvl.challenge.type === 'route' && game.challengeStatus === 'active'
            ? lvl.challenge.waypoints[game.challengeProgress]
            : null;

        const keyCities = new Map();
        for (const k of lvl.keys) {
            if (!game.collectedKeys.has(k.id)) keyCities.set(k.city, k);
        }
        const bonusCities = new Map();
        for (const b of lvl.bonuses) {
            if (!game.collectedBonuses.has(b.city)) bonusCities.set(b.city, b);
        }

        for (const city of CITIES) {
            if (activePlay && !isCityActive(city.id)) continue;
            const pt = worldToScreen(city.wx, city.wy);
            const isT1 = activePlay && city.id === t1Id;
            const isT2 = activePlay && city.id === t2Id;
            const isVerified = (isT1 && t1Done) || (isT2 && t2Done);
            const isActiveTarget =
                (isT1 && activeTargetIndex === 0 && !t1Done) ||
                (isT2 && activeTargetIndex === 1 && !t2Done);
            const isDecoy = activePlay && decoySet.has(city.id);
            const isCheckedWrong = activePlay && game.checkedDecoys.has(city.id);
            const isCandidateDecoy = isDecoy && !isCheckedWrong;
            const isChallengeWaypoint = city.id === nextChallengeWaypoint && !isT1 && !isT2;
            const hasKey = activePlay && keyCities.has(city.id);
            const bonus = activePlay ? bonusCities.get(city.id) : null;
            const isHovered = pointer.hoveredCity && pointer.hoveredCity.id === city.id;

            ctx.save();

            // Simultaneous Destination Highlights for both Target #1 and Target #2
            if (isT1 || isT2) {
                const wave = (nowSec * 1.1 + (isT2 ? 0.5 : 0)) % 1;
                const ringRgb = isVerified
                    ? '74, 222, 128'
                    : isT1
                    ? '245, 196, 81'
                    : t1Done
                    ? '255, 107, 107'
                    : '192, 132, 252';
                const glowRadius = isActiveTarget
                    ? 30 + Math.sin(nowSec * 3.2) * 4
                    : 22;
                const glow = ctx.createRadialGradient(pt.x, pt.y, 1, pt.x, pt.y, glowRadius);
                glow.addColorStop(0, `rgba(${ringRgb}, ${isActiveTarget ? 0.38 : 0.2})`);
                glow.addColorStop(1, `rgba(${ringRgb}, 0)`);
                ctx.fillStyle = glow;
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, glowRadius, 0, Math.PI * 2);
                ctx.fill();

                ctx.beginPath();
                ctx.arc(pt.x, pt.y, 9 + wave * 16, 0, Math.PI * 2);
                ctx.strokeStyle = `rgba(${ringRgb}, ${(1 - wave) * 0.85})`;
                ctx.lineWidth = 2.1;
                ctx.stroke();

                // Secondary highlight halo
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, 11, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${ringRgb}, 0.2)`;
                ctx.fill();
            } else if (isChallengeWaypoint) {
                const wave = (nowSec * 1.15) % 1;
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, 8 + wave * 12, 0, Math.PI * 2);
                ctx.strokeStyle = `rgba(92, 225, 230, ${(1 - wave) * 0.8})`;
                ctx.lineWidth = 2;
                ctx.stroke();
            } else if (isCandidateDecoy) {
                const wave = (nowSec * 0.9) % 1;
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, 7 + wave * 10, 0, Math.PI * 2);
                ctx.strokeStyle = `rgba(245, 196, 81, ${(1 - wave) * 0.45})`;
                ctx.lineWidth = 1.4;
                ctx.stroke();
            }

            let r = 3.6;
            let fill = '#cbd5e1';
            let stroke = '#0b192a';

            if (isVerified) {
                r = 7.2;
                fill = '#4ade80';
                stroke = '#fff';
            } else if (isT1) {
                r = 7.2;
                fill = '#f5c451';
                stroke = '#fff';
            } else if (isT2) {
                r = 7.2;
                fill = t1Done ? '#ff6b6b' : '#c084fc';
                stroke = '#fff';
            } else if (isChallengeWaypoint) {
                r = 5.8;
                fill = '#5ce1e6';
                stroke = '#fff';
            } else if (isCheckedWrong) {
                r = 5.4;
                fill = '#ef4444';
                stroke = '#fecaca';
            } else if (isCandidateDecoy) {
                r = 5.8;
                fill = '#eab308';
                stroke = '#fff';
            } else if (hasKey) {
                r = 5.8;
                fill = '#5ce1e6';
                stroke = '#fff';
            } else if (bonus) {
                r = 5.4;
                fill = bonus.type === 'fuel' ? '#34d399' : '#fbbf24';
                stroke = '#fff';
            } else if (activePlay && game.visitedCities.has(city.id)) {
                r = 4.0;
                fill = '#86efac';
            }

            if (isHovered) r += 1.8;

            ctx.beginPath();
            ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
            ctx.fillStyle = fill;
            ctx.fill();
            ctx.strokeStyle = stroke;
            ctx.lineWidth = 1.6;
            ctx.stroke();

            // Target Number / Verification symbol inside markers
            if (isT1 || isT2) {
                ctx.font = '900 8.5px "Segoe UI", sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = isVerified ? '#052e16' : '#0f172a';
                ctx.fillText(isVerified ? '✓' : isT1 ? '1' : '2', pt.x, pt.y + 0.5);

                // Floating DEST 1 / DEST 2 tag
                const badgeText = isVerified
                    ? `DEST ${isT1 ? '1' : '2'} ✓`
                    : `DEST ${isT1 ? '1' : '2'}`;
                const badgeFg = isVerified ? '#4ade80' : isT1 ? '#f5c451' : t1Done ? '#ff6b6b' : '#e9d5ff';
                const badgeBg = isVerified ? '#052e16' : '#0b192a';
                drawBadgePill(ctx, pt.x, pt.y + r + 10, badgeText, badgeBg, badgeFg);
            } else if (isCheckedWrong || isCandidateDecoy) {
                ctx.font = '900 8px "Segoe UI", sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = isCheckedWrong ? '#fff' : '#1e1b08';
                ctx.fillText(isCheckedWrong ? '✗' : '?', pt.x, pt.y + 0.5);
            }

            if (hasKey) {
                const bob = Math.sin(nowSec * 3.5) * 2;
                drawBadgePill(ctx, pt.x, pt.y - 16 + bob, 'PERMIT', '#083344', '#5ce1e6');
            } else if (bonus) {
                const bob = Math.sin(nowSec * 3.5 + 1) * 2;
                drawBadgePill(
                    ctx,
                    pt.x,
                    pt.y - 16 + bob,
                    bonus.type === 'fuel' ? '+FUEL' : '+RELIC',
                    '#052e16',
                    bonus.type === 'fuel' ? '#4ade80' : '#fbbf24'
                );
            }

            const showCityName =
                !activePlay
                    ? ['newyork', 'london', 'cairo', 'tokyo', 'sydney', 'rio'].includes(city.id)
                    : isVerified ||
                      (isT1 && game.revealedTargets.has(0)) ||
                      (isT2 && game.revealedTargets.has(1)) ||
                      hasKey ||
                      bonus ||
                      isHovered ||
                      city.id === game.nearestCity ||
                      camera.zoom >= 1.5;

            if (showCityName) {
                ctx.font = `${isT1 || isT2 || isHovered ? '700' : '600'} 10px "Segoe UI", sans-serif`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'bottom';
                const ly = pt.y - r - 5;
                ctx.lineWidth = 3;
                ctx.strokeStyle = 'rgba(5, 13, 24, 0.9)';
                ctx.strokeText(city.name, pt.x, ly);
                ctx.fillStyle = isVerified ? '#86efac' : isT1 || isT2 ? '#fef08a' : '#e2eef8';
                ctx.fillText(city.name, pt.x, ly);
            }

            ctx.restore();
        }
    }

    function drawDynamicHazards(nowSec) {
        if (game.mode === 'START') return;
        const scale = getWorldScale();

        for (const h of game.hazards) {
            const pt = worldToScreen(h.x, h.y);
            ctx.save();
            ctx.translate(pt.x, pt.y);

            if (h.kind === 'storm') {
                const r = h.radius * scale;
                // Outer animated storm aura
                const aura = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 1.4);
                aura.addColorStop(0, 'rgba(56, 189, 248, 0.55)');
                aura.addColorStop(1, 'rgba(56, 189, 248, 0)');
                ctx.fillStyle = aura;
                ctx.beginPath();
                ctx.arc(0, 0, r * 1.4, 0, Math.PI * 2);
                ctx.fill();

                ctx.rotate(nowSec * 4.5);
                ctx.beginPath();
                ctx.arc(0, 0, r, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(14, 165, 233, 0.38)';
                ctx.fill();
                ctx.strokeStyle = '#7dd3fc';
                ctx.lineWidth = 1.8;
                ctx.setLineDash([4, 3]);
                ctx.stroke();
                ctx.setLineDash([]);

                // Spiral cyclone arms
                for (let k = 0; k < 3; k++) {
                    ctx.rotate((Math.PI * 2) / 3);
                    ctx.beginPath();
                    ctx.arc(r * 0.25, 0, r * 0.42, 0, Math.PI);
                    ctx.strokeStyle = '#e0f2fe';
                    ctx.lineWidth = 1.5;
                    ctx.stroke();
                }
            } else if (h.kind === 'spinner') {
                const len = h.armLen * scale;
                const thick = h.armThick * scale;
                ctx.rotate(h.angle);
                // Dual perpendicular rotating arms
                for (let a = 0; a < 2; a++) {
                    ctx.rotate(a === 0 ? 0 : Math.PI / 2);
                    ctx.fillStyle = '#a855f7';
                    ctx.strokeStyle = '#f5d0fe';
                    ctx.lineWidth = 1.2;
                    roundRect(ctx, -len / 2, -thick / 2, len, thick, 2);
                    ctx.fill();
                    ctx.stroke();
                }
                // Center pivot hub
                ctx.beginPath();
                ctx.arc(0, 0, thick * 0.75, 0, Math.PI * 2);
                ctx.fillStyle = '#fde047';
                ctx.fill();
            } else if (h.kind === 'temp-roadblock') {
                ctx.rotate(h.angle);
                const pw = h.w * scale;
                const ph = h.h * scale;
                if (h.active) {
                    // Deployed solid temporary roadblock
                    ctx.fillStyle = '#ef4444';
                    ctx.strokeStyle = '#fef08a';
                    ctx.lineWidth = 1.6;
                    roundRect(ctx, -pw / 2, -ph / 2, pw, ph, 2.5);
                    ctx.fill();
                    ctx.stroke();
                    ctx.fillStyle = '#fef08a';
                    ctx.fillRect(-pw * 0.28, -ph / 2, pw * 0.16, ph);
                    ctx.fillRect(pw * 0.12, -ph / 2, pw * 0.16, ph);
                } else {
                    // Open / recessed state with warning pulse before closing
                    const flash = h.warning && Math.sin(nowSec * 20) > 0;
                    ctx.strokeStyle = flash ? '#f59e0b' : 'rgba(148, 163, 184, 0.5)';
                    ctx.fillStyle = flash ? 'rgba(245, 158, 11, 0.28)' : 'rgba(15, 23, 42, 0.35)';
                    ctx.lineWidth = 1.3;
                    ctx.setLineDash([3, 3]);
                    ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
                    ctx.strokeRect(-pw / 2, -ph / 2, pw, ph);
                    ctx.setLineDash([]);
                }
            } else {
                // moving-barrier
                ctx.rotate(h.angle);
                const pw = h.w * scale;
                const ph = h.h * scale;
                ctx.fillStyle = '#f97316';
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 1.4;
                roundRect(ctx, -pw / 2, -ph / 2, pw, ph, 2.5);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = '#0f172a';
                ctx.fillRect(-pw * 0.25, -ph / 2, pw * 0.18, ph);
                ctx.fillRect(pw * 0.08, -ph / 2, pw * 0.18, ph);
            }

            ctx.restore();
        }
    }

    function drawBadgePill(c, x, y, label, bg, fg) {
        c.save();
        c.font = '800 8px "Segoe UI", sans-serif';
        const w = c.measureText(label).width + 9;
        c.fillStyle = bg;
        c.strokeStyle = fg;
        c.lineWidth = 1.1;
        roundRect(c, x - w / 2, y - 6.5, w, 13, 6.5);
        c.fill();
        c.stroke();
        c.fillStyle = fg;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(label, x, y + 0.5);
        c.restore();
    }

    function drawRacingVehicle(nowSec) {
        if (game.mode === 'START') return;

        const scale = getWorldScale();

        // Draw fading tire skid marks
        ctx.save();
        for (const sk of vehicle.skidMarks) {
            const sp = worldToScreen(sk.x, sk.y);
            ctx.globalAlpha = Math.max(0, (sk.life / 1.4) * 0.45);
            ctx.fillStyle = '#0f172a';
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, Math.max(1.5, 2.2 * scale), 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();

        const pt = worldToScreen(vehicle.x, vehicle.y);
        const carScale = Math.max(0.95, scale * 1.15);

        ctx.save();
        ctx.translate(pt.x, pt.y);

        // Navigation Guidance Compass Bearing Arc around vehicle
        if (game.mode === 'PLAYING' && game.guidanceEnabled) {
            const targetCity = getActiveTargetCity();
            const bearAngle = Math.atan2(targetCity.wy - vehicle.y, targetCity.wx - vehicle.x);
            const ringR = 16 * carScale;
            ctx.save();
            ctx.rotate(bearAngle);
            ctx.beginPath();
            ctx.arc(0, 0, ringR, -0.45, 0.45);
            ctx.strokeStyle = 'rgba(92, 225, 230, 0.68)';
            ctx.lineWidth = 1.8;
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(ringR + 5, 0);
            ctx.lineTo(ringR - 1, -3.5);
            ctx.lineTo(ringR - 1, 3.5);
            ctx.closePath();
            ctx.fillStyle = '#5ce1e6';
            ctx.fill();
            ctx.restore();
        }

        // Subtle ground shadow
        ctx.save();
        ctx.rotate(vehicle.angle);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        roundRect(ctx, -9 * carScale, -5 * carScale + 2, 19 * carScale, 10 * carScale, 3 * carScale);
        ctx.fill();
        ctx.restore();

        ctx.rotate(vehicle.angle);

        // Headlight beam cones
        ctx.save();
        const beamGrad = ctx.createLinearGradient(8 * carScale, 0, 36 * carScale, 0);
        beamGrad.addColorStop(0, 'rgba(254, 240, 138, 0.32)');
        beamGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(8 * carScale, -3.5 * carScale);
        ctx.lineTo(36 * carScale, -11 * carScale);
        ctx.lineTo(36 * carScale, 11 * carScale);
        ctx.lineTo(8 * carScale, 3.5 * carScale);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Engine Glow & Twin Exhaust Afterburner Flame
        const speedRatio = Math.min(1, vehicle.speed / 195);
        const glowPower = Math.max(vehicle.throttle, speedRatio * 0.75, vehicle.boostTimer > 0 ? 1 : 0);
        if (glowPower > 0.05) {
            const flicker = 0.85 + Math.sin(nowSec * 45) * 0.15;
            const flameLen = (5 + glowPower * 11) * flicker * carScale;
            const glowColor = vehicle.boostTimer > 0 ? 'rgba(92, 225, 230, 0.75)' : 'rgba(249, 115, 22, 0.7)';

            // Radial engine bloom
            const bloom = ctx.createRadialGradient(-9 * carScale, 0, 1, -9 * carScale, 0, 12 * carScale * (0.6 + glowPower * 0.6));
            bloom.addColorStop(0, vehicle.boostTimer > 0 ? 'rgba(92, 225, 230, 0.85)' : 'rgba(251, 191, 36, 0.75)');
            bloom.addColorStop(1, 'rgba(251, 191, 36, 0)');
            ctx.fillStyle = bloom;
            ctx.beginPath();
            ctx.arc(-9 * carScale, 0, 14 * carScale, 0, Math.PI * 2);
            ctx.fill();

            // Twin exhaust cones
            for (const offsetY of [-2.4 * carScale, 2.4 * carScale]) {
                ctx.beginPath();
                ctx.moveTo(-8.5 * carScale, offsetY - 1.4 * carScale);
                ctx.lineTo(-8.5 * carScale - flameLen, offsetY);
                ctx.lineTo(-8.5 * carScale, offsetY + 1.4 * carScale);
                ctx.closePath();
                ctx.fillStyle = glowColor;
                ctx.fill();
            }
        }

        // 4 Wheels (Front wheels visibly pivot with steerAngle!)
        const wheelW = 4.2 * carScale;
        const wheelH = 2.0 * carScale;
        ctx.fillStyle = '#0f172a';
        // Rear wheels
        ctx.fillRect(-7 * carScale, -6.2 * carScale, wheelW, wheelH);
        ctx.fillRect(-7 * carScale, 4.2 * carScale, wheelW, wheelH);
        // Front steerable wheels
        for (const wy of [-5.2 * carScale, 5.2 * carScale]) {
            ctx.save();
            ctx.translate(4.8 * carScale, wy);
            ctx.rotate(vehicle.steerAngle);
            ctx.fillRect(-wheelW / 2, -wheelH / 2, wheelW, wheelH);
            ctx.restore();
        }

        // Main Racing Chassis Body
        const bodyGrad = ctx.createLinearGradient(-9 * carScale, 0, 9.5 * carScale, 0);
        bodyGrad.addColorStop(0, '#d97706');
        bodyGrad.addColorStop(0.55, '#f5c451');
        bodyGrad.addColorStop(1, '#fef08a');
        ctx.fillStyle = bodyGrad;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(1, 1.1 * carScale);
        roundRect(ctx, -9 * carScale, -4.8 * carScale, 18.5 * carScale, 9.6 * carScale, 3.2 * carScale);
        ctx.fill();
        ctx.stroke();

        // Center Racing Stripe
        ctx.fillStyle = '#083344';
        ctx.fillRect(-8.5 * carScale, -1.2 * carScale, 17 * carScale, 2.4 * carScale);

        // Cockpit Windshield Canopy
        ctx.fillStyle = '#38bdf8';
        roundRect(ctx, -2.5 * carScale, -3.1 * carScale, 6.2 * carScale, 6.2 * carScale, 2 * carScale);
        ctx.fill();

        // Brake Lights (bright crimson when S/Down is pressed)
        ctx.fillStyle = vehicle.braking ? '#ff3b3b' : '#7f1d1d';
        if (vehicle.braking) {
            ctx.shadowColor = '#ff3b3b';
            ctx.shadowBlur = 8;
        }
        ctx.fillRect(-9.2 * carScale, -3.8 * carScale, 1.5 * carScale, 2.2 * carScale);
        ctx.fillRect(-9.2 * carScale, 1.6 * carScale, 1.5 * carScale, 2.2 * carScale);
        ctx.shadowBlur = 0;

        ctx.restore();

        // Temporary Movement Restriction / Speed Reduction Pill above vehicle
        if (
            game.mode === 'PLAYING' &&
            (vehicle.controlLockTimer > 0 || vehicle.speedPenaltyTimer > 0)
        ) {
            const label = vehicle.restrictionLabel || 'SLOWED';
            const bg = vehicle.controlLockTimer > 0 ? '#7f1d1d' : '#451a03';
            const fg = vehicle.controlLockTimer > 0 ? '#fca5a5' : '#fde047';
            drawBadgePill(ctx, pt.x, pt.y - 18 * carScale, label, bg, fg);
        }
    }

    function drawAtmosphereAndCompass(nowSec) {
        ctx.save();
        for (const cl of clouds) {
            const pt = normToScreen(cl.nx, cl.ny);
            const rx = cl.rx * viewWidth * camera.zoom;
            const ry = cl.ry * viewHeight * camera.zoom;
            ctx.fillStyle = 'rgba(225, 242, 255, 0.04)';
            ctx.beginPath();
            ctx.ellipse(pt.x, pt.y, rx, ry, 0, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();

        const roseX = 44;
        const roseY = viewHeight - (game.mode === 'START' ? 46 : 78);
        ctx.save();
        ctx.translate(roseX, roseY);
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.arc(0, 0, 20, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(130, 180, 225, 0.45)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.rotate(Math.sin(nowSec * 0.5) * 0.04);
        ctx.beginPath();
        ctx.moveTo(0, -16);
        ctx.lineTo(4, -3);
        ctx.lineTo(0, -5);
        ctx.lineTo(-4, -3);
        ctx.closePath();
        ctx.fillStyle = '#f5c451';
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(0, 16);
        ctx.lineTo(4, 3);
        ctx.lineTo(0, 5);
        ctx.lineTo(-4, 3);
        ctx.closePath();
        ctx.fillStyle = '#5ce1e6';
        ctx.fill();

        ctx.font = '800 8px "Segoe UI", sans-serif';
        ctx.fillStyle = '#eef5fc';
        ctx.textAlign = 'center';
        ctx.fillText('N', 0, -23);
        ctx.restore();
    }

    function drawParticlesAndText() {
        ctx.save();
        for (const pulse of game.visualPulses) {
            const progress = 1 - pulse.life / pulse.maxLife;
            ctx.globalAlpha = (1 - progress) * 0.78;
            ctx.strokeStyle = pulse.color;
            ctx.lineWidth = Math.max(0.8, 2.6 * (1 - progress));
            ctx.beginPath();
            ctx.arc(pulse.x, pulse.y, 8 + progress * pulse.maxRadius, 0, Math.PI * 2);
            ctx.stroke();
        }
        for (const p of game.particles) {
            const alpha = Math.max(0, p.life / p.maxLife);
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        }
        for (const ft of game.floatingTexts) {
            const alpha = Math.max(0, ft.life / ft.maxLife);
            ctx.globalAlpha = alpha;
            ctx.font = '800 13px "Segoe UI", sans-serif';
            ctx.textAlign = 'center';
            ctx.strokeStyle = 'rgba(5, 13, 24, 0.9)';
            ctx.lineWidth = 3;
            ctx.strokeText(ft.text, ft.x, ft.y);
            ctx.fillStyle = ft.color;
            ctx.fillText(ft.text, ft.x, ft.y);
        }
        ctx.restore();
    }

    function drawHoverTooltip() {
        if (game.mode !== 'PLAYING') return;
        if (pointer.sx < 0 || pointer.sy < 0) return;

        let title = '';
        let sub = '';
        if (pointer.hoveredCity) {
            const c = pointer.hoveredCity;
            title = `${c.name}, ${c.country}`;
            sub = c.continent;
        } else if (pointer.hoveredCountry) {
            title = pointer.hoveredCountry.name;
            sub = pointer.hoveredCountry.continent;
        } else {
            return;
        }

        ctx.save();
        ctx.font = '700 12px "Segoe UI", sans-serif';
        const w1 = ctx.measureText(title).width;
        ctx.font = '500 11px "Segoe UI", sans-serif';
        const w2 = ctx.measureText(sub).width;
        const boxW = Math.max(w1, w2) + 22;
        const boxH = 40;
        let tx = pointer.sx + 14;
        let ty = pointer.sy - boxH - 10;
        if (tx + boxW > viewWidth - 10) tx = pointer.sx - boxW - 14;
        if (ty < 10) ty = pointer.sy + 18;

        ctx.fillStyle = 'rgba(7, 18, 32, 0.9)';
        ctx.strokeStyle = 'rgba(92, 225, 230, 0.42)';
        ctx.lineWidth = 1.2;
        roundRect(ctx, tx, ty, boxW, boxH, 10);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#eef5fc';
        ctx.font = '700 12px "Segoe UI", sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(title, tx + 11, ty + 7);

        ctx.fillStyle = '#98b4cc';
        ctx.font = '500 11px "Segoe UI", sans-serif';
        ctx.fillText(sub, tx + 11, ty + 22);
        ctx.restore();
    }

    function roundRect(c, x, y, w, h, r) {
        c.beginPath();
        c.moveTo(x + r, y);
        c.lineTo(x + w - r, y);
        c.quadraticCurveTo(x + w, y, x + w, y + r);
        c.lineTo(x + w, y + h - r);
        c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        c.lineTo(x + r, y + h);
        c.quadraticCurveTo(x, y + h, x, y + h - r);
        c.lineTo(x, y + r);
        c.quadraticCurveTo(x, y, x + r, y);
        c.closePath();
    }

    function getMiniMapPlot(width, height) {
        const pad = 7;
        const aspect = WORLD_W / WORLD_H;
        let plotWidth = width - pad * 2;
        let plotHeight = plotWidth / aspect;
        if (plotHeight > height - pad * 2) {
            plotHeight = height - pad * 2;
            plotWidth = plotHeight * aspect;
        }
        return {
            x: (width - plotWidth) / 2,
            y: (height - plotHeight) / 2,
            width: plotWidth,
            height: plotHeight
        };
    }

    function miniMapPoint(plot, wx, wy) {
        return {
            x: plot.x + (wx / WORLD_W) * plot.width,
            y: plot.y + (wy / WORLD_H) * plot.height
        };
    }

    function drawMiniMapBase(width, height, dpr, plot) {
        const cacheWidth = Math.round(width * dpr);
        const cacheHeight = Math.round(height * dpr);
        if (miniMapCacheCanvas.width !== cacheWidth) miniMapCacheCanvas.width = cacheWidth;
        if (miniMapCacheCanvas.height !== cacheHeight) miniMapCacheCanvas.height = cacheHeight;

        const c = miniMapCacheCtx;
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        c.clearRect(0, 0, width, height);
        c.fillStyle = '#071827';
        c.fillRect(0, 0, width, height);

        c.save();
        c.strokeStyle = 'rgba(125, 180, 215, 0.1)';
        c.lineWidth = 0.6;
        for (let i = 1; i < 6; i++) {
            const x = plot.x + (plot.width * i) / 6;
            const y = plot.y + (plot.height * i) / 4;
            c.beginPath();
            c.moveTo(x, plot.y);
            c.lineTo(x, plot.y + plot.height);
            c.moveTo(plot.x, y);
            c.lineTo(plot.x + plot.width, y);
            c.stroke();
        }

        for (const country of COUNTRIES) {
            const palette = CONTINENT_PALETTE[country.continent];
            for (const ring of country.normPolygons) {
                if (!ring.length) continue;
                c.beginPath();
                ring.forEach((point, index) => {
                    const x = plot.x + point.nx * plot.width;
                    const y = plot.y + point.ny * plot.height;
                    if (index === 0) c.moveTo(x, y);
                    else c.lineTo(x, y);
                });
                c.closePath();
                c.fillStyle = palette ? palette.fill : '#17364c';
                c.globalAlpha = 0.36;
                c.fill();
                c.globalAlpha = 1;
                c.strokeStyle = 'rgba(125, 180, 215, 0.2)';
                c.lineWidth = 0.55;
                c.stroke();
            }
        }

        for (const key in EDGE_MAP) {
            if (!isEdgeActive(key)) continue;
            const edge = EDGE_MAP[key];
            const open = isEdgeOpen(key);
            const blocked = game.blockedMap.has(key);
            c.beginPath();
            for (const segment of edge.segments) {
                const from = miniMapPoint(plot, segment.ax, segment.ay);
                const to = miniMapPoint(plot, segment.bx, segment.by);
                c.moveTo(from.x, from.y);
                c.lineTo(to.x, to.y);
            }
            c.lineWidth = edge.kind === 'sea' ? 0.85 : 1.05;
            c.lineCap = 'round';
            c.lineJoin = 'round';
            c.setLineDash(open && edge.kind === 'sea' ? [2, 2] : open ? [] : [2, 2]);
            c.strokeStyle = open
                ? edge.kind === 'sea' ? 'rgba(92, 225, 230, 0.56)' : 'rgba(245, 196, 81, 0.52)'
                : blocked ? 'rgba(248, 113, 113, 0.55)' : 'rgba(245, 158, 11, 0.6)';
            c.stroke();
        }
        c.setLineDash([]);
        c.restore();
    }

    function drawMiniMap(nowSec) {
        if (miniMapPanel.classList.contains('hidden')) return;
        const rect = miniMapCanvas.getBoundingClientRect();
        if (rect.width < 1 || rect.height < 1) return;

        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const pixelWidth = Math.round(rect.width * dpr);
        const pixelHeight = Math.round(rect.height * dpr);
        if (miniMapCanvas.width !== pixelWidth) miniMapCanvas.width = pixelWidth;
        if (miniMapCanvas.height !== pixelHeight) miniMapCanvas.height = pixelHeight;

        const width = rect.width;
        const height = rect.height;
        const plot = getMiniMapPlot(width, height);
        const keyState = Array.from(game.collectedKeys).sort().join(',');
        const cacheKey = `${pixelWidth}x${pixelHeight}:${game.level.id}:${keyState}`;
        if (cacheKey !== miniMapCacheKey) {
            drawMiniMapBase(width, height, dpr, plot);
            miniMapCacheKey = cacheKey;
        }

        miniMapCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        miniMapCtx.clearRect(0, 0, width, height);
        miniMapCtx.drawImage(
            miniMapCacheCanvas,
            0,
            0,
            miniMapCacheCanvas.width,
            miniMapCacheCanvas.height,
            0,
            0,
            width,
            height
        );

        const c = miniMapCtx;
        c.save();
        c.beginPath();
        c.rect(plot.x, plot.y, plot.width, plot.height);
        c.clip();

        for (const obstacle of game.obstacles) {
            const point = miniMapPoint(plot, obstacle.x, obstacle.y);
            c.fillStyle = '#f97316';
            c.fillRect(point.x - 1.5, point.y - 1.5, 3, 3);
        }

        for (const hazard of game.hazards) {
            const point = miniMapPoint(plot, hazard.x, hazard.y);
            const near = Math.hypot(vehicle.x - hazard.x, vehicle.y - hazard.y) < 150;
            const radius = near ? 4.1 : 2.4;
            c.beginPath();
            c.arc(point.x, point.y, radius, 0, Math.PI * 2);
            c.fillStyle = hazard.active === false ? '#fbbf24' : '#ef4444';
            c.globalAlpha = hazard.active === false && !hazard.warning ? 0.48 : 0.95;
            c.fill();
            c.globalAlpha = 1;
            if (near) {
                c.beginPath();
                c.arc(point.x, point.y, radius + 2 + Math.sin(nowSec * 5) * 1.2, 0, Math.PI * 2);
                c.strokeStyle = 'rgba(248, 113, 113, 0.85)';
                c.lineWidth = 1;
                c.stroke();
            }
        }

        for (const portal of game.portals) {
            const a = CITY_MAP[portal.a];
            const b = CITY_MAP[portal.b];
            const from = miniMapPoint(plot, a.wx, a.wy);
            const to = miniMapPoint(plot, b.wx, b.wy);
            c.beginPath();
            c.moveTo(from.x, from.y);
            c.lineTo(to.x, to.y);
            c.strokeStyle = 'rgba(192, 132, 252, 0.48)';
            c.lineWidth = 1;
            c.setLineDash([2, 3]);
            c.stroke();
            c.setLineDash([]);
            for (const point of [from, to]) {
                c.beginPath();
                c.arc(point.x, point.y, 3.4 + Math.sin(nowSec * 4) * 0.7, 0, Math.PI * 2);
                c.fillStyle = '#c084fc';
                c.fill();
                c.strokeStyle = '#f3e8ff';
                c.lineWidth = 0.8;
                c.stroke();
            }
        }

        for (let index = 0; index < game.missionTargets.length; index++) {
            const city = CITY_MAP[game.missionTargets[index]];
            const point = miniMapPoint(plot, city.wx, city.wy);
            const complete = isTargetCompleted(index);
            const color = complete ? '#4ade80' : index === 0 ? '#f5c451' : '#fb7185';
            const pulse = complete ? 0 : (Math.sin(nowSec * 4 + index) + 1) * 0.5;
            c.beginPath();
            c.arc(point.x, point.y, complete ? 5 : 6 + pulse * 2.3, 0, Math.PI * 2);
            c.strokeStyle = color;
            c.globalAlpha = complete ? 0.85 : 0.4 + pulse * 0.45;
            c.lineWidth = complete ? 1.2 : 1.5;
            c.stroke();
            c.globalAlpha = 1;
            c.beginPath();
            c.arc(point.x, point.y, 3.5, 0, Math.PI * 2);
            c.fillStyle = color;
            c.fill();
            c.font = '800 6px "Segoe UI", sans-serif';
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.fillStyle = '#071827';
            c.fillText(String(index + 1), point.x, point.y + 0.2);
        }

        const player = miniMapPoint(plot, vehicle.x, vehicle.y);
        const target = getActiveTargetCity();
        const dx = target.wx - vehicle.x;
        const dy = target.wy - vehicle.y;
        const bearing = getCardinalBearing(dx, dy);
        const km = Math.round(Math.hypot(dx, dy) * 18);
        const guidance = game.missionIndex >= game.missionTargets.length
            ? 'ALL DESTINATIONS REACHED'
            : `TO #${getActiveTargetIndex() + 1} · ${bearing} · ${km.toLocaleString()} KM`;
        if (miniMapGuidance.textContent !== guidance) miniMapGuidance.textContent = guidance;

        const direction = Math.atan2(dy, dx);
        c.beginPath();
        c.moveTo(player.x, player.y);
        c.lineTo(player.x + Math.cos(direction) * 11, player.y + Math.sin(direction) * 11);
        c.strokeStyle = '#5ce1e6';
        c.lineWidth = 1.6;
        c.stroke();
        c.save();
        c.translate(player.x, player.y);
        c.rotate(vehicle.angle);
        c.beginPath();
        c.moveTo(5.5, 0);
        c.lineTo(-3.8, -3.2);
        c.lineTo(-2.2, 0);
        c.lineTo(-3.8, 3.2);
        c.closePath();
        c.fillStyle = '#ffffff';
        c.shadowColor = '#5ce1e6';
        c.shadowBlur = 5;
        c.fill();
        c.restore();
        c.restore();

        miniMapCtx.strokeStyle = 'rgba(92, 225, 230, 0.42)';
        miniMapCtx.lineWidth = 1;
        miniMapCtx.strokeRect(plot.x, plot.y, plot.width, plot.height);
    }

    function focusMainMapFromMiniMap(event) {
        if (!miniMapPanel.classList.contains('expanded') || game.mode !== 'PLAYING') return;
        const rect = miniMapCanvas.getBoundingClientRect();
        const plot = getMiniMapPlot(rect.width, rect.height);
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        if (x < plot.x || x > plot.x + plot.width || y < plot.y || y > plot.y + plot.height) return;

        const worldX = ((x - plot.x) / plot.width) * WORLD_W;
        const worldY = ((y - plot.y) / plot.height) * WORLD_H;
        camera.followVehicle = false;
        btnCamFollow.classList.remove('active');
        camera.targetZoom = Math.max(camera.targetZoom, 1.6);
        const base = getBaseMapRect();
        const baseX = base.x + (worldX / WORLD_W) * base.w;
        const baseY = base.y + (worldY / WORLD_H) * base.h;
        camera.targetPanX = -(baseX - viewWidth / 2) * camera.targetZoom;
        camera.targetPanY = -(baseY - viewHeight / 2) * camera.targetZoom;
        clampCameraTargets();
    }

    // ================= MAIN LOOP =================
    let lastTime = performance.now();

    function tick(now) {
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        const nowSec = now / 1000;

        if (game.mode === 'PLAYING' && now - lastActiveRunSaveAt >= 5000) {
            persistActiveRun();
        }

        if (camera.shake > 0) camera.shake = Math.max(0, camera.shake - dt * 20);

        // Follow Cam tracking
        if (game.mode === 'PLAYING' && camera.followVehicle) {
            const base = getBaseMapRect();
            const bx = base.x + (vehicle.x / WORLD_W) * base.w;
            const by = base.y + (vehicle.y / WORLD_H) * base.h;
            camera.targetPanX = -(bx - viewWidth / 2) * camera.targetZoom;
            camera.targetPanY = -(by - viewHeight / 2) * camera.targetZoom;
            clampCameraTargets();
        }

        const ease = 1 - Math.pow(0.001, dt);
        camera.zoom += (camera.targetZoom - camera.zoom) * ease;
        camera.panX += (camera.targetPanX - camera.panX) * ease;
        camera.panY += (camera.targetPanY - camera.panY) * ease;

        for (const cl of clouds) {
            cl.nx = (cl.nx + cl.speed * dt) % 1.1;
            if (cl.nx > 1.05) cl.nx = -0.05;
        }

        if (game.mode === 'PLAYING') {
            game.elapsed += dt;
            const countryChallenge = game.level.challenge;
            if (
                countryChallenge.type === 'country-sprint' &&
                game.challengeStatus === 'active' &&
                game.elapsed > countryChallenge.deadlineSeconds
            ) {
                failRunChallenge();
            }
            if (game.countdownEnabled && game.elapsed >= game.level.countdownSeconds) {
                game.elapsed = game.level.countdownSeconds;
                updateHUD();
                triggerLoss('The countdown reached zero before all destinations were reached.', 'Time Expired!');
            }
        }

        if (game.mode === 'PLAYING') {
            updateDynamicHazards();
            updateVehiclePhysics(dt);
            if (game.mode === 'PLAYING') AudioFX.updateEngine(vehicle.throttle, vehicle.speed);
            else AudioFX.stopEngine();
            updateCountryNavigation(dt);
            updateHUD();

            if (game.hintTimer > 0) {
                game.hintTimer -= dt;
                if (game.hintTimer <= 0) game.hintPath = [];
            }
            if (game.toastTimer > 0) {
                game.toastTimer -= dt;
                if (game.toastTimer <= 0) toastBanner.classList.add('hidden');
            }
        }

        for (let i = vehicle.skidMarks.length - 1; i >= 0; i--) {
            vehicle.skidMarks[i].life -= dt;
            if (vehicle.skidMarks[i].life <= 0) vehicle.skidMarks.splice(i, 1);
        }

        for (let i = game.particles.length - 1; i >= 0; i--) {
            const p = game.particles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.life -= dt;
            if (p.life <= 0) game.particles.splice(i, 1);
        }
        for (let i = game.visualPulses.length - 1; i >= 0; i--) {
            const pulse = game.visualPulses[i];
            pulse.life -= dt;
            if (pulse.life <= 0) game.visualPulses.splice(i, 1);
        }
        for (let i = game.floatingTexts.length - 1; i >= 0; i--) {
            const ft = game.floatingTexts[i];
            ft.y -= 26 * dt;
            ft.life -= dt;
            if (ft.life <= 0) game.floatingTexts.splice(i, 1);
        }

        drawOceanAndGraticule(nowSec);
        drawCountries();
        drawTrackCorridorsAndWalls(nowSec);
        drawObstacles(nowSec);
        drawDynamicHazards(nowSec);
        drawPortals(nowSec);
        drawCitiesAndMarkers(nowSec);
        drawRacingVehicle(nowSec);
        drawAtmosphereAndCompass(nowSec);
        drawParticlesAndText();
        drawHoverTooltip();
        drawMiniMap(nowSec);

        requestAnimationFrame(tick);
    }

    // ================= INPUT HANDLING =================
    function updateHover(sx, sy) {
        pointer.sx = sx;
        pointer.sy = sy;
        pointer.hoveredCity = null;
        pointer.hoveredCountry = null;

        let bestDist = 16;
        for (const city of CITIES) {
            if (game.mode !== 'START' && !isCityActive(city.id)) continue;
            const pt = worldToScreen(city.wx, city.wy);
            const d = Math.hypot(sx - pt.x, sy - pt.y);
            if (d < bestDist) {
                bestDist = d;
                pointer.hoveredCity = city;
            }
        }
        if (!pointer.hoveredCity) {
            const norm = screenToNorm(sx, sy);
            pointer.hoveredCountry = findCountryAtNorm(norm.nx, norm.ny);
        }
    }

    canvas.addEventListener('pointerdown', (e) => {
        AudioFX.ensure(true);
        const rect = canvas.getBoundingClientRect();
        camera.dragging = true;
        camera.dragStartX = e.clientX - rect.left;
        camera.dragStartY = e.clientY - rect.top;
        canvas.classList.add('dragging');
    });

    window.addEventListener('pointermove', (e) => {
        const rect = canvas.getBoundingClientRect();
        const sx = e.clientX - rect.left;
        const sy = e.clientY - rect.top;

        if (camera.dragging && !camera.followVehicle && camera.targetZoom > 1.01) {
            camera.targetPanX += sx - camera.dragStartX;
            camera.targetPanY += sy - camera.dragStartY;
            clampCameraTargets();
            camera.dragStartX = sx;
            camera.dragStartY = sy;
        }

        if (sx >= 0 && sy >= 0 && sx <= viewWidth && sy <= viewHeight) {
            updateHover(sx, sy);
        } else {
            pointer.sx = -9999;
            pointer.sy = -9999;
        }
    });

    window.addEventListener('pointerup', () => {
        camera.dragging = false;
        canvas.classList.remove('dragging');
    });

    canvas.addEventListener(
        'wheel',
        (e) => {
            if (game.mode !== 'PLAYING') return;
            e.preventDefault();
            const rect = canvas.getBoundingClientRect();
            zoomAt(e.deltaY < 0 ? 1.18 : 0.85, e.clientX - rect.left, e.clientY - rect.top);
        },
        { passive: false }
    );

    window.addEventListener('keydown', (e) => {
        const key = e.key.toLowerCase();

        if (key === 'p' || key === 'escape') {
            if (game.mode === 'PLAYING') setMode('PAUSED');
            else if (game.mode === 'PAUSED') setMode('PLAYING');
            else if (game.mode === 'INSTRUCTIONS') setMode(game.returnMode);
            else if (game.mode === 'LEVEL_SELECT') setMode(game.returnMode);
            return;
        }

        if (game.mode !== 'PLAYING') return;

        if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
            e.preventDefault();
            AudioFX.ensure(true);
        }

        if (key === ' ') {
            interactWithPortal();
            return;
        }

        keysDown.add(key);
        if ((key === 'w' || key === 'arrowup') && !e.repeat) AudioFX.accelerate();

        if (key === 'r' && !e.repeat) {
            restartCurrentLevel();
        } else if (key === 'h') {
            triggerHint();
        } else if (key === 'm') {
            toggleSound();
        } else if (key === 'f') {
            toggleFollowCam();
        } else if (key === '?' || key === '/') {
            game.returnMode = 'PLAYING';
            setMode('INSTRUCTIONS');
        } else if (key === '+' || key === '=') {
            zoomAt(1.25);
        } else if (key === '-' || key === '_') {
            zoomAt(0.8);
        } else if (key === '0') {
            resetCamera();
        }
    });

    window.addEventListener('keyup', (e) => {
        keysDown.delete(e.key.toLowerCase());
    });

    window.addEventListener('blur', () => {
        keysDown.clear();
        touchControls.querySelectorAll('.pressed').forEach((button) => button.classList.remove('pressed'));
    });

    function triggerHint() {
        if (game.mode !== 'PLAYING') return;
        const path = computeOptimalPath();
        if (path.length >= 2) {
            game.hintPath = path;
            game.hintTimer = 5.0;
            game.score = Math.max(0, game.score - 50);
            AudioFX.fuel();
            updateHUD();
            persistActiveRun();
            showToast(`Route guidance lit toward ${CITY_MAP[path[1]].name}`, 2500);
        } else {
            showToast('No open route found from here — try restarting!', 2200);
        }
    }

    // ================= BUTTON BINDINGS =================
    document.getElementById('btn-play-now').addEventListener('click', () => {
        AudioFX.ensure(true);
        const firstIncomplete = LEVELS.findIndex((l, i) => isLevelUnlocked(i) && !(saveData.stars[l.id] > 0));
        startLevel(firstIncomplete >= 0 ? firstIncomplete : 0);
    });

    btnContinue.addEventListener('click', () => {
        AudioFX.ensure(true);
        const activeRun = saveData.activeRun;
        if (activeRun) startLevel(activeRun.levelIndex, { resume: true });
    });
    document.getElementById('btn-reset-progress').addEventListener('click', resetGameProgress);

    btnCountdownToggle.addEventListener('click', () => {
        saveData.countdownEnabled = !saveData.countdownEnabled;
        persistSave();
        updateCountdownToggle();
    });

    document.querySelectorAll('[data-audio-volume]').forEach((input) => {
        input.addEventListener('input', () => {
            setAudioVolume(input.dataset.audioVolume, input.value);
        });
        input.addEventListener('change', persistSave);
    });

    document.querySelectorAll('[data-audio-toggle]').forEach((button) => {
        button.addEventListener('click', () => toggleAudioSetting(button.dataset.audioToggle));
    });

    document.getElementById('btn-open-levels').addEventListener('click', () => {
        AudioFX.ensure(true);
        game.returnMode = 'START';
        setMode('LEVEL_SELECT');
    });

    document.getElementById('btn-open-instructions').addEventListener('click', () => {
        AudioFX.ensure(true);
        game.returnMode = 'START';
        setMode('INSTRUCTIONS');
    });

    document.getElementById('btn-levels-back').addEventListener('click', () => {
        setMode(game.returnMode);
    });

    document.getElementById('btn-inst-close').addEventListener('click', () => setMode(game.returnMode));
    document.getElementById('btn-inst-gotit').addEventListener('click', () => setMode(game.returnMode));

    document.getElementById('btn-hud-levels').addEventListener('click', () => {
        game.returnMode = 'PLAYING';
        setMode('LEVEL_SELECT');
    });
    document.getElementById('btn-hint').addEventListener('click', triggerHint);
    document.getElementById('btn-restart').addEventListener('click', restartCurrentLevel);
    document.getElementById('btn-sound').addEventListener('click', toggleSound);
    document.getElementById('btn-help').addEventListener('click', () => {
        game.returnMode = 'PLAYING';
        setMode('INSTRUCTIONS');
    });
    document.getElementById('btn-pause').addEventListener('click', () => setMode('PAUSED'));

    document.getElementById('btn-zoom-in').addEventListener('click', () => zoomAt(1.3));
    document.getElementById('btn-zoom-out').addEventListener('click', () => zoomAt(0.77));
    document.getElementById('btn-zoom-fit').addEventListener('click', () => resetCamera());
    btnCamFollow.addEventListener('click', toggleFollowCam);
    portalPromptBtn.addEventListener('click', interactWithPortal);
    btnMiniMapToggle.addEventListener('click', () => {
        const expanded = miniMapPanel.classList.toggle('expanded');
        saveData.miniMapExpanded = expanded;
        btnMiniMapToggle.textContent = expanded ? 'Collapse' : 'Expand';
        btnMiniMapToggle.setAttribute('aria-expanded', String(expanded));
        persistSave();
    });
    miniMapCanvas.addEventListener('click', focusMainMapFromMiniMap);

    touchControls.querySelectorAll('[data-drive-key]').forEach((button) => {
        const key = button.dataset.driveKey;
        const release = () => {
            keysDown.delete(key);
            button.classList.remove('pressed');
        };
        button.addEventListener('pointerdown', (event) => {
            if (game.mode !== 'PLAYING') return;
            event.preventDefault();
            AudioFX.ensure(true);
            if (!keysDown.has(key) && key === 'w') AudioFX.accelerate();
            keysDown.add(key);
            button.classList.add('pressed');
            if (button.setPointerCapture) button.setPointerCapture(event.pointerId);
        });
        button.addEventListener('pointerup', release);
        button.addEventListener('pointercancel', release);
        button.addEventListener('lostpointercapture', release);
        button.addEventListener('contextmenu', (event) => event.preventDefault());
    });

    btnClueToggle.addEventListener('click', () => {
        const collapsed = cluePanel.classList.toggle('collapsed');
        btnClueToggle.textContent = collapsed ? '+' : '−';
    });

    btnGuidanceToggle.addEventListener('click', () => {
        game.guidanceEnabled = !game.guidanceEnabled;
        saveData.guidanceEnabled = game.guidanceEnabled;
        btnGuidanceToggle.classList.toggle('active', game.guidanceEnabled);
        btnGuidanceToggle.textContent = `Compass: ${game.guidanceEnabled ? 'On' : 'Off'}`;
        persistSave();
    });

    btnRevealCountry.addEventListener('click', revealActiveCountry);
    btnClueRoute.addEventListener('click', triggerHint);

    document.getElementById('btn-resume').addEventListener('click', () => setMode('PLAYING'));
    document.getElementById('btn-pause-restart').addEventListener('click', restartCurrentLevel);
    document.getElementById('btn-pause-levels').addEventListener('click', () => {
        game.returnMode = 'PAUSED';
        setMode('LEVEL_SELECT');
    });
    document.getElementById('btn-pause-inst').addEventListener('click', () => {
        game.returnMode = 'PAUSED';
        setMode('INSTRUCTIONS');
    });
    btnPauseSound.addEventListener('click', toggleSound);
    document.getElementById('btn-pause-home').addEventListener('click', () => setMode('START'));

    btnResultNext.addEventListener('click', () => {
        const won = game.missionIndex >= game.missionTargets.length;
        if (won && game.levelIndex < LEVELS.length - 1) {
            startLevel(game.levelIndex + 1);
        } else {
            startLevel(game.levelIndex);
        }
    });
    document.getElementById('btn-result-replay').addEventListener('click', () => startLevel(game.levelIndex));
    document.getElementById('btn-result-levels').addEventListener('click', () => {
        game.returnMode = 'RESULT';
        setMode('LEVEL_SELECT');
    });
    document.getElementById('btn-result-home').addEventListener('click', () => setMode('START'));

    // ================= INIT =================
    syncAudioSettings();
    btnGuidanceToggle.classList.toggle('active', game.guidanceEnabled);
    btnGuidanceToggle.textContent = `Compass: ${game.guidanceEnabled ? 'On' : 'Off'}`;
    miniMapPanel.classList.toggle('expanded', saveData.miniMapExpanded);
    btnMiniMapToggle.textContent = saveData.miniMapExpanded ? 'Collapse' : 'Expand';
    btnMiniMapToggle.setAttribute('aria-expanded', String(saveData.miniMapExpanded));
    window.addEventListener('beforeunload', persistActiveRun);
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') persistActiveRun();
    });

    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(mapStage);
    resizeCanvas();

    setMode('START');
    requestAnimationFrame(tick);
})();
