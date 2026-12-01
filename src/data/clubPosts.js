import { buildCommunityReviews } from './communityReviews'

/**
 * SAMPLE CLUB CONTENT (fictional): posts, comments, activities and challenges.
 * Posts are written in each club's own language, with hand-written SAMPLE translations
 * (no translation service is connected — see services/translation.js).
 * Everything is relative to "now" so the page always feels current.
 */
const H = 3_600_000
const D = 24 * H

// type: discussion | recommendation | poll | journal
const POSTS = [
  {
    id: 'sp1', club: 'c1', by: 'm14', type: 'discussion', lang: 'English', hrs: 2, likes: 41,
    title: 'Does Keiko’s calm read differently in translation?',
    body: 'I finished Convenience Store Woman in English and then borrowed the Japanese edition from a friend. The flat, steady tone I loved feels almost funny in the original. Has anyone else compared a translation with the source and felt the narrator change?',
    comments: [
      { id: 'sc1a', by: 'm13', lang: 'Japanese', hrs: 1.5, body: '原文だと、淡々とした語り口がかえって可笑しく聞こえます。翻訳で失われないのは不思議ですね。', tr: { English: 'In the original, the matter-of-fact way of telling it actually sounds funny. It is remarkable that translation doesn’t lose that.' } },
      { id: 'sc1b', by: 'm12', lang: 'English', hrs: 1, body: 'Yes! The English felt colder to me, the Hindi translation I tried felt warmer.' },
    ],
  },
  {
    id: 'sp2', club: 'c2', by: 'm9', type: 'discussion', lang: 'Korean', hrs: 5, likes: 96,
    title: '출퇴근길에 울었던 드라마 있나요?',
    body: '어제 지하철에서 마지막 화를 보다가 눈물이 나서 혼났어요. 여러분은 공공장소에서 울었던 드라마가 있나요? 추천도 환영해요.',
    translations: { English: { title: 'Any drama that made you cry on your commute?', body: 'Yesterday I watched the final episode on the subway and got so teary I was embarrassed. Have you had a drama that made you cry in public? Recommendations welcome too.' } },
    comments: [
      { id: 'sc2a', by: 'm1', lang: 'Korean', hrs: 4, body: '저는 응답하라 1988 가족 식사 장면에서 버스 안에서 울었어요.', tr: { English: 'I cried on the bus during the family dinner scene in Reply 1988.' } },
      { id: 'sc2b', by: 'm14', lang: 'English', hrs: 3, body: 'Crash Landing on You, the ending. No regrets.' },
    ],
  },
  {
    id: 'sp3', club: 'l-ko', by: 'm1', type: 'discussion', lang: 'Korean', hrs: 8, likes: 58,
    title: '한국어 공부, 짧은 소설부터 시작해 보세요',
    body: '문장이 짧고 이야기가 빠르게 흘러가는 소설이 초급·중급 학습자에게 좋아요. 저는 처음에 단편 하나를 세 번 읽고, 모르는 단어는 한 번에 열 개만 정리했어요. 여러분의 방법도 알려 주세요!',
    translations: { English: { title: 'Learning Korean: start with short stories', body: 'Novels with short sentences and a quick plot are good for beginner and intermediate learners. I started by reading a single short story three times and only collected ten unknown words at a time. Please share your own methods!' } },
    comments: [{ id: 'sc3a', by: 'm14', lang: 'English', hrs: 6, body: 'Ten words at a time is the key for me too. Otherwise I give up by page two.' }],
  },
  {
    id: 'sp4', club: 'l-ja', by: 'm2', type: 'discussion', lang: 'Japanese', hrs: 11, likes: 37,
    title: '最初の一冊、何を読みましたか？',
    body: '日本語で初めて最後まで読み切った本は『キッチン』でした。短くて、会話も多くて、続きが気になる。学習中の方も、翻訳で読んでいる方も、最初の一冊を教えてください。',
    translations: { English: { title: 'What was your first book?', body: 'The first book I ever finished in Japanese was Kitchen. It is short, has plenty of dialogue and makes you want to keep going. Whether you are learning or reading in translation, tell us your first book.' } },
    comments: [],
  },
  {
    id: 'sp5', club: 'l-zh', by: 'm3', type: 'poll', lang: 'Mandarin', hrs: 14, likes: 29,
    title: '这个月的共读书，你想读哪一本？',
    body: '大家投票吧，得票最多的一本会在月底开讨论。',
    translations: { English: { title: 'Which book should we read together this month?', body: 'Let’s vote — the book with the most votes gets a discussion at the end of the month.' } },
    poll: [['《活着》 To Live', 31], ['《围城》 Fortress Besieged', 18], ['《红楼梦》 Dream of the Red Chamber', 12]],
    comments: [],
  },
  {
    id: 'sp6', club: 'l-hi', by: 'm4', type: 'discussion', lang: 'Hindi', hrs: 20, likes: 34,
    title: 'गोदान पढ़ते हुए आपको क्या महसूस हुआ?',
    body: 'मैं अभी गोदान के बीच में हूँ और होरी की हालत देखकर मन भारी हो जाता है। प्रेमचंद इतनी सरल भाषा में इतना गहरा दर्द कैसे लिख लेते थे? आपकी क्या राय है?',
    translations: { English: { title: 'How did Godaan make you feel?', body: 'I am in the middle of Godaan and Hori’s condition weighs on my heart. How did Premchand write such deep pain in such simple language? What do you think?' } },
    comments: [{ id: 'sc6a', by: 'm12', lang: 'English', hrs: 18, body: 'Simple language is exactly why it hurts so much. Nothing to hide behind.' }],
  },
  {
    id: 'sp7', club: 'l-bn', by: 'm8', type: 'discussion', lang: 'Bengali', hrs: 26, likes: 22,
    title: 'গীতাঞ্জলির সেরা ইংরেজি অনুবাদ কোনটি?',
    body: 'বাংলা মূলের সুরটা ইংরেজিতে ধরা কঠিন। যাঁরা দুটোই পড়েছেন, তাঁদের কাছে জানতে চাই — কোন অনুবাদটা মূলের সবচেয়ে কাছাকাছি মনে হয়েছে?',
    translations: { English: { title: 'What is the best English translation of Gitanjali?', body: 'The music of the Bengali original is hard to capture in English. For those who have read both, which translation felt closest to the original to you?' } },
    comments: [{ id: 'sc7a', by: 'm10', lang: 'Bengali', hrs: 24, body: 'আমার মনে হয় একটাও পুরোপুরি পারেনি, কিন্তু পাশাপাশি পড়লে মজা বেশি।', tr: { English: 'I think none of them fully manages it, but reading them side by side is more fun.' } }],
  },
  {
    id: 'sp8', club: 'l-en', by: 'm14', type: 'poll', lang: 'English', hrs: 30, likes: 64,
    title: 'Next month’s pick — vote!',
    body: 'Three novels, three continents. The winner gets a live discussion on the 21st.',
    poll: [['The God of Small Things', 44], ['Interpreter of Maladies', 37], ['Pachinko', 52]],
    comments: [{ id: 'sc8a', by: 'm12', lang: 'English', hrs: 28, body: 'Voted Pachinko — it’s been on my shelf for two years!' }],
  },
  {
    id: 'sp9', club: 'l-th', by: 'm7', type: 'discussion', lang: 'Thai', hrs: 33, likes: 47,
    title: 'ซีรีส์ไทยเรื่องไหนที่ดูซ้ำได้ไม่เบื่อ?',
    body: 'ช่วงนี้ฝนตกบ่อย เลยอยากหาซีรีส์ไว้ดูซ้ำ เรื่องที่ดูกี่รอบก็ยังยิ้มได้ มีเรื่องไหนอยากแนะนำไหมคะ?',
    translations: { English: { title: 'Which Thai series can you rewatch without getting bored?', body: 'It has been raining a lot lately, so I want a series to rewatch — one that still makes you smile however many times you see it. Any recommendations?' } },
    comments: [],
  },
  {
    id: 'sp10', club: 'l-es', by: 'm5', type: 'recommendation', lang: 'Spanish', hrs: 40, likes: 31, rec: { title: 'Pedro Páramo' },
    title: 'Una novela corta que se lee dos veces',
    body: 'Si quieren empezar con literatura latinoamericana, Pedro Páramo es corta y muy distinta a todo. Léanla con calma: los muertos también hablan.',
    translations: { English: { title: 'A short novel you read twice', body: 'If you want to start with Latin American literature, Pedro Páramo is short and unlike anything else. Read it slowly: the dead speak too.' } },
    comments: [],
  },
  {
    id: 'sp11', club: 'l-fr', by: 'm6', type: 'discussion', lang: 'French', hrs: 44, likes: 26,
    title: 'Un film « doudou » pour les jours de pluie ?',
    body: 'Mon dimanche idéal : Amélie, un thé et une couverture. Et vous, quel film vous remonte le moral à tous les coups ?',
    translations: {
      English: { title: 'A “comfort” film for rainy days?', body: 'My ideal Sunday: Amélie, a cup of tea and a blanket. What about you — which film cheers you up every time?' },
      Spanish: { title: '¿Una película reconfortante para los días de lluvia?', body: 'Mi domingo ideal: Amélie, una taza de té y una manta. ¿Y tú, qué película te levanta el ánimo siempre?' },
    },
    comments: [],
  },
  {
    id: 'sp12', club: 'k-tr', by: 'm11', type: 'discussion', lang: 'English', hrs: 50, likes: 28,
    title: 'Why do Turkish dramas make a single glance last a whole episode?',
    body: 'I love how slowly the camera lingers — a look across a room can carry ten minutes of tension. Is this a language thing, a cultural thing, or just good editing?',
    comments: [{ id: 'sc12a', by: 'm7', lang: 'Thai', hrs: 48, body: 'ละครไทยก็เป็นเหมือนกัน! สายตาเดียวพูดได้ทั้งตอน', tr: { English: 'Thai dramas are the same! A single look can say a whole episode.' } }],
  },
  {
    id: 'sp13', club: 'i-anime', by: 'm13', type: 'recommendation', lang: 'English', hrs: 55, likes: 72, rec: { title: 'Your Name' },
    title: 'If you only watch one anime film this winter',
    body: 'Your Name. Watch it at night with the lights off, and keep tissues close. The sky alone is worth the ticket.',
    comments: [{ id: 'sc13a', by: 'm2', lang: 'Japanese', hrs: 50, body: '何度観ても、最後の十分間で泣いてしまいます。', tr: { English: 'However many times I watch it, I cry during the last ten minutes.' } }],
  },
  {
    id: 'sp14', club: 'i-rom', by: 'm12', type: 'poll', lang: 'English', hrs: 62, likes: 53,
    title: 'Your go-to comfort reread?',
    body: 'Rainy weekend, one book you will pick up without thinking.',
    poll: [['A classic romance', 61], ['A slow-burn contemporary', 88], ['A rom-com with banter', 70], ['Poetry, actually', 14]],
    comments: [],
  },
  {
    id: 'sp15', club: 'k-ko', by: 'm9', type: 'discussion', lang: 'English', hrs: 70, likes: 44,
    title: 'Foods you only understand after watching a drama',
    body: 'I never understood why everyone gets so excited about a bubbling pot of kimchi stew until I saw it in three different dramas. What food did a story teach you to love?',
    comments: [],
  },
  { id: 'sp16', club: 'l-ko', by: 'm1', type: 'journal', lang: 'Korean', hrs: 3, likes: 33, journalId: 'community-1', body: '아몬드를 읽고 쓴 리뷰예요. 학습자분들께도 추천해요!', translations: { English: { title: '', body: 'My review after reading Almond. I recommend it to learners too!' } }, comments: [] },
]

