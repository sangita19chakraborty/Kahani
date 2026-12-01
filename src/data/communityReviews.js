import { findItem } from '../utils/catalog'
import { contentFromItem } from '../utils/journal'

/**
 * SAMPLE PUBLIC REVIEWS from other (fictional) readers, each in the reviewer's own language.
 * Every one ships with a hand-written English translation, and a few with more — these are the
 * "sample translations" the demo translation service serves. Nothing here is machine-translated live.
 */
const DAY = 86_400_000
const dayISO = (ms) => {
  const d = new Date(ms)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const ROWS = [
  {
    title: 'Almond', type: 'book', daysAgo: 1, rating: 4.5, template: 'diary', theme: 'peach', lang: 'Korean',
    author: { name: 'Hana Oh', username: 'hana.reads', tone: 'peach', place: 'Busan' },
    reviewTitle: '감정을 배운다는 것',
    body: '감정을 느끼지 못하는 소년이 세상을 배워 가는 이야기인데, 읽는 내내 오히려 내가 감정을 배우고 있는 기분이었다. 문장이 짧고 담담해서 더 아프다. 하루 만에 다 읽고 한참 동안 책을 덮은 채 앉아 있었다.',
    quote: '',
    tags: ['성장', '담담한 문장'],
    translations: {
      English: {
        reviewTitle: 'Learning what it is to feel',
        body: 'It is the story of a boy who cannot feel emotions learning about the world, yet all the way through I felt as if I were the one learning to feel. The sentences are short and calm, which makes them hurt more. I finished it in a day and then sat with the book closed for a long while.',
        quote: '',
      },
    },
  },
  {
    title: 'Spirited Away', type: 'anime', daysAgo: 2, rating: 5, template: 'polaroid', theme: 'lavender', lang: 'Japanese',
    author: { name: 'Ren Sato', username: 'ren_sato', tone: 'lavender', place: 'Kyoto' },
    reviewTitle: '子どもの頃に戻れる魔法',
    body: '何度観ても、湯屋で千尋が働き始める場面で背筋が伸びる。大人になった今は、名前を取り戻すことの意味が少し違って見える。別れの場面は静かなのに、いつも涙が出てしまう。',
    quote: '',
    tags: ['ジブリ', '何度でも'],
    translations: {
      English: {
        reviewTitle: 'A spell that takes me back to childhood',
        body: 'However many times I watch it, I sit up straighter when Chihiro starts working at the bathhouse. Now that I am an adult, the meaning of getting your name back looks a little different. The parting scene is quiet, and yet it always makes me cry.',
        quote: '',
      },
    },
  },
  {
    title: 'To Live', type: 'book', daysAgo: 3, rating: 5, template: 'postcard', theme: 'sage', lang: 'Mandarin',
    author: { name: 'Li Wen', username: 'li.wen', tone: 'sage', place: 'Chengdu' },
    reviewTitle: '活着，就是最大的力量',
    body: '余华用极简单的语言写出了一个人一生的苦难。读到福贵一次次失去亲人时，我几次放下书，但又忍不住继续读下去。结尾那头老牛的画面，让我安静了很久。',
    quote: '',
    tags: ['经典', '催泪'],
    translations: {
      English: {
        reviewTitle: 'To live is the greatest strength',
        body: 'Yu Hua uses extremely simple language to write about a lifetime of hardship. Each time Fugui lost someone dear to him I put the book down, and each time I could not help picking it up again. The image of the old ox at the end left me quiet for a long time.',
        quote: '',
      },
    },
  },
  {
    title: 'The Lunchbox', type: 'movie', daysAgo: 4, rating: 4.5, template: 'ticket', theme: 'butter', lang: 'Hindi',
    author: { name: 'Anika Rao', username: 'anika.pages', tone: 'butter', place: 'Pune' },
    reviewTitle: 'एक टिफ़िन, दो अकेले लोग',
    body: 'यह फ़िल्म बहुत धीमे और प्यार से चलती है। चिट्ठियों के ज़रिए दो अजनबियों का जुड़ना देखकर लगा कि आजकल हम कितना कम लिखते हैं। इरफ़ान का अभिनय इतना सहज है कि पर्दे पर वह अभिनय नहीं, ज़िंदगी लगता है।',
    quote: '',
    tags: ['चिट्ठियाँ', 'खाना'],
    translations: {
      English: {
        reviewTitle: 'One tiffin, two lonely people',
        body: 'The film moves slowly and tenderly. Watching two strangers connect through letters made me realise how little we write these days. Irrfan’s performance is so natural that on screen it does not look like acting, it looks like life.',
        quote: '',
      },
    },
  },
  {
    title: 'Pedro Páramo', type: 'book', daysAgo: 6, rating: 4.5, template: 'diary', theme: 'blush', lang: 'Spanish',
    author: { name: 'Lucía Mendoza', username: 'lucia.m', tone: 'blush', place: 'Guadalajara' },
    reviewTitle: 'Un pueblo lleno de murmullos',
    body: 'Me costó entrar en la novela, pero cuando entendí que los muertos también cuentan la historia, no pude soltarla. Rulfo escribe con tan poco y deja tanto en el aire. Es de esos libros que se leen dos veces.',
    quote: '',
    tags: ['realismo mágico', 'relectura'],
    translations: {
      English: {
        reviewTitle: 'A town full of whispers',
        body: 'It took me a while to get into the novel, but once I understood that the dead are telling the story too, I could not put it down. Rulfo writes with so little and leaves so much hanging in the air. It is one of those books you read twice.',
        quote: '',
      },
      French: {
        reviewTitle: 'Un village plein de murmures',
        body: 'J’ai eu du mal à entrer dans le roman, mais quand j’ai compris que les morts racontent aussi l’histoire, je n’ai plus pu le lâcher. Rulfo écrit avec si peu et laisse tant de choses en suspens. C’est un de ces livres qu’on lit deux fois.',
        quote: '',
      },
    },
  },
  {
    title: 'Amélie', type: 'movie', daysAgo: 8, rating: 4.5, template: 'polaroid', theme: 'peach', lang: 'French',
    author: { name: 'Camille Durand', username: 'camille.d', tone: 'peach', place: 'Lyon' },
    reviewTitle: 'Un petit bonheur à chaque scène',
    body: 'Je l’ai revu un dimanche de pluie et j’ai souri du début à la fin. Les petites manies d’Amélie, les couleurs, la musique d’accordéon : tout donne envie de faire un geste gentil pour un inconnu. Un film doudou, pour moi.',
    quote: '',
    tags: ['doudou', 'couleurs'],
    translations: {
      English: {
        reviewTitle: 'A little joy in every scene',
        body: 'I rewatched it on a rainy Sunday and smiled from start to finish. Amélie’s little quirks, the colours, the accordion music: everything makes you want to do a kind thing for a stranger. A comfort film, for me.',
        quote: '',
      },
      Spanish: {
        reviewTitle: 'Una pequeña alegría en cada escena',
        body: 'La volví a ver un domingo de lluvia y sonreí de principio a fin. Las pequeñas manías de Amélie, los colores, la música de acordeón: todo da ganas de hacer un gesto amable por un desconocido. Una película reconfortante, para mí.',
        quote: '',
      },
    },
  },
  {
    title: 'Bad Buddy', type: 'drama', daysAgo: 10, rating: 4.5, template: 'ticket', theme: 'lavender', lang: 'Thai',
    author: { name: 'Nattha S.', username: 'mild.nattha', tone: 'lavender', place: 'Bangkok' },
    reviewTitle: 'รักของสองบ้านที่เป็นคู่แข่ง',
    body: 'ดูแล้วยิ้มตลอดทั้งเรื่อง เคมีของนักแสดงนำทั้งสองดีมาก ฉากที่สองครอบครัวต้องมานั่งกินข้าวด้วยกันทั้งตลกและอบอุ่น เป็นซีรีส์ที่ดูจบแล้วอยากโทรหาเพื่อนเก่า',
    quote: '',
    tags: ['อบอุ่น', 'ตลก'],
    translations: {
      English: {
        reviewTitle: 'A love between two rival families',
        body: 'I smiled through the whole series. The chemistry between the two leads is wonderful, and the scene where the two families have to sit down to dinner together is hilarious and warm. It is a show that makes you want to call an old friend once you finish.',
        quote: '',
      },
    },
  },
  {
    title: 'Gitanjali', type: 'book', daysAgo: 12, rating: 4.5, template: 'postcard', theme: 'butter', lang: 'Bengali',
    author: { name: 'Tanvir Ahmed', username: 'tanvir.pages', tone: 'butter', place: 'Dhaka' },
    reviewTitle: 'বৃষ্টির দিনের সঙ্গী',
    body: 'বর্ষার দুপুরে গীতাঞ্জলি খুলে বসলে মনে হয় কেউ খুব কাছে বসে গান শোনাচ্ছে। কিছু কবিতা বারবার পড়েও পুরনো হয় না। ইংরেজি অনুবাদের চেয়ে মূল বাংলার সুরটা আলাদা — সেটা পড়লেই বোঝা যায়।',
    quote: '',
    tags: ['কবিতা', 'বর্ষা'],
    translations: {
      English: {
        reviewTitle: 'A companion for rainy days',
        body: 'Opening Gitanjali on a monsoon afternoon feels like someone sitting very close, singing to you. Some poems never grow old, however often you read them. The music of the original Bengali is different from the English translation — you can tell as soon as you read it.',
        quote: '',
      },
    },
  },
]

export function buildCommunityReviews(now = Date.now()) {
  return ROWS.map((r, i) => {
    const item = findItem(r.title)
    if (!item) return null
    const at = now - r.daysAgo * DAY
    return {
      id: `community-${i + 1}`,
      status: 'public',
      type: r.type,
      author: r.author,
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
      translations: r.translations,
      createdAt: at,
      updatedAt: at,
    }
  }).filter(Boolean)
}
