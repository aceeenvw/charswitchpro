import { characters, event_types, eventSource, this_chid } from '../../../../script.js';
import { groups, selected_group } from '../../../group-chats.js';
import { avatarNode, avatarSources, bumpAvatar } from './avatar.js';
import { closeQuickMenu, entityKey, isMenuOpen, openQuickMenu } from './menu.js';
import { mountSettings, unmountSettings } from './settings.js';
import { buildTag, getSettings, loadSettings } from './store.js';

const VERSION = '3.0.0';
const TRIGGER_SELECTOR = '#rightNavHolder > .drawer-toggle';
const LONG_PRESS_MS = 450;
const MOVE_TOLERANCE = 10;

let trigger = null;
let badge = null;
let sideNav = null;
let lifecycle = null;

const currentEntity = () => characters[this_chid] ?? groups.find(g => g.id === selected_group) ?? null;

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
    const entity = showAvatar ? currentEntity() : null;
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

function openMenu(event) {
    event?.preventDefault();
    if (isMenuOpen()) return;
    checkNav();
    openQuickMenu(trigger, entityKey(currentEntity()), sideNav);
}

function attachLongPress(el, signal) {
    let timer = 0, startX = 0, startY = 0, fired = false;
    const cancel = () => { clearTimeout(timer); timer = 0; };
    el.addEventListener('touchstart', event => {
        cancel();
        fired = false;
        if (event.touches.length !== 1) return;
        ({ clientX: startX, clientY: startY } = event.touches[0]);
        timer = setTimeout(() => {
            timer = 0;
            fired = true;
            navigator.vibrate?.(12);
            openMenu();
        }, LONG_PRESS_MS);
    }, { passive: true, signal });
    el.addEventListener('touchmove', event => {
        const touch = event.touches[0];
        if (timer && (Math.abs(touch.clientX - startX) > MOVE_TOLERANCE || Math.abs(touch.clientY - startY) > MOVE_TOLERANCE)) cancel();
    }, { passive: true, signal });
    el.addEventListener('touchend', event => {
        cancel();
        if (fired) event.preventDefault();
    }, { signal });
    el.addEventListener('touchcancel', cancel, { signal });
    signal.addEventListener('abort', cancel);
}

function onCharacterEdited(event) {
    bumpAvatar(event?.detail?.character?.avatar);
    refreshIcon();
}

function onSettingChanged(key) {
    if (key === 'showAvatar' || key === 'avatarShape') refreshIcon();
}

const EVENTS = [
    [event_types.CHAT_CHANGED, refreshIcon],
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
    trigger.addEventListener('contextmenu', openMenu, { signal: lifecycle.signal });
    attachLongPress(trigger, lifecycle.signal);
    for (const [name, handler] of EVENTS) eventSource.on(name, handler);

    checkNav();
    refreshIcon();
    mountSettings(onSettingChanged);
}

function cleanup() {
    if (!lifecycle) return;
    lifecycle.abort();
    lifecycle = null;
    for (const [name, handler] of EVENTS) eventSource.removeListener(name, handler);
    closeQuickMenu();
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
window.addEventListener('pagehide', cleanup, { once: true });
