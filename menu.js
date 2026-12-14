import {
    characters,
    selectCharacterById,
    setActiveCharacter,
    setActiveGroup,
} from '../../../../script.js';
import { groups, openGroupById } from '../../../group-chats.js';
import { tag_map, tags as allTags } from '../../../tags.js';
import { avatarNode, avatarSources } from './avatar.js';
import { t } from './i18n.js';
import { clearRecents, getSettings, rememberRecent } from './store.js';

const TAGS_MAX = 40;
const MENU_GRACE_MS = 800;

const entityKey = entity => entity?.avatar ?? entity?.id;
const isFav = entity => entity.fav === true || entity.fav === 'true';

let menu = null;
const entities = new WeakMap();
let activeTag = null;

function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function iconButton(className, label, icon, onClick) {
    const button = el('button', className);
    button.type = 'button';
    button.title = label;
    button.setAttribute('aria-label', label);
    button.innerHTML = `<i class="fa-solid ${icon}" aria-hidden="true"></i>`;
    button.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        onClick();
    });
    return button;
}

function fuzzy(needle, haystack) {
    const h = haystack.toLowerCase();
    const at = h.indexOf(needle);
    if (at >= 0) return { score: 1000 - at, indices: Array.from(needle, (_, k) => at + k) };
    let ni = 0, score = 0, last = -2;
    const indices = [];
    for (let i = 0; i < h.length && ni < needle.length; i++) {
        if (h[i] !== needle[ni]) continue;
        indices.push(i);
        score += i - last === 1 ? 5 : 1;
        last = i;
        ni++;
    }
    if (ni !== needle.length) return null;
    return { score: score - (h.length - last) * 0.1, indices };
}

function highlighted(text, indices) {
    const out = document.createDocumentFragment();
    const hits = new Set(indices);
    let run = '';
    let runHit = false;
    const flush = () => {
        if (!run) return;
        out.append(runHit ? el('span', 'cswp--match', run) : run);
        run = '';
    };
    for (let i = 0; i < text.length; i++) {
        const hit = hits.has(i);
        if (hit !== runHit) { flush(); runHit = hit; }
        run += text[i];
    }
    flush();
    return out;
}

function menuEntries(currentKey, { onlyFavorites, showFavorites, recentSwitches }) {
    const all = [...characters, ...groups];
    const pool = all.filter(e => entityKey(e) !== currentKey && (!onlyFavorites || isFav(e)));
    pool.sort((a, b) => {
        if (showFavorites && isFav(a) !== isFav(b)) return isFav(a) ? -1 : 1;
        return (b.date_last_chat ?? 0) - (a.date_last_chat ?? 0);
    });
    const recents = recentSwitches
        .filter(key => key !== currentKey)
        .map(key => all.find(e => entityKey(e) === key))
        .filter(Boolean);
    return { pool, recents };
}

async function switchTo(entity) {
    if (entity.members) {
        setActiveCharacter(null);
        setActiveGroup(entity.id);
        await openGroupById(entity.id);
    } else {
        const index = characters.indexOf(entity);
        if (index < 0) return;
        setActiveCharacter(index);
        setActiveGroup(null);
        await selectCharacterById(index);
    }
    rememberRecent(entityKey(entity));
}

function buildItem(entity, indices) {
    const name = entity.name ?? '';
    const item = el('li', 'cswp--ctxItem');
    item.setAttribute('role', 'button');
    item.title = t('switchTo', { name });
    if (getSettings().highlightFavorites && isFav(entity)) item.classList.add('cswp--fav');
    const label = el('span', 'cswp--ctxName');
    label.append(indices ? highlighted(name, indices) : name);
    item.append(avatarNode(avatarSources(entity), 'cswp--ctxAvatar'), label);
    entities.set(item, entity);
    return item;
}

function sectionHeader(label, onClear) {
    const header = el('li', 'cswp--ctxSectionHeader');
    header.append(el('span', 'cswp--ctxSectionLabel', label));
    if (onClear) {
        header.classList.add('cswp--ctxSectionHeaderAction');
        header.append(iconButton('cswp--ctxSectionClear', t('clearRecent'), 'fa-xmark', onClear));
    } else {
        header.setAttribute('aria-hidden', 'true');
    }
    return header;
}

function renderList(list, entries, query) {
    const { numCards } = getSettings();
    const needle = query.trim().toLowerCase();
    const pool = activeTag ? entries.pool.filter(e => (tag_map[entityKey(e)] ?? []).includes(activeTag)) : entries.pool;

    const rows = [];
    if (!needle && !activeTag && entries.recents.length) {
        rows.push(sectionHeader(t('recent'), () => {
            clearRecents();
            entries.recents.length = 0;
            renderList(list, entries, query);
        }));
        rows.push(...entries.recents.map(e => buildItem(e)));
        if (pool.length) rows.push(sectionHeader(t('all')));
    }
    if (needle) {
        const matches = [];
        for (const entity of pool) {
            const match = fuzzy(needle, entity.name ?? '');
            if (match) matches.push({ entity, match });
        }
        matches.sort((a, b) => b.match.score - a.match.score);
        for (const { entity, match } of matches.slice(0, numCards * 2)) rows.push(buildItem(entity, match.indices));
    } else {
        for (const entity of pool.slice(0, numCards)) rows.push(buildItem(entity));
    }

    if (!rows.length) rows.push(el('li', 'cswp--ctxEmpty', t('noResults')));
    list.replaceChildren(...rows);
    list.scrollTop = 0;
}

