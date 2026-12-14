import { characters, event_types, eventSource, this_chid } from '../../../../script.js';
import { groups, selected_group } from '../../../group-chats.js';
import { avatarNode, avatarSources, bumpAvatar } from './avatar.js';
import { mountSettings, unmountSettings } from './settings.js';
import { buildTag, getSettings, loadSettings, rememberRecent } from './store.js';

const VERSION = '3.0.3';
const TRIGGER_SELECTOR = '#rightNavHolder > .drawer-toggle';
const LONG_PRESS_MS = 300;
const MOVE_TOLERANCE = 10;

let trigger = null;
let badge = null;
let sideNav = null;
let lifecycle = null;
let menuModule;

const currentKey = () => selected_group ?? characters[this_chid]?.avatar;

/** Side-nav themes set --nav-bar-width; the menu then opens upward beside the bar. */
function checkNav() {
    const width = getComputedStyle(document.body).getPropertyValue('--nav-bar-width').trim();
    const next = width !== '' && width !== '0px';
    if (next === sideNav) return;
    sideNav = next;
    trigger?.classList.toggle('cswp--sideNav', sideNav);
    trigger?.style.setProperty('--cswp--iconSize', sideNav ? 'calc(var(--nav-bar-width) - 16px)' : 'var(--topBarBlockSize)');
}

function refreshIcon() {
    if (!trigger) return;
    const { showAvatar, avatarShape } = getSettings();
    const entity = showAvatar && (selected_group ? groups.find(g => g.id === selected_group) : characters[this_chid]);
    trigger.classList.toggle('cswp--char', !!entity);
    trigger.classList.toggle('cswp--circle', avatarShape === 'circle');
    if (!entity) {
        badge?.remove();
        badge = null;
        return;
    }
    const sources = avatarSources(entity);
    const key = sources.join('\n');
    if (!badge) {
        badge = document.createElement('span');
        badge.className = 'cswp--icon';
        badge.setAttribute('aria-hidden', 'true');
    }
    if (badge.dataset.key !== key) {
        badge.dataset.key = key;
        badge.replaceChildren(avatarNode(sources, 'cswp--iconImg', false));
    }
    if (!badge.isConnected) trigger.append(badge);
}

async function openMenu(signal) {
    try {
        menuModule ??= await import('./menu.js');
    } catch (error) {
        console.error('[CharSwitch Pro] Could not load the quick menu.', error);
        return;
    }
    if (signal.aborted || document.hidden || !trigger?.isConnected) return;
    checkNav();
    menuModule.openQuickMenu(trigger, currentKey(), sideNav);
}

function bindTrigger(el, signal) {
    let timer = 0, startX = 0, startY = 0, fired = false;
    const cancel = () => { clearTimeout(timer); timer = 0; };
    el.addEventListener('selectstart', event => event.preventDefault(), { signal });
    el.addEventListener('contextmenu', event => {
        event.preventDefault();
        if (timer) {
            cancel();
            fired = true;
        }
        openMenu(signal);
    }, { signal });
    el.addEventListener('touchstart', event => {
        cancel();
        fired = false;
        if (event.touches.length !== 1) return;
        ({ clientX: startX, clientY: startY } = event.touches[0]);
        timer = setTimeout(() => {
            timer = 0;
            fired = true;
            openMenu(signal);
            try { navigator.vibrate?.(12); } catch { /* Haptics may be blocked. */ }
        }, LONG_PRESS_MS);
    }, { passive: true, signal });
    el.addEventListener('touchmove', event => {
        if (!timer) return;
        if (event.touches.length !== 1) return cancel();
        const { clientX, clientY } = event.touches[0];
        if (Math.abs(clientX - startX) > MOVE_TOLERANCE || Math.abs(clientY - startY) > MOVE_TOLERANCE) cancel();
    }, { passive: true, signal });
    el.addEventListener('touchend', event => {
        cancel();
        if (!fired) return;
        fired = false;
        if (event.cancelable) event.preventDefault();
        event.stopPropagation();
    }, { passive: false, signal });
    el.addEventListener('touchcancel', cancel, { signal });
    signal.addEventListener('abort', cancel);
}

function onChatChanged() {
    rememberRecent(currentKey());
    refreshIcon();
}

function onCharacterEdited(event) {
    bumpAvatar(event?.detail?.character?.avatar);
    refreshIcon();
}

function onSettingChanged(key) {
    if (key === 'showAvatar' || key === 'avatarShape') refreshIcon();
}

const EVENTS = [
    [event_types.CHAT_CHANGED, onChatChanged],
    [event_types.GROUP_UPDATED, refreshIcon],
    [event_types.CHARACTER_EDITED, onCharacterEdited],
    [event_types.SETTINGS_UPDATED, checkNav],
    [event_types.APP_READY, checkNav],
];

function init() {
    if (lifecycle) return;
    trigger = document.querySelector(TRIGGER_SELECTOR);
    if (!trigger) return;
    lifecycle = new AbortController();
    loadSettings();

    trigger.dataset.cswpBuild = buildTag(VERSION);
    bindTrigger(trigger, lifecycle.signal);
    for (const [name, handler] of EVENTS) eventSource.on(name, handler);

    checkNav();
    onChatChanged();
    mountSettings(onSettingChanged);
}

function cleanup() {
    if (!lifecycle) return;
    lifecycle.abort();
    lifecycle = null;
    for (const [name, handler] of EVENTS) eventSource.removeListener(name, handler);
    menuModule?.closeQuickMenu();
    unmountSettings();
    badge?.remove();
    badge = null;
    if (trigger) {
        trigger.classList.remove('cswp--char', 'cswp--circle', 'cswp--sideNav');
        trigger.style.removeProperty('--cswp--iconSize');
        delete trigger.dataset.cswpBuild;
    }
    trigger = null;
    sideNav = null;
}

jQuery(() => {
    init();
    if (!lifecycle) eventSource.once(event_types.APP_READY, init);
});
window.addEventListener('pagehide', cleanup);
window.addEventListener('pageshow', event => {
    if (event.persisted) init();
});
