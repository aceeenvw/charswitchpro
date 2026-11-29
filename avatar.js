import { getThumbnailUrl } from '../../../../script.js';

const DEFAULT_AVATAR = 'img/ai4.png';
const GROUP_AVATAR = 'img/five.png';
const REVISIONS_MAX = 200;

const revisions = new Map();

export function bumpAvatar(file) {
    if (!file) return;
    revisions.delete(file);
    revisions.set(file, Date.now().toString(36));
    if (revisions.size > REVISIONS_MAX) revisions.delete(revisions.keys().next().value);
}

function thumb(file) {
    if (!file || file === 'none') return DEFAULT_AVATAR;
    const url = getThumbnailUrl('avatar', file);
    const rev = revisions.get(file);
    return rev ? `${url}&v=${rev}` : url;
}

const isImageUrl = url => typeof url === 'string' && /^(data:image\/|\/?user)/.test(url);

/** Image sources for an entity: one for a character or custom group avatar, up to four for a group collage. */
export function avatarSources(entity) {
    if (!entity) return [DEFAULT_AVATAR];
    if (!entity.members) return [thumb(entity.avatar)];
    if (isImageUrl(entity.avatar_url)) return [entity.avatar_url];
    const members = [...new Set([...(entity.members ?? []), ...(entity.disabled_members ?? [])])].slice(0, 4);
    return members.length ? members.map(thumb) : [GROUP_AVATAR];
}

function image(src, lazy) {
    const img = document.createElement('img');
    img.alt = '';
    img.draggable = false;
    img.decoding = 'async';
    if (lazy) img.loading = 'lazy';
    img.addEventListener('error', () => { img.src = DEFAULT_AVATAR; }, { once: true });
    img.src = src;
    return img;
}

export function avatarNode(sources, className, lazy = true) {
    if (sources.length === 1) {
        const img = image(sources[0], lazy);
        img.className = className;
        return img;
    }
    const collage = document.createElement('span');
    collage.className = `${className} cswp--collage`;
    collage.dataset.count = String(sources.length);
    collage.append(...sources.map(src => image(src, lazy)));
    return collage;
}
