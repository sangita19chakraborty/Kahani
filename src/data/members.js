/** SAMPLE MEMBERS (fictional) who populate the community. `me` is the signed-in user (see profile). */
export const MEMBERS = [
  { id: 'm1', name: 'Hana Oh', username: 'hana.reads', tone: 'peach', place: 'Busan', languages: ['Korean', 'English'] },
  { id: 'm2', name: 'Ren Sato', username: 'ren_sato', tone: 'lavender', place: 'Kyoto', languages: ['Japanese', 'English'] },
  { id: 'm3', name: 'Li Wen', username: 'li.wen', tone: 'sage', place: 'Chengdu', languages: ['Mandarin', 'English'] },
  { id: 'm4', name: 'Anika Rao', username: 'anika.pages', tone: 'butter', place: 'Pune', languages: ['Hindi', 'English'] },
  { id: 'm5', name: 'Lucía Mendoza', username: 'lucia.m', tone: 'blush', place: 'Guadalajara', languages: ['Spanish', 'English'] },
  { id: 'm6', name: 'Camille Durand', username: 'camille.d', tone: 'peach', place: 'Lyon', languages: ['French', 'English'] },
  { id: 'm7', name: 'Nattha S.', username: 'mild.nattha', tone: 'lavender', place: 'Bangkok', languages: ['Thai', 'English'] },
  { id: 'm8', name: 'Tanvir Ahmed', username: 'tanvir.pages', tone: 'butter', place: 'Dhaka', languages: ['Bengali', 'English'] },
  { id: 'm9', name: 'Joon Kim', username: 'joon.k', tone: 'lavender', place: 'Seoul', languages: ['Korean', 'English'] },
  { id: 'm10', name: 'Ananya Roy', username: 'ananya.r', tone: 'sage', place: 'Kolkata', languages: ['Bengali', 'English', 'Hindi'] },
  { id: 'm11', name: 'Elif Demir', username: 'elif.d', tone: 'butter', place: 'Istanbul', languages: ['Turkish', 'English'] },
  { id: 'm12', name: 'Priya Nair', username: 'priya.n', tone: 'blush', place: 'Bengaluru', languages: ['English', 'Hindi'] },
  { id: 'm13', name: 'Kenji Mori', username: 'kenji.m', tone: 'peach', place: 'Osaka', languages: ['Japanese', 'English'] },
  { id: 'm14', name: 'Daniel Park', username: 'dan.park', tone: 'sage', place: 'Toronto', languages: ['English', 'Korean'] },
]
export const MEMBER_BY_ID = Object.fromEntries(MEMBERS.map((m) => [m.id, m]))
