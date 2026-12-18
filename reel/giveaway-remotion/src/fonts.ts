// Fonts are bundled in public/fonts (from Google Fonts) so a render never depends on the network.
import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';
import files from './fonts.json';

for (const f of files) loadFont({ family: f.family, url: staticFile(f.file), weight: f.weight, style: f.style });

export const SERIF = '"Bodoni Moda", serif';
export const ITALIC = '"Cormorant Garamond", serif';
export const SANS = 'Manrope, sans-serif';
export const ARABIC = '"Noto Naskh Arabic", serif';
export const LED = '"Share Tech Mono", monospace';
