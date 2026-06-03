/**
 * Shape definitions for image clipping in customizers.
 * Each shape has an id, display name, icon (emoji), and the CSS clipPath value.
 */

export type ShapeId =
    | 'none'
    | 'circle'
    | 'square'
    | 'rectangle'
    | 'rounded'
    | 'star'
    | 'heart'
    | 'hexagon'
    | 'diamond'
    | 'triangle'
    | 'oval';

export interface ShapeOption {
    id: ShapeId;
    name: string;
    icon: string;
    /** CSS clip-path value. Empty string means no clipping. */
    clipPath: string;
    /** Optional CSS border-radius (used instead of clip-path for rounded). */
    borderRadius?: string;
    /** If true, enforce 1:1 aspect ratio when placing the image. */
    forceSquare?: boolean;
}

export const SHAPE_OPTIONS: ShapeOption[] = [
    {
        id: 'none',
        name: 'Freestyle',
        icon: '🖼️',
        clipPath: '',
    },
    {
        id: 'rectangle',
        name: 'Rectangle',
        icon: '▬',
        clipPath: '',
    },
    {
        id: 'square',
        name: 'Square',
        icon: '⬜',
        clipPath: '',
        forceSquare: true,
    },
    {
        id: 'rounded',
        name: 'Rounded',
        icon: '▢',
        clipPath: '',
        borderRadius: '16px',
    },
    {
        id: 'circle',
        name: 'Circle',
        icon: '⭕',
        clipPath: 'circle(50% at 50% 50%)',
        forceSquare: true,
    },
    {
        id: 'oval',
        name: 'Oval',
        icon: '🔵',
        clipPath: 'ellipse(50% 40% at 50% 50%)',
    },
    {
        id: 'star',
        name: 'Star',
        icon: '⭐',
        clipPath: 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)',
        forceSquare: true,
    },
    {
        id: 'heart',
        name: 'Heart',
        icon: '❤️',
        clipPath: 'polygon(50% 100%, 0% 35%, 0% 20%, 15% 0%, 35% 0%, 50% 15%, 65% 0%, 85% 0%, 100% 20%, 100% 35%)',
        forceSquare: true,
    },
    {
        id: 'hexagon',
        name: 'Hexagon',
        icon: '⬡',
        clipPath: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)',
        forceSquare: true,
    },
    {
        id: 'diamond',
        name: 'Diamond',
        icon: '💎',
        clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
        forceSquare: true,
    },
    {
        id: 'triangle',
        name: 'Triangle',
        icon: '🔺',
        clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)',
        forceSquare: true,
    },
];

/**
 * Get the CSS styles to apply for a given shape.
 * Returns an object suitable for spreading into a React style prop.
 */
export function getShapeStyles(shapeId?: string): React.CSSProperties {
    if (!shapeId || shapeId === 'none' || shapeId === 'rectangle') {
        return {};
    }

    const shape = SHAPE_OPTIONS.find(s => s.id === shapeId);
    if (!shape) return {};

    const styles: React.CSSProperties = {};

    if (shape.clipPath) {
        styles.clipPath = shape.clipPath;
        styles.WebkitClipPath = shape.clipPath;
    }

    if (shape.borderRadius) {
        styles.borderRadius = shape.borderRadius;
        styles.overflow = 'hidden';
    }

    return styles;
}

/**
 * Get default dimensions for a shape.
 * Used when placing a new image on the canvas.
 */
export function getShapeDimensions(
    shapeId: ShapeId,
    defaultWidth = 200,
    defaultHeight = 200
): { width: number; height: number } {
    const shape = SHAPE_OPTIONS.find(s => s.id === shapeId);
    if (shape?.forceSquare) {
        const size = Math.min(defaultWidth, defaultHeight);
        return { width: size, height: size };
    }
    return { width: defaultWidth, height: defaultHeight };
}
