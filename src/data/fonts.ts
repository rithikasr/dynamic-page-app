/**
 * Fonts data for the customizer.
 * Includes system fonts and Google Fonts organized by category.
 */

export interface FontOption {
    name: string;
    family: string;
    isGoogle: boolean;
    /** Google Fonts weight specification, e.g. '400;700' */
    weights?: string;
}

export interface FontCategory {
    name: string;
    icon: string;
    fonts: FontOption[];
}

// ─── System Fonts (always available) ────────────────────────────────────────
const SYSTEM_FONTS: FontOption[] = [
    { name: 'Arial', family: 'Arial', isGoogle: false },
    { name: 'Georgia', family: 'Georgia', isGoogle: false },
    { name: 'Times New Roman', family: 'Times New Roman', isGoogle: false },
    { name: 'Courier New', family: 'Courier New', isGoogle: false },
    { name: 'Verdana', family: 'Verdana', isGoogle: false },
    { name: 'Trebuchet MS', family: 'Trebuchet MS', isGoogle: false },
    { name: 'Comic Sans MS', family: 'Comic Sans MS', isGoogle: false },
    { name: 'Impact', family: 'Impact', isGoogle: false },
    { name: 'Brush Script MT', family: 'Brush Script MT', isGoogle: false },
    { name: 'Lucida Handwriting', family: 'Lucida Handwriting', isGoogle: false },
];