export const ACTIVITIES = [
  { id: 'a1', club: 'c1', title: 'Book talk: Convenience Store Woman', kind: 'Reading discussion', days: 3, time: '19:00', where: 'Online', host: 'm14', going: 34 },
  { id: 'a2', club: 'c2', title: 'Watch party: finale night', kind: 'Watch party', days: 2, time: '21:00', where: 'Online', host: 'm9', going: 118 },
  { id: 'a3', club: 'l-ko', title: 'Live Korean reading hour', kind: 'Live chat', days: 1, time: '20:00', where: 'Online', host: 'm1', going: 76 },
  { id: 'a4', club: 'l-ja', title: 'Japanese book swap & chat', kind: 'Language exchange', days: 5, time: '20:30', where: 'Online', host: 'm2', going: 41 },
  { id: 'a5', club: 'l-hi', title: 'Kahaani aur chai evening', kind: 'Reading discussion', days: 4, time: '18:30', where: 'Online', host: 'm4', going: 27 },
  { id: 'a6', club: 'l-en', title: 'Pick announcement & live Q&A', kind: 'Live chat', days: 6, time: '19:00', where: 'Online', host: 'm14', going: 89 },
  { id: 'a7', club: 'i-anime', title: 'Studio Ghibli marathon night', kind: 'Watch party', days: 7, time: '20:00', where: 'Online', host: 'm13', going: 203 },
  { id: 'a8', club: 'k-ja', title: 'Screening: Tokyo Story', kind: 'Watch party', days: 9, time: '19:30', where: 'Seoul · Indie Cinema Room', host: 'm2', going: 38 },
  { id: 'a9', club: 'c3', title: 'Poetry evening: Tagore & friends', kind: 'Reading discussion', days: 8, time: '19:00', where: 'Online', host: 'm10', going: 22 },
  { id: 'a10', club: 'l-th', title: 'Lakorn watch-along', kind: 'Watch party', days: 3, time: '21:30', where: 'Online', host: 'm7', going: 64 },
  { id: 'a11', club: 'i-rom', title: 'Slow-burn book swap', kind: 'Book swap', days: 10, time: '18:00', where: 'Online', host: 'm12', going: 52 },
  { id: 'a12', club: 'k-intl', title: 'World cinema night: stories of home', kind: 'Watch party', days: 5, time: '20:00', where: 'Online', host: 'm5', going: 71 },
]

