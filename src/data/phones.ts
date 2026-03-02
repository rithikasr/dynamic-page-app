
export interface PhoneModel {
    id: string;
    name: string;
    brand: string;
    frameWidth: number;
    frameHeight: number;
    printArea: { x: number; y: number; width: number; height: number };
    camera?: {
        type: string;
        x: number;
        y: number;
        width: number;
        height: number;
        borderRadius: string;
        flash?: { x: number; y: number; size: number };
    };
    cameras?: {
        type: string;
        x: number;
        y: number;
        width: number;
        height: number;
        borderRadius: string;
        label?: string;
        flash?: { x: number; y: number; size: number };
    }[];
    available?: boolean;
}

// Helper for consistent print areas
// Helper for consistent print areas - Now full frame by default
const standardPrintArea = (fw: number, fh: number) => ({
    x: 0,
    y: 0,
    width: fw,
    height: fh
});

export const PHONE_MODELS: PhoneModel[] = [
    // --- Apple ---
    {
        id: 'iphone-15-pro-max',
        name: 'iPhone 15 Pro Max',
        brand: 'Apple',
        frameWidth: 370,
        frameHeight: 760,
        printArea: { x: 0, y: 0, width: 370, height: 760 },
        camera: { type: 'triple-square', x: 30, y: 30, width: 100, height: 100, borderRadius: '25px' },
        available: true
    },
    {
        id: 'iphone-15-pro',
        name: 'iPhone 15 Pro',
        brand: 'Apple',
        frameWidth: 350,
        frameHeight: 710,
        printArea: { x: 0, y: 0, width: 350, height: 710 },
        camera: { type: 'triple-square', x: 30, y: 30, width: 95, height: 95, borderRadius: '25px' },
        available: true
    },
    {
        id: 'iphone-15-plus',
        name: 'iPhone 15 Plus',
        brand: 'Apple',
        frameWidth: 370,
        frameHeight: 760,
        printArea: { x: 0, y: 0, width: 370, height: 760 },
        camera: { type: 'dual-diagonal', x: 30, y: 30, width: 90, height: 90, borderRadius: '22px' },
        available: true
    },
    {
        id: 'iphone-15',
        name: 'iPhone 15',
        brand: 'Apple',
        frameWidth: 350,
        frameHeight: 710,
        printArea: { x: 0, y: 0, width: 350, height: 710 },
        camera: { type: 'dual-diagonal', x: 30, y: 30, width: 90, height: 90, borderRadius: '22px' },
        available: true
    },
    {
        id: 'iphone-14-pro-max',
        name: 'iPhone 14 Pro Max',
        brand: 'Apple',
        frameWidth: 370,
        frameHeight: 760,
        printArea: { x: 0, y: 0, width: 370, height: 760 },
        camera: { type: 'triple-square', x: 30, y: 30, width: 100, height: 100, borderRadius: '25px' },
        available: true
    },
    {
        id: 'iphone-14-pro',
        name: 'iPhone 14 Pro',
        brand: 'Apple',
        frameWidth: 350,
        frameHeight: 710,
        printArea: { x: 0, y: 0, width: 350, height: 710 },
        camera: { type: 'triple-square', x: 30, y: 30, width: 95, height: 95, borderRadius: '25px' },
        available: true
    },
    {
        id: 'iphone-14-plus',
        name: 'iPhone 14 Plus',
        brand: 'Apple',
        frameWidth: 370,
        frameHeight: 760,
        printArea: { x: 0, y: 0, width: 370, height: 760 },
        camera: { type: 'dual-diagonal', x: 30, y: 30, width: 90, height: 90, borderRadius: '22px' },
        available: true
    },
    {
        id: 'iphone-14',
        name: 'iPhone 14',
        brand: 'Apple',
        frameWidth: 350,
        frameHeight: 700,
        printArea: { x: 0, y: 0, width: 350, height: 700 },
        camera: { type: 'dual-diagonal', x: 30, y: 30, width: 80, height: 80, borderRadius: '20px' },
        available: true
    },
    {
        id: 'iphone-13-pro-max',
        name: 'iPhone 13 Pro Max',
        brand: 'Apple',
        frameWidth: 370,
        frameHeight: 760,
        printArea: { x: 0, y: 0, width: 370, height: 760 },
        camera: { type: 'triple-square', x: 30, y: 30, width: 95, height: 95, borderRadius: '25px' },
        available: true
    },
    {
        id: 'iphone-13',
        name: 'iPhone 13',
        brand: 'Apple',
        frameWidth: 350,
        frameHeight: 700,
        printArea: { x: 0, y: 0, width: 350, height: 700 },
        camera: { type: 'dual-diagonal', x: 30, y: 30, width: 80, height: 80, borderRadius: '20px' },
        available: true
    },
    {
        id: 'iphone-12',
        name: 'iPhone 12/12 Pro',
        brand: 'Apple',
        frameWidth: 350,
        frameHeight: 700,
        printArea: { x: 0, y: 0, width: 350, height: 700 },
        camera: { type: 'dual-diagonal', x: 30, y: 30, width: 80, height: 80, borderRadius: '20px' },
        available: true
    },

    // --- Samsung ---
    {
        id: 'samsung-s24-ultra',
        name: 'Samsung Galaxy S24 Ultra',
        brand: 'Samsung',
        frameWidth: 375,
        frameHeight: 780,
        printArea: { x: 0, y: 0, width: 375, height: 780 },
        camera: { type: 'quad-vertical', x: 30, y: 30, width: 85, height: 140, borderRadius: '10px' },
        available: true
    },
    {
        id: 'samsung-s24-plus',
        name: 'Samsung Galaxy S24+',
        brand: 'Samsung',
        frameWidth: 360,
        frameHeight: 750,
        printArea: { x: 0, y: 0, width: 360, height: 750 },
        camera: { type: 'triple-vertical', x: 30, y: 30, width: 70, height: 120, borderRadius: '35px' },
        available: true
    },
    {
        id: 'samsung-s24',
        name: 'Samsung Galaxy S24',
        brand: 'Samsung',
        frameWidth: 350,
        frameHeight: 710,
        printArea: { x: 0, y: 0, width: 350, height: 710 },
        camera: { type: 'triple-vertical', x: 30, y: 30, width: 70, height: 120, borderRadius: '35px' },
        available: true
    },
    {
        id: 'samsung-s23-ultra',
        name: 'Samsung Galaxy S23 Ultra',
        brand: 'Samsung',
        frameWidth: 375,
        frameHeight: 780,
        printArea: { x: 0, y: 0, width: 375, height: 780 },
        camera: { type: 'quad-vertical', x: 30, y: 30, width: 80, height: 135, borderRadius: '38px' },
        available: true
    },
    {
        id: 'samsung-s23',
        name: 'Samsung Galaxy S23',
        brand: 'Samsung',
        frameWidth: 350,
        frameHeight: 720,
        printArea: { x: 0, y: 0, width: 350, height: 720 },
        camera: { type: 'triple-vertical', x: 30, y: 30, width: 70, height: 110, borderRadius: '35px' },
        available: true
    },

    // --- Google ---
    {
        id: 'pixel-8-pro',
        name: 'Google Pixel 8 Pro',
        brand: 'Google',
        frameWidth: 365,
        frameHeight: 760,
        printArea: { x: 0, y: 0, width: 365, height: 760 },
        camera: { type: 'horizontal-bar', x: 0, y: 80, width: 365, height: 60, borderRadius: '0px' },
        available: true
    },
    {
        id: 'pixel-8',
        name: 'Google Pixel 8',
        brand: 'Google',
        frameWidth: 350,
        frameHeight: 710,
        printArea: { x: 0, y: 0, width: 350, height: 710 },
        camera: { type: 'horizontal-bar', x: 0, y: 75, width: 350, height: 55, borderRadius: '0px' },
        available: true
    },
    {
        id: 'pixel-7-pro',
        name: 'Google Pixel 7 Pro',
        brand: 'Google',
        frameWidth: 365,
        frameHeight: 760,
        printArea: { x: 0, y: 0, width: 365, height: 760 },
        camera: { type: 'horizontal-bar', x: 0, y: 80, width: 365, height: 60, borderRadius: '0px' },
        available: true
    },

    // --- OnePlus ---
    {
        id: 'oneplus-12',
        name: 'OnePlus 12',
        brand: 'OnePlus',
        frameWidth: 360,
        frameHeight: 760,
        printArea: { x: 0, y: 0, width: 360, height: 760 },
        camera: { type: 'circular-module', x: 30, y: 40, width: 110, height: 110, borderRadius: '50%' },
        available: true
    },
    {
        id: 'oneplus-11',
        name: 'OnePlus 11',
        brand: 'OnePlus',
        frameWidth: 350,
        frameHeight: 710,
        printArea: { x: 0, y: 0, width: 350, height: 710 },
        camera: { type: 'circular-module', x: 30, y: 40, width: 100, height: 100, borderRadius: '50%' },
        available: true
    },
];