// ─── Google Fonts by category ───────────────────────────────────────────────
export const FONT_CATEGORIES: FontCategory[] = [
    {
        name: 'System Fonts',
        icon: '💻',
        fonts: SYSTEM_FONTS,
    },
    {
        name: 'Sans-Serif',
        icon: '🔤',
        fonts: [
            { name: 'Inter', family: 'Inter', isGoogle: true, weights: '400;500;600;700;800;900' },
            { name: 'Poppins', family: 'Poppins', isGoogle: true, weights: '400;500;600;700;800;900' },
            { name: 'Montserrat', family: 'Montserrat', isGoogle: true, weights: '400;500;600;700;800;900' },
            { name: 'Raleway', family: 'Raleway', isGoogle: true, weights: '400;500;600;700;800;900' },
            { name: 'Oswald', family: 'Oswald', isGoogle: true, weights: '400;500;600;700' },
            { name: 'Nunito', family: 'Nunito', isGoogle: true, weights: '400;600;700;800;900' },
            { name: 'Outfit', family: 'Outfit', isGoogle: true, weights: '400;500;600;700;800;900' },
            { name: 'Bebas Neue', family: 'Bebas Neue', isGoogle: true, weights: '400' },
            { name: 'Roboto', family: 'Roboto', isGoogle: true, weights: '400;500;700;900' },
            { name: 'Open Sans', family: 'Open Sans', isGoogle: true, weights: '400;600;700;800' },
            { name: 'Lato', family: 'Lato', isGoogle: true, weights: '400;700;900' },
            { name: 'Ubuntu', family: 'Ubuntu', isGoogle: true, weights: '400;500;700' },
            { name: 'Quicksand', family: 'Quicksand', isGoogle: true, weights: '400;500;600;700' },
            { name: 'Barlow', family: 'Barlow', isGoogle: true, weights: '400;500;600;700;800;900' },
            { name: 'Rubik', family: 'Rubik', isGoogle: true, weights: '400;500;600;700;800;900' },
            { name: 'Work Sans', family: 'Work Sans', isGoogle: true, weights: '400;500;600;700' },
            { name: 'Mulish', family: 'Mulish', isGoogle: true, weights: '400;500;600;700' },
            { name: 'Heebo', family: 'Heebo', isGoogle: true, weights: '400;500;700;900' },
            { name: 'IBM Plex Sans', family: 'IBM Plex Sans', isGoogle: true, weights: '400;500;600;700' },
            { name: 'Karla', family: 'Karla', isGoogle: true, weights: '400;500;700' },
        ],
    },
    {
        name: 'Serif',
        icon: '📖',
        fonts: [
            { name: 'Playfair Display', family: 'Playfair Display', isGoogle: true, weights: '400;500;600;700;800;900' },
            { name: 'Merriweather', family: 'Merriweather', isGoogle: true, weights: '400;700;900' },
            { name: 'Lora', family: 'Lora', isGoogle: true, weights: '400;500;600;700' },
            { name: 'Cinzel', family: 'Cinzel', isGoogle: true, weights: '400;500;600;700;800;900' },
            { name: 'EB Garamond', family: 'EB Garamond', isGoogle: true, weights: '400;500;600;700;800' },
            { name: 'Cormorant Garamond', family: 'Cormorant Garamond', isGoogle: true, weights: '400;500;600;700' },
            { name: 'Libre Baskerville', family: 'Libre Baskerville', isGoogle: true, weights: '400;700' },
            { name: 'Bitter', family: 'Bitter', isGoogle: true, weights: '400;500;600;700;800;900' },
            { name: 'Crimson Text', family: 'Crimson Text', isGoogle: true, weights: '400;600;700' },
            { name: 'Vollkorn', family: 'Vollkorn', isGoogle: true, weights: '400;500;600;700;800;900' },
        ],
    },
    {
        name: 'Display & Fun',
        icon: '🎨',
        fonts: [
            { name: 'Pacifico', family: 'Pacifico', isGoogle: true, weights: '400' },
            { name: 'Lobster', family: 'Lobster', isGoogle: true, weights: '400' },
            { name: 'Fredoka', family: 'Fredoka', isGoogle: true, weights: '400;500;600;700' },
            { name: 'Bungee', family: 'Bungee', isGoogle: true, weights: '400' },
            { name: 'Righteous', family: 'Righteous', isGoogle: true, weights: '400' },
            { name: 'Bangers', family: 'Bangers', isGoogle: true, weights: '400' },
            { name: 'Permanent Marker', family: 'Permanent Marker', isGoogle: true, weights: '400' },
            { name: 'Press Start 2P', family: 'Press Start 2P', isGoogle: true, weights: '400' },
            { name: 'Silkscreen', family: 'Silkscreen', isGoogle: true, weights: '400;700' },
            { name: 'Black Ops One', family: 'Black Ops One', isGoogle: true, weights: '400' },
            { name: 'Bungee Shade', family: 'Bungee Shade', isGoogle: true, weights: '400' },
            { name: 'Monoton', family: 'Monoton', isGoogle: true, weights: '400' },
            { name: 'Rubik Glitch', family: 'Rubik Glitch', isGoogle: true, weights: '400' },
            { name: 'Rubik Wet Paint', family: 'Rubik Wet Paint', isGoogle: true, weights: '400' },
            { name: 'Creepster', family: 'Creepster', isGoogle: true, weights: '400' },
            { name: 'Bungee Spice', family: 'Bungee Spice', isGoogle: true, weights: '400' },
            { name: 'Orbitron', family: 'Orbitron', isGoogle: true, weights: '400;500;600;700;800;900' },
            { name: 'Luckiest Guy', family: 'Luckiest Guy', isGoogle: true, weights: '400' },
            { name: 'Titan One', family: 'Titan One', isGoogle: true, weights: '400' },
            { name: 'Alumni Sans Pinstripe', family: 'Alumni Sans Pinstripe', isGoogle: true, weights: '400' },
            { name: 'Special Elite', family: 'Special Elite', isGoogle: true, weights: '400' },
            { name: 'Abril Fatface', family: 'Abril Fatface', isGoogle: true, weights: '400' },
            { name: 'Ultra', family: 'Ultra', isGoogle: true, weights: '400' },
            { name: 'Black And White Picture', family: 'Black And White Picture', isGoogle: true, weights: '400' },
        ],
    },
    {
        name: 'Handwriting',
        icon: '✍️',
        fonts: [
            { name: 'Dancing Script', family: 'Dancing Script', isGoogle: true, weights: '400;500;600;700' },
            { name: 'Great Vibes', family: 'Great Vibes', isGoogle: true, weights: '400' },
            { name: 'Satisfy', family: 'Satisfy', isGoogle: true, weights: '400' },
            { name: 'Sacramento', family: 'Sacramento', isGoogle: true, weights: '400' },
            { name: 'Caveat', family: 'Caveat', isGoogle: true, weights: '400;500;600;700' },
            { name: 'Kalam', family: 'Kalam', isGoogle: true, weights: '400;700' },
            { name: 'Indie Flower', family: 'Indie Flower', isGoogle: true, weights: '400' },
            { name: 'Shadows Into Light', family: 'Shadows Into Light', isGoogle: true, weights: '400' },
            { name: 'Patrick Hand', family: 'Patrick Hand', isGoogle: true, weights: '400' },
            { name: 'Gloria Hallelujah', family: 'Gloria Hallelujah', isGoogle: true, weights: '400' },
            { name: 'Amatic SC', family: 'Amatic SC', isGoogle: true, weights: '400;700' },
            { name: 'Rock Salt', family: 'Rock Salt', isGoogle: true, weights: '400' },
            { name: 'Architects Daughter', family: 'Architects Daughter', isGoogle: true, weights: '400' },
            { name: 'Handlee', family: 'Handlee', isGoogle: true, weights: '400' },
            { name: 'Courgette', family: 'Courgette', isGoogle: true, weights: '400' },
            { name: 'Kaushan Script', family: 'Kaushan Script', isGoogle: true, weights: '400' },
            { name: 'Yellowtail', family: 'Yellowtail', isGoogle: true, weights: '400' },
            { name: 'Damion', family: 'Damion', isGoogle: true, weights: '400' },
            { name: 'Parisienne', family: 'Parisienne', isGoogle: true, weights: '400' },
            { name: 'Cookie', family: 'Cookie', isGoogle: true, weights: '400' },
        ],
    },
    {
        name: 'Monospace',
        icon: '⌨️',
        fonts: [
            { name: 'Fira Code', family: 'Fira Code', isGoogle: true, weights: '400;500;600;700' },
            { name: 'Space Mono', family: 'Space Mono', isGoogle: true, weights: '400;700' },
            { name: 'JetBrains Mono', family: 'JetBrains Mono', isGoogle: true, weights: '400;500;600;700;800' },
            { name: 'Source Code Pro', family: 'Source Code Pro', isGoogle: true, weights: '400;500;600;700;800;900' },
            { name: 'Roboto Mono', family: 'Roboto Mono', isGoogle: true, weights: '400;500;600;700' },
            { name: 'IBM Plex Mono', family: 'IBM Plex Mono', isGoogle: true, weights: '400;500;600;700' },
        ],
    },
    {
        name: 'Japanese / Anime',
        icon: '🇯🇵',
        fonts: [
            { name: 'Hachi Maru Pop', family: 'Hachi Maru Pop', isGoogle: true, weights: '400' },
            { name: 'Zen Maru Gothic', family: 'Zen Maru Gothic', isGoogle: true, weights: '400;500;700;900' },
            { name: 'Yusei Magic', family: 'Yusei Magic', isGoogle: true, weights: '400' },
            { name: 'Rampart One', family: 'Rampart One', isGoogle: true, weights: '400' },
            { name: 'DotGothic16', family: 'DotGothic16', isGoogle: true, weights: '400' },
            { name: 'Kaisei Decol', family: 'Kaisei Decol', isGoogle: true, weights: '400;700' },
            { name: 'RocknRoll One', family: 'RocknRoll One', isGoogle: true, weights: '400' },
            { name: 'Reggae One', family: 'Reggae One', isGoogle: true, weights: '400' },
            { name: 'Train One', family: 'Train One', isGoogle: true, weights: '400' },
            { name: 'Dela Gothic One', family: 'Dela Gothic One', isGoogle: true, weights: '400' },
        ],
    },
];