export const CHALLENGES = [
  { id: 'ch1', club: 'c1', kind: 'reading', title: 'Six translated books by spring', goal: 6, unit: 'books', days: 120, joined: 412, blurb: 'Read six novels translated from six different languages.' },
  { id: 'ch2', club: 'c2', kind: 'watching', title: 'Three dramas this winter', goal: 3, unit: 'dramas', days: 75, joined: 689, blurb: 'Finish three full dramas before the cherry blossoms.' },
  { id: 'ch3', club: 'l-ko', kind: 'reading', title: '30-day Korean reading streak', goal: 30, unit: 'days', days: 30, joined: 1204, blurb: 'Read at least a page of Korean every day for a month.' },
  { id: 'ch4', club: 'l-ja', kind: 'reading', title: 'One Japanese novel, in Japanese', goal: 1, unit: 'novel', days: 60, joined: 215, blurb: 'Pick any novel and finish it in the original — we will help.' },
  { id: 'ch5', club: 'i-anime', kind: 'watching', title: 'Ghibli in a month', goal: 5, unit: 'films', days: 30, joined: 940, blurb: 'Watch five Studio Ghibli films by the end of the month.' },
  { id: 'ch6', club: 'l-en', kind: 'reading', title: 'Four books, four continents', goal: 4, unit: 'books', days: 90, joined: 530, blurb: 'Read English-language fiction from four different continents.' },
]

