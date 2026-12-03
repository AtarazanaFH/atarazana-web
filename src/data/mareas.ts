import type { Locale } from './pages';
import type { PartnerId } from './partners';

// Cada encuentro es una marea. Para crear una nueva, añade una entrada al principio
// de `mareas`: la portada, el catálogo (/mareas) y su página (/mareas/NNN) salen de aquí.
//
// `draft: true` → la marea solo se ve con `npm run dev`. Ni su tarjeta ni su página
// se publican hasta quitarlo. Mientras no haya ninguna marea publicada, tampoco se
// publica el catálogo ni aparece en el menú.

type Text = Record<Locale, string>;

export interface Talk {
  speaker: string;
  poster?: string;          // slug del cartel en public/assets/speakers/ (y su retrato en speakers/thumbs/)
  title: Text;
  line: Text;               // una línea sobre quien habla
}

export interface Marea {
  number: string;           // "001"
  date: string;             // AAAA-MM-DD
  doors?: string;           // "19:00"
  venue?: string;           // se publica cuando la marea ha pasado
  capacity: number;
  format: Text;             // "Charlas", "Demos"…
  title: Text;              // nombre de la noche
  summary: Text;            // una frase para la tarjeta
  body?: Record<Locale, string[]>; // crónica, después del encuentro
  talks: Talk[];
  partners: PartnerId[];
  luma?: string;
  partnerWanted?: boolean;  // true → "Se busca partner" en la invitación y aviso en su página. Quítalo al encontrarlo
  draft?: boolean;
}

export const mareas: Marea[] = [
  {
    number: '002',
    date: '2026-12-02', // SOLO PREVIEW: no mergear
    capacity: 45,
    format: { es: 'Charlas', en: 'Talks' },
    title: { es: 'Segunda marea', en: 'Second Marea' },
    summary: {
      es: 'Dos charlas de gente que está construyendo y, después, tiempo para hablar.',
      en: 'Two talks from people building things, then time to talk.',
    },
    talks: [
      {
        speaker: 'Alejandro Mahillo', poster: 'alejandro-mahillo',
        title: { es: 'De las fábricas de Vietnam a la IA en producción', en: 'From factories in Vietnam to AI in production' },
        line: { es: 'Automatizó fábricas con visión artificial en Tupl; hoy despliega automatizaciones con IA', en: 'Automated factories with computer vision at Tupl; now ships AI automations' },
      },
      {
        speaker: 'Roberto Medina', poster: 'roberto-medina',
        title: { es: 'Del dispositivo médico a los chips', en: 'From a medical device to chips' },
        line: { es: 'Lidera el hardware de dispositivos médicos en Tidal (EE. UU.) y coordina Nucleø, el polo de semiconductores de Málaga', en: 'Leads medical device hardware at Tidal in the US and coordinates Nucleø, Málaga’s semiconductor hub' },
      },
    ],
    partners: ['segurosia', 'nothiring'],
    luma: 'https://luma.com/dox9nwj4',
  },
  {
    number: '001',
    date: '2026-10-29',
    capacity: 30,
    format: { es: 'Charlas', en: 'Talks' },
    title: { es: 'Primera marea', en: 'First Marea' },
    summary: {
      es: 'Tres charlas de gente que está construyendo en Málaga y, después, tiempo para hablar.',
      en: 'Three talks from people building in Málaga, then time to talk.',
    },
    talks: [
      {
        speaker: 'Carlos Galán', poster: 'carlos-galan',
        title: { es: 'De Shanghái a Tahona', en: 'From Shanghai to Tahona' },
        line: { es: 'Su paso por Xiji Incubator, en Shanghái, y cómo montó Tahona', en: 'Time at Xiji Incubator in Shanghai, and building Tahona from an idea' },
      },
      {
        speaker: 'Victor González', poster: 'victor-gonzalez',
        title: { es: 'Vivir de tus propias apps', en: 'Making a living from your own apps' },
        line: { es: 'De desarrollador en Qamarero a indie hacker a tiempo completo', en: 'From developer at Qamarero to full-time indie hacker' },
      },
      {
        speaker: 'Ernesto Romance', poster: 'ernesto-romance',
        title: { es: 'Centros de datos en órbita', en: 'Data centres in orbit' },
        line: { es: 'Ingeniero aeroespacial, monta una empresa de satélites con GPUs para IA', en: 'Aerospace engineer building satellites with GPUs for AI' },
      },
    ],
    partners: ['segurosia'],
    luma: 'https://luma.com/rjl7pq7g',
  },
];

const today = new Date().toISOString().slice(0, 10);

export const isPast = (m: Marea) => m.date < today;
export const isVisible = (m: Marea) => !m.draft || import.meta.env.DEV;

// Mareas que se pueden enseñar en el catálogo, de la más reciente a la más antigua.
export const visibleMareas = mareas.filter(isVisible);
export const archiveLive = visibleMareas.length > 0;

// La próxima marea que anuncia la portada (borradores incluidos: el borrador es la tarjeta del archivo, no el anuncio).
const upcoming = [...mareas].reverse().find((m) => !isPast(m));
export const nextMarea = upcoming ?? mareas[0];

// Parón de Navidad. Con `true` y sin ninguna marea próxima, la invitación del hero sale
// "Cerrado por Navidad", con nieve, y los botones de "Pide paso" llevan al perfil de Luma.
// En cuanto se añade la siguiente marea, la portada vuelve sola a anunciarla; después se pone a `false`.
const christmasBreak = true;
export const onBreak = christmasBreak && !upcoming;
export const lumaProfile = 'https://luma.com/user/atarazana';
export const inviteUrl = onBreak ? lumaProfile : nextMarea.luma;
// Número de la marea que viene después del parón.
export const followingNumber = String(Number(mareas[0].number) + 1).padStart(3, '0');

// Vecinas en el tiempo, para navegar entre mareas desde su página.
export function neighbours(m: Marea) {
  const i = visibleMareas.findIndex((x) => x.number === m.number);
  return { newer: visibleMareas[i - 1], older: visibleMareas[i + 1] };
}

export function mareaUrl(lang: Locale, m?: Marea) {
  const base = lang === 'en' ? '/en/mareas' : '/mareas';
  return m ? `${base}/${m.number}` : base;
}

export function formatDate(lang: Locale, iso: string, style: 'short' | 'long' | 'full' = 'long') {
  const date = new Date(`${iso}T12:00:00Z`);
  if (style === 'short') {
    const [y, mo, d] = iso.split('-');
    return `${d}·${mo}·${y.slice(2)}`;
  }
  const locale = lang === 'es' ? 'es-ES' : 'en-GB';
  const options: Intl.DateTimeFormatOptions = style === 'full'
    ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }
    : { day: 'numeric', month: 'long', timeZone: 'UTC' };
  return new Intl.DateTimeFormat(locale, options).format(date);
}
