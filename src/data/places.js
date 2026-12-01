/**
 * Featured countries and languages. Anything in the catalogue that isn't listed here
 * still gets a page — it appears under "More countries / languages" with generic styling.
 */
export const FEATURED_COUNTRIES = [
  { name: 'South Korea', native: '한국', tone: 'blush', tagline: 'Dramas, literature and a cinema of sharp edges.' },
  { name: 'Japan', native: '日本', tone: 'lavender', tagline: 'Quiet novels, Studio Ghibli and midnight diners.' },
  { name: 'China', native: '中国', tone: 'butter', tagline: 'Wuxia epics, palace intrigue and sweeping sci-fi.' },
  { name: 'Thailand', native: 'ไทย', tone: 'peach', tagline: 'Sleek thrillers, tender romances, dreamlike cinema.' },
  { name: 'India', native: 'भारत · ভারত', tone: 'sage', tagline: 'Hindi, Bengali and English — a hundred stories deep.' },
  { name: 'United States', native: 'USA', tone: 'lavender', tagline: 'Prestige TV, landmark films and the great novel.' },
  { name: 'United Kingdom', native: 'UK', tone: 'blush', tagline: 'Period pieces, sharp comedy and nature on a grand scale.' },
  { name: 'France', native: 'France', tone: 'butter', tagline: 'New Wave heirs, philosophy and a good café scene.' },
  { name: 'Spain', native: 'España', tone: 'peach', tagline: 'Almodóvar colour, heists and magical-realist echoes.' },
  { name: 'Turkey', native: 'Türkiye', tone: 'sage', tagline: 'Sweeping historicals, Pamuk and slow, searching cinema.' },
]

export const FEATURED_LANGUAGES = [
  { name: 'Korean', native: '한국어', tone: 'blush' },
  { name: 'Japanese', native: '日本語', tone: 'lavender' },
  { name: 'Mandarin', native: '普通话', tone: 'butter' },
  { name: 'Hindi', native: 'हिन्दी', tone: 'sage' },
  { name: 'Bengali', native: 'বাংলা', tone: 'peach' },
  { name: 'English', native: 'English', tone: 'lavender' },
  { name: 'Thai', native: 'ภาษาไทย', tone: 'blush' },
  { name: 'Spanish', native: 'Español', tone: 'peach' },
  { name: 'French', native: 'Français', tone: 'butter' },
  { name: 'Turkish', native: 'Türkçe', tone: 'sage' },
]

/** A script character shown faintly on generated covers, so the original language is visible at a glance. */
export const LANGUAGE_GLYPHS = {
  Korean: '한',
  Japanese: '日',
  Mandarin: '中',
  Hindi: 'हि',
  Bengali: 'বা',
  Thai: 'ท',
  English: 'Aa',
  Spanish: 'Ñ',
  French: 'É',
  Turkish: 'Ş',
  Portuguese: 'Ç',
  Italian: 'À',
  Arabic: 'ع',
  German: 'ß',
}