/** All fonts flattened into a single array (useful for lookups). */
export const ALL_FONTS: FontOption[] = FONT_CATEGORIES.flatMap(cat => cat.fonts);

/**
 * Load a Google Font by injecting a <link> tag into the document <head>.
 * Returns a promise that resolves when the font is ready.
 */
const loadedFonts = new Set<string>();

export function loadGoogleFont(font: FontOption): Promise<void> {
    if (!font.isGoogle || loadedFonts.has(font.family)) {
        return Promise.resolve();
    }

    loadedFonts.add(font.family);

    return new Promise<void>((resolve) => {
        const familyParam = font.family.replace(/ /g, '+');
        const weightParam = font.weights ? `:wght@${font.weights.replace(/;/g, ';')}` : '';
        const url = `https://fonts.googleapis.com/css2?family=${familyParam}${weightParam}&display=swap`;

        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = url;
        link.onload = () => resolve();
        link.onerror = () => resolve(); // resolve anyway so UI doesn't hang
        document.head.appendChild(link);
    });
}

/**
 * Load a custom font from a File object (e.g. from <input type="file">).
 */
export async function loadCustomFontFile(fontName: string, file: File): Promise<boolean> {
    try {
        const arrayBuffer = await file.arrayBuffer();
        const fontFace = new FontFace(fontName, arrayBuffer);
        const loaded = await fontFace.load();
        document.fonts.add(loaded);
        return true;
    } catch (err) {
        console.error(`Failed to load custom font file "${fontName}":`, err);
        return false;
    }
}
