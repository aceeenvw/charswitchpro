import { t } from './i18n.js';
import { NUM_CARDS, getSettings, setSetting } from './store.js';

const ROOT_ID = 'cswp_settings';

const SECTIONS = [
    ['sectionIcon', [
        { key: 'showAvatar', type: 'toggle' },
        { key: 'avatarShape', type: 'select', options: { square: 'shapeSquare', circle: 'shapeCircle' } },
    ]],
    ['sectionMenu', [
        { key: 'showFavorites', type: 'toggle' },
        { key: 'onlyFavorites', type: 'toggle' },
        { key: 'highlightFavorites', type: 'toggle' },
        { key: 'numCards', type: 'number' },
        { key: 'menuLayout', label: 'layout', type: 'select', options: { list: 'layoutList', grid: 'layoutGrid' } },
        { key: 'menuDensity', label: 'density', type: 'select', options: { comfortable: 'densityComfortable', compact: 'densityCompact' } },
    ]],
];

function h(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
        if (key === 'class') node.className = value;
        else if (key === 'text') node.textContent = value;
        else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
        else node.setAttribute(key, value === true ? '' : value);
    }
    node.append(...children.filter(Boolean));
    return node;
}

function control(row, id, onChange) {
    const value = getSettings()[row.key];
    if (row.type === 'toggle') {
        const input = h('input', { type: 'checkbox', id, onchange: () => onChange(input.checked) });
        input.checked = value;
        return input;
    }
    if (row.type === 'number') {
        const input = h('input', {
            type: 'number', id, class: 'cswp_set_control', min: NUM_CARDS.min, max: NUM_CARDS.max, inputmode: 'numeric',
            onchange: () => {
                const next = Number.parseInt(input.value, 10);
                if (Number.isFinite(next)) onChange(next);
                input.value = getSettings()[row.key];
            },
        });
        input.value = value;
        return input;
    }
    const select = h('select', { id, class: 'cswp_set_control', onchange: () => onChange(select.value) },
        ...Object.entries(row.options).map(([option, label]) => h('option', { value: option, text: t(label) })));
    select.value = value;
    return select;
}

function buildRow(row, onChange) {
    const id = `cswp_set_${row.key}`;
    const label = row.label ?? row.key;
    const toggle = row.type === 'toggle';
    const text = h(toggle ? 'span' : 'label', { class: 'cswp_set_text', ...(toggle ? {} : { for: id }) },
        h('span', { class: 'cswp_set_label', text: t(label) }),
        h('span', { class: 'cswp_set_desc', text: t(`${label}Desc`, NUM_CARDS) }));
    const input = control(row, id, value => { setSetting(row.key, value); onChange(row.key); });
    return toggle
        ? h('label', { class: 'cswp_set_row cswp_set_toggle', for: id }, text, input)
        : h('div', { class: 'cswp_set_row' }, text, input);
}

export function mountSettings(onChange) {
    if (document.getElementById(ROOT_ID)) return;
    const host = document.getElementById('extensions_settings2') ?? document.getElementById('extensions_settings');
    if (!host) return;

    const card = h('div', { class: 'cswp_settings_card' }, h('p', { class: 'cswp_settings_intro', text: t('intro') }));
    for (const [heading, rows] of SECTIONS) {
        card.append(h('div', { class: 'cswp_settings_section' },
            h('h4', { class: 'cswp_settings_heading', text: t(heading) }),
            ...rows.map(row => buildRow(row, onChange))));
    }

    host.append(h('div', { id: ROOT_ID, class: 'cswp--settingsRoot' },
        h('div', { class: 'inline-drawer' },
            h('div', { class: 'inline-drawer-toggle inline-drawer-header' },
                h('b', { text: '⊹ CHARSWITCH PRO ⊹' }),
                h('div', { class: 'inline-drawer-icon fa-solid fa-circle-chevron-down down' })),
            h('div', { class: 'inline-drawer-content' }, card))));
}

export function unmountSettings() {
    document.getElementById(ROOT_ID)?.remove();
}
