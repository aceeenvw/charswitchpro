const STRINGS = {
    en: {
        intro: 'Right-click or long-press the character drawer icon to switch characters and groups.',
        sectionIcon: 'Drawer icon',
        showAvatar: 'Show current avatar',
        showAvatarDesc: 'Puts the active character or group avatar on the drawer icon.',
        avatarShape: 'Icon shape',
        avatarShapeDesc: 'Shape of the avatar on the drawer icon.',
        shapeSquare: 'Rounded square',
        shapeCircle: 'Circle',
        sectionMenu: 'Quick menu',
        showFavorites: 'Favorites first',
        showFavoritesDesc: 'Pins favorites to the top of the menu.',
        onlyFavorites: 'Only favorites',
        onlyFavoritesDesc: 'Hides everyone who is not a favorite.',
        highlightFavorites: 'Highlight favorites',
        highlightFavoritesDesc: 'Marks favorites with a gold accent.',
        numCards: 'Characters shown',
        numCardsDesc: 'How many entries the menu lists before you search ({min}–{max}).',
        layout: 'Layout',
        layoutDesc: 'Rows with names or a grid of tiles.',
        layoutList: 'List',
        layoutGrid: 'Grid',
        density: 'Density',
        densityDesc: 'Comfortable is bigger for touch, compact fits more on screen.',
        densityComfortable: 'Comfortable',
        densityCompact: 'Compact',
        search: 'Search characters...',
        searchLabel: 'Search characters',
        clearSearch: 'Clear search',
        tags: 'Filter by tag',
        close: 'Close',
        recent: 'Recently switched',
        all: 'All characters',
        clearRecent: 'Clear recent',
        noResults: 'No results',
        switchTo: 'Switch to {name}',
    },
    ru: {
        intro: 'Правый клик или долгое нажатие на иконку панели персонажей — быстрое переключение персонажей и групп.',
        sectionIcon: 'Иконка панели',
        showAvatar: 'Показывать текущий аватар',
        showAvatarDesc: 'Ставит аватар активного персонажа или группы на иконку панели.',
        avatarShape: 'Форма иконки',
        avatarShapeDesc: 'Форма аватара на иконке панели.',
        shapeSquare: 'Скруглённый квадрат',
        shapeCircle: 'Круг',
        sectionMenu: 'Быстрое меню',
        showFavorites: 'Сначала избранные',
        showFavoritesDesc: 'Закрепляет избранных вверху меню.',
        onlyFavorites: 'Только избранные',
        onlyFavoritesDesc: 'Скрывает всех, кто не в избранном.',
        highlightFavorites: 'Подсвечивать избранных',
        highlightFavoritesDesc: 'Отмечает избранных золотым акцентом.',
        numCards: 'Сколько персонажей показывать',
        numCardsDesc: 'Сколько записей в меню до начала поиска ({min}–{max}).',
        layout: 'Макет',
        layoutDesc: 'Строки с именами или сетка плиток.',
        layoutList: 'Список',
        layoutGrid: 'Сетка',
        density: 'Плотность',
        densityDesc: 'Комфортно — крупнее для сенсора, компактно — больше на экране.',
        densityComfortable: 'Комфортно',
        densityCompact: 'Компактно',
        search: 'Поиск персонажей...',
        searchLabel: 'Поиск персонажей',
        clearSearch: 'Очистить поиск',
        tags: 'Фильтр по тегу',
        close: 'Закрыть',
        recent: 'Недавно переключённые',
        all: 'Все персонажи',
        clearRecent: 'Очистить недавние',
        noResults: 'Нет результатов',
        switchTo: 'Переключиться на {name}',
    },
};

const language = (() => {
    try {
        const locale = SillyTavern.getContext().getCurrentLocale?.() || document.documentElement.lang || navigator.language || 'en';
        return String(locale).toLowerCase().startsWith('ru') ? 'ru' : 'en';
    } catch {
        return 'en';
    }
})();

export function t(key, vars = {}) {
    let value = STRINGS[language][key] || STRINGS.en[key] || key;
    for (const [name, replacement] of Object.entries(vars)) {
        value = value.replaceAll(`{${name}}`, String(replacement));
    }
    return value;
}