/** Posts and activities with real timestamps, journal shares resolved to a review snapshot. */
export function buildCommunitySeed(now = Date.now()) {
  const reviews = Object.fromEntries(buildCommunityReviews(now).map((r) => [r.id, r]))
  const posts = POSTS.map((p) => ({
    id: p.id,
    clubId: p.club,
    memberId: p.by,
    type: p.type,
    lang: p.lang,
    title: p.title ?? '',
    body: p.body,
    createdAt: now - p.hrs * H,
    baseLikes: p.likes,
    translations: p.translations ?? {},
    rec: p.rec ?? null,
    poll: p.poll ? p.poll.map(([label, votes], i) => ({ id: `${p.id}-o${i}`, label, votes })) : null,
    entry: p.journalId ? reviews[p.journalId] ?? null : null,
    comments: p.comments.map((c) => ({ id: c.id, memberId: c.by, lang: c.lang, body: c.body, createdAt: now - c.hrs * H, translations: c.tr ?? {} })),
  }))
  const day = (n) => {
    const d = new Date(now + n * D)
    return d.toISOString().slice(0, 10)
  }
  const activities = ACTIVITIES.map((a) => ({ ...a, clubId: a.club, memberId: a.host, date: day(a.days) }))
  const challenges = CHALLENGES.map((c) => ({ ...c, clubId: c.club, endsOn: day(c.days) }))
  return { posts, activities, challenges }
}
