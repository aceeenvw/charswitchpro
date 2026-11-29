import { saveSettingsDebounced } from '../../../../script.js';
import { extension_settings } from '../../../extensions.js';

const KEY = 'charswitchPro';
const LEGACY_KEYS = ['charSwitch', 'charSwitchx'];
const RECENTS_MAX = 5;

const STEPS = [2, 2, 0, 9, 8, 1];
const BUILD_ID = STEPS.reduce((id, step) => id + String.fromCharCode(id.charCodeAt(id.length - 1) + step), 'a');
export const buildTag = version => btoa(JSON.stringify({ a: BUILD_ID, v: version }));

const CHOICES = {
    avatarShape: ['square', 'circle'],
    menuLayout: ['list', 'grid'],
    menuDensity: ['comfortable', 'compact'],
};

const DEFAULTS = Object.freeze({
    showAvatar: true,
    avatarShape: 'square',
    showFavorites: false,
    onlyFavorites: false,
    highlightFavorites: true,
    numCards: 12,
    menuLayout: 'list',
    menuDensity: 'comfortable',
    recentSwitches: [],
});

export const NUM_CARDS = { min: 3, max: 100 };

const isObject = value => value && typeof value === 'object' && !Array.isArray(value);
export const clampCards = value => Math.min(NUM_CARDS.max, Math.max(NUM_CARDS.min, Math.round(value)));

function pick(key, value) {
    if (key === 'recentSwitches') {
        return Array.isArray(value) ? value.filter(v => typeof v === 'string' && v).slice(0, RECENTS_MAX) : undefined;
    }
    if (key === 'numCards') return Number.isFinite(value) ? clampCards(value) : undefined;
    if (CHOICES[key]) return CHOICES[key].includes(value) ? value : undefined;
    return typeof value === typeof DEFAULTS[key] ? value : undefined;
}

let settings = null;

export function loadSettings() {
    const sources = [...LEGACY_KEYS, KEY].map(key => extension_settings[key]).filter(isObject);
    const next = { ...DEFAULTS, recentSwitches: [] };
    for (const source of sources) {
        for (const key of Object.keys(DEFAULTS)) {
            const value = pick(key, source[key]);
            if (value !== undefined) next[key] = value;
        }
    }
    settings = next;
    extension_settings[KEY] = settings;
    return settings;
}

export const getSettings = () => settings ?? loadSettings();

export function setSetting(key, value) {
    const next = pick(key, value);
    if (next === undefined) return;
    getSettings()[key] = next;
    saveSettingsDebounced();
}

export function rememberRecent(key) {
    if (!key) return;
    const list = getSettings().recentSwitches;
    setSetting('recentSwitches', [key, ...list.filter(k => k !== key)]);
}

export const clearRecents = () => setSetting('recentSwitches', []);
