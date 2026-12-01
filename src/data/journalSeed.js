import { findItem } from '../utils/catalog'
import { contentFromItem } from '../utils/journal'

/**
 * DEMO JOURNAL — the sample diary a first-time visitor sees (written for the prototype).
 * `translations` hold hand-written SAMPLE translations; no translation service is involved.
 * Scenes are paraphrased on purpose — no passages are quoted from the actual works.
 */
const DAY = 86_400_000
const dayISO = (ms) => {
  const d = new Date(ms)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const ROWS = [
  {
    title: 'The Vegetarian', type: 'book', status: 'public', daysAgo: 2, rating: 4.5, template: 'diary', theme: 'butter', lang: 'English',
    reviewTitle: 'A quiet that says everything',
    body: 'I read this in one sitting with the heater on and a cup of barley tea going cold beside me. What stays with me is the silence in the middle section — how much is said by what nobody in the family says. Han Kang writes about a refusal and lets the reader decide whether it is rebellion or surrender, and I changed my mind three times before the last page.\n\nI read it in English, then dipped into the Korean for a few paragraphs just to hear its rhythm. Not a comfortable book, but a beautiful one.',
    quote: 'The family dinner where everyone talks over her, and she simply puts down her chopsticks.',
    tags: ['slow-burn', 'unsettling', 'translated', 'barley tea'],
    translations: {
      Korean: {
        reviewTitle: '모든 것을 말하는 침묵',
        body: '히터를 켜 놓고 식어 가는 보리차를 옆에 둔 채 단숨에 읽었다. 가장 오래 남는 것은 중간 부분의 침묵이다. 가족 중 아무도 말하지 않는 것들이 얼마나 많은 것을 말해 주는지. 한강은 한 사람의 거부를 그리면서, 그것이 저항인지 굴복인지는 독자에게 맡긴다. 마지막 장까지 나는 세 번 마음을 바꿨다.\n\n영어로 읽은 뒤 몇 문단은 한국어 원문으로도 들춰 보았다. 편한 책은 아니지만 아름다운 책이다.',
        quote: '모두가 그녀의 말을 끊는 가족 식사 자리에서, 그녀가 조용히 젓가락을 내려놓는 장면.',
      },
    },
  },
  {
    title: 'Crash Landing on You', type: 'drama', status: 'public', daysAgo: 5, rating: 5, template: 'ticket', theme: 'blush', lang: 'Korean',
    reviewTitle: '휴전선 너머에서 찾은 가장 따뜻한 겨울',
    body: '처음에는 설정이 너무 만화 같다고 생각했는데, 4화쯤부터 어느새 마을 사람들의 저녁 밥상에 함께 앉아 있는 기분이 들었다. 세리와 정혁이 서로의 말투와 사투리를 배워 가는 장면들이 특히 좋았다. 웃다가 울다가 마지막 회까지 달렸고, 끝나고 나서도 한동안 스위스의 호수가 눈앞에 아른거렸다. 겨울밤에 이불 덮고 보기에 더할 나위 없는 드라마.',
    quote: '마을 아주머니들과 김치를 담그며 서툴러서 웃던 세리의 장면.',
    tags: ['겨울', '로맨스', '다시 보기'],
    translations: {
      English: {
        reviewTitle: 'The warmest winter, found across the border',
        body: 'At first I thought the premise was far too much like a comic book, but somewhere around episode four I felt I was sitting at the villagers’ dinner table with them. My favourite scenes are the ones where Seri and Jeong-hyeok pick up each other’s way of speaking and dialects. I laughed, cried and raced to the finale, and for a while afterwards that lake in Switzerland kept floating before my eyes. Perfect for a winter night under a blanket.',
        quote: 'Seri laughing at her own clumsiness as she makes kimchi with the village women.',
      },
    },
  },
  {
    title: 'Pather Panchali', type: 'book', status: 'public', daysAgo: 9, rating: 5, template: 'postcard', theme: 'sage', lang: 'Bengali',
    reviewTitle: 'দুর্গা আর অপুর কাশফুলের মাঠ',
    body: 'ছোটবেলায় ঠাকুমার কাছে গল্প শুনতাম, আজ নিজে পড়তে গিয়ে বুঝলাম বিভূতিভূষণ কত অল্প কথায় একটা পুরো গ্রাম এঁকে ফেলেন। ইন্দির ঠাকরুনের শেষ দিনগুলো পড়তে গিয়ে চোখ ভিজে গেল। কাশফুলের মাঠে ভাইবোনের ট্রেন দেখার দৃশ্যটা বারবার ফিরে ফিরে পড়েছি। বাংলায় বড় হওয়ার একটা অদ্ভুত সুখ আছে — এই বইটা সেটাই মনে করিয়ে দিল।',
    quote: 'কাশবনের ভেতর দিয়ে দুর্গা আর অপুর ট্রেন দেখতে ছুটে যাওয়া।',
    tags: ['ক্লাসিক', 'শৈশব', 'গ্রাম'],
    translations: {
      English: {
        reviewTitle: 'Durga, Apu and the field of kans grass',
        body: 'As a child I listened to these stories from my grandmother; reading it myself now, I realised how few words Bibhutibhushan needs to draw an entire village. My eyes filled up reading Indir Thakrun’s last days. I have returned again and again to the scene of the siblings running to watch the train. There is a strange joy in having grown up in Bengali — this book reminded me of it.',
        quote: 'Durga and Apu running through the kans grass to watch the train.',
      },
    },
  },
  {
    title: 'Parasite', type: 'movie', status: 'public', daysAgo: 14, rating: 4.5, template: 'polaroid', theme: 'lavender', lang: 'English',
    reviewTitle: 'Stairs, always stairs',
    body: 'Everyone told me it was a thriller, and it is — but the thing I keep returning to is how the house is built like an argument. Every staircase, every window, every smell is the film telling you where you are allowed to stand. I watched it twice: once for the plot, once just for the architecture.\n\nThe tonal shift at the party is the best piece of control I have seen in years.',
    quote: 'The flooded semi-basement street at night — the quietest, saddest sequence in the film.',
    tags: ['architecture', 'rewatch', 'class'],
    translations: {
      Spanish: {
        reviewTitle: 'Escaleras, siempre escaleras',
        body: 'Todos me dijeron que era un thriller, y lo es, pero lo que más me ronda es cómo la casa está construida como un argumento. Cada escalera, cada ventana, cada olor te dice dónde puedes estar. La vi dos veces: una por la trama y otra solo por la arquitectura.\n\nEl cambio de tono en la fiesta es el mejor control narrativo que he visto en años.',
        quote: 'La calle del semisótano inundada de noche: la secuencia más silenciosa y triste de la película.',
      },
    },
  },
  {
    title: 'Your Name', type: 'anime', status: 'public', daysAgo: 21, rating: 4.5, template: 'polaroid', theme: 'peach', lang: 'English',
    reviewTitle: 'Rewatched at 2 a.m., cried at 2:40',
    body: 'I have seen it four times and the last ten minutes still ambush me. The body-swap comedy is charming, but it is the sky — those impossible gradients — that I would frame on a wall. Shinkai paints longing the way other directors shoot weather.',
    quote: 'Twilight on the mountaintop, when a name is written on the palm of a hand.',
    tags: ['rewatch', 'sky', 'nostalgia'],
    translations: {
      Japanese: {
        reviewTitle: '午前2時に観直して、2時40分に泣いた',
        body: 'もう四回観ているのに、最後の十分間にはいつも不意打ちされる。入れ替わりのコメディも魅力的だけれど、額に入れて壁に飾りたいのは空のほう。あのありえないグラデーション。新海監督は、他の監督が天気を撮るように、切なさを描く。',
        quote: '山頂の黄昏時、手のひらに名前を書く場面。',
      },
    },
  },
  {
    title: 'Reply 1988', type: 'drama', status: 'private', daysAgo: 27, rating: 5, template: 'diary', theme: 'peach', lang: 'English',
    reviewTitle: 'My neighbours, but in 1988',
    body: 'Keeping this one to myself because it is more about my own family than about the show. The alley, the shared side dishes, the way nobody knocks — I cried at the dinner-table episodes because I grew up in an apartment block exactly like that. Five stars and a long phone call to my mum.',
    quote: 'Five families passing one pot of stew over the wall as if it were nothing.',
    tags: ['family', 'nostalgia', 'comfort'],
  },
  {
    title: 'The Lunchbox', type: 'movie', status: 'private', daysAgo: 36, rating: 4, template: 'ticket', theme: 'sage', lang: 'English',
    reviewTitle: 'Letters worth waiting for',
    body: 'A gentle, grown-up film. I loved how the story trusts silence and food to do the emotional work, and how a note tucked into a tiffin says more than a page of dialogue. Not everything is resolved, and I am glad.',
    quote: 'The first reply, folded small inside an empty lunchbox.',
    tags: ['slow cinema', 'food'],
  },
  {
    title: 'Dark', type: 'series', status: 'draft', daysAgo: 1, rating: 4, template: 'diary', theme: 'lavender', lang: 'English',
    reviewTitle: 'Season 1 — notes so far',
    body: 'Family tree pinned to the wall, still lost. Come back to this once season 2 is done.',
    quote: '',
    tags: ['mind-bending'],
  },
]

export function buildJournalSeed(now = Date.now()) {
  return ROWS.map((r, i) => {
    const item = findItem(r.title)
    if (!item) return null
    const at = now - r.daysAgo * DAY
    return {
      id: `j-seed-${i + 1}`,
      status: r.status,
      type: r.type,
      content: contentFromItem(item),
      rating: r.rating,
      completedOn: dayISO(at),
      reviewTitle: r.reviewTitle,
      body: r.body,
      reviewLanguage: r.lang,
      quote: r.quote,
      tags: r.tags,
      images: [],
      template: r.template,
      theme: r.theme,
      translations: r.translations ?? {},
      createdAt: at,
      updatedAt: at,
    }
  }).filter(Boolean)
}