function buildTags(onChange) {
    const used = new Set();
    for (const ids of Object.values(tag_map ?? {})) {
        if (Array.isArray(ids)) for (const id of ids) used.add(id);
    }
    const usable = (allTags ?? []).filter(tag => used.has(tag.id)).slice(0, TAGS_MAX);
    if (!usable.length) return null;

    const track = el('div', 'cswp--ctxTags');
    track.setAttribute('role', 'group');
    track.setAttribute('aria-label', t('tags'));
    for (const tag of usable) {
        const chip = el('button', 'cswp--ctxTag');
        chip.type = 'button';
        chip.title = tag.name;
        chip.setAttribute('aria-pressed', 'false');
        if (tag.color) {
            const dot = el('span', 'cswp--ctxTagDot');
            dot.style.background = tag.color;
            chip.append(dot);
        }
        chip.append(el('span', 'cswp--ctxTagLabel', tag.name));
        chip.addEventListener('click', () => {
            activeTag = activeTag === tag.id ? null : tag.id;
            for (const other of track.children) {
                const on = other === chip && activeTag !== null;
                other.classList.toggle('cswp--tagActive', on);
                other.setAttribute('aria-pressed', String(on));
            }
            onChange();
        });
        track.append(chip);
    }
    return track;
}

function buildSearch(onInput) {
    const wrap = el('div', 'cswp--search');
    const input = el('input');
    input.type = 'text';
    input.enterKeyHint = 'go';
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.placeholder = t('search');
    input.setAttribute('aria-label', t('searchLabel'));
    const clear = iconButton('cswp--clearBtn', t('clearSearch'), 'fa-xmark', () => {
        input.value = '';
        clear.hidden = true;
        input.focus();
        onInput('');
    });
    clear.hidden = true;
    clear.addEventListener('mousedown', event => event.preventDefault());
    input.addEventListener('input', () => {
        clear.hidden = !input.value;
        onInput(input.value);
    });
    wrap.append(input, clear);
    return { wrap, input };
}

function moveFocus(list, step) {
    const items = [...list.querySelectorAll('.cswp--ctxItem')];
    if (!items.length) return;
    const current = list.querySelector('.cswp--focused');
    const index = Math.min(items.length - 1, Math.max(0, items.indexOf(current) + step));
    current?.classList.remove('cswp--focused');
    items[index].classList.add('cswp--focused');
    items[index].scrollIntoView({ block: 'nearest' });
}

function onKeydown(event, list) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        moveFocus(list, event.key === 'ArrowDown' ? 1 : -1);
    } else if (event.key === 'Enter') {
        event.preventDefault();
        (list.querySelector('.cswp--focused') ?? list.querySelector('.cswp--ctxItem'))?.click();
    } else if (event.key === 'Escape') {
        event.preventDefault();
        closeQuickMenu();
    }
}

function placeMenu(box, trigger, sideNav) {
    const rect = trigger.getBoundingClientRect();
    box.style.setProperty('--cswp--y', `${rect.bottom}px`);
    if (sideNav) {
        box.style.left = 'var(--nav-bar-width)';
        box.style.setProperty('--cswp--menuLeft', '0px');
        return;
    }
    const width = getSettings().menuLayout === 'grid' ? 440 : 360;
    const margin = 12;
    const left = Math.min(rect.left, Math.max(margin, window.innerWidth - width - margin));
    box.style.left = `${left}px`;
    box.style.setProperty('--cswp--menuLeft', `${left}px`);
}

export function openQuickMenu(trigger, current, sideNav) {
    if (menu) return;
    const settings = getSettings();
    const entries = menuEntries(entityKey(current), settings);

    const openedAt = performance.now();
    const blocker = el('div', 'cswp--ctxBlocker');
    blocker.addEventListener('click', closeQuickMenu);
    // A touch long-press fires its own contextmenu right after opening; ignore it.
    blocker.addEventListener('contextmenu', event => {
        if (event.target.closest('.cswp--search')) return;
        event.preventDefault();
        if (event.target === blocker && performance.now() - openedAt > MENU_GRACE_MS) closeQuickMenu();
    });

    const box = el('div', 'cswp--ctxMenu');
    box.dataset.cswpNav = sideNav ? 'side' : 'top';
    placeMenu(box, trigger, sideNav);
    box.addEventListener('click', event => event.stopPropagation());

    const list = el('ul', 'cswp--ctxList');
    list.dataset.cswpLayout = settings.menuLayout;
    list.dataset.cswpDensity = settings.menuDensity;
    list.addEventListener('click', event => {
        const item = event.target.closest?.('.cswp--ctxItem');
        const entity = item && entities.get(item);
        if (!entity) return;
        closeQuickMenu();
        switchTo(entity);
    });

    const render = value => renderList(list, entries, value);
    const { wrap, input } = buildSearch(render);
    const tagBar = buildTags(() => render(input.value));
    const bar = el('div', 'cswp--ctxBar');
    bar.append(wrap, ...(tagBar ? [tagBar] : []), iconButton('cswp--closeBtn', t('close'), 'fa-xmark', closeQuickMenu));
    input.addEventListener('keydown', event => onKeydown(event, list));

    box.append(bar, list);
    blocker.append(box);
    render('');
    document.body.append(blocker);
    menu = blocker;
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) input.focus({ preventScroll: true });
}

export function closeQuickMenu() {
    menu?.remove();
    menu = null;
    activeTag = null;
}
