import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';
for (const w of [500, 600, 700, 800]) loadFont({ family: 'Albert Sans', url: staticFile(`fonts/AlbertSans-${w}.ttf`), weight: String(w) });
for (const [n, w] of [['Medium', 500], ['SemiBold', 600], ['Bold', 700]] as const) loadFont({ family: 'IBM Plex Sans Arabic', url: staticFile(`fonts/IBMPlexSansArabic-${n}.ttf`), weight: String(w) });
