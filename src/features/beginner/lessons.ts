import neko from './art/neko.webp'
import inu from './art/inu.webp'
import sakana from './art/sakana.webp'
import kasa from './art/kasa.webp'
import kaban from './art/kaban.webp'
import jitensha from './art/jitensha.webp'
import hoshii from './art/hoshii.webp'
import teiru from './art/teiru.webp'
import tekara from './art/tekara.webp'
import nagara from './art/nagara.webp'

export interface StudyItem {
  text: string
  reading: string
  meaning: string
  image: string
  example: string
  /** Only for examples with kanji. */
  exampleReading?: string
  translation: string
  pattern?: string
}

export const items = {
  cat: { text: '猫', reading: 'ねこ', meaning: 'Mèo', image: neko,
    example: '猫がいます。', exampleReading: 'ねこがいます。',
    translation: 'Có một con mèo.' },
  dog: { text: '犬', reading: 'いぬ', meaning: 'Chó', image: inu,
    example: '犬が走ります。', exampleReading: 'いぬがはしります。',
    translation: 'Chú chó chạy.' },
  fish: { text: '魚', reading: 'さかな', meaning: 'Cá', image: sakana,
    example: '魚が泳いでいます。', exampleReading: 'さかながおよいでいます。',
    translation: 'Con cá đang bơi.' },
  umbrella: { text: '傘', reading: 'かさ', meaning: 'Ô, dù', image: kasa,
    example: 'これは傘です。', exampleReading: 'これはかさです。',
    translation: 'Đây là một chiếc ô.' },
  bag: { text: 'かばん', reading: 'かばん', meaning: 'Cặp, túi xách', image: kaban,
    example: 'これはかばんです。', translation: 'Đây là một chiếc cặp.' },
  bike: { text: '自転車', reading: 'じてんしゃ', meaning: 'Xe đạp', image: jitensha,
    example: 'これは自転車です。', exampleReading: 'これはじてんしゃです。',
    translation: 'Đây là một chiếc xe đạp.' },
  shoes: { text: 'くつ', reading: 'くつ', meaning: 'Muốn có một thứ gì đó', image: hoshii,
    pattern: '〜がほしい', example: '新しいくつがほしいです。', exampleReading: 'あたらしいくつがほしいです。',
    translation: 'Tôi muốn có đôi giày mới.' },
  paper: { text: '新聞', reading: 'しんぶん', meaning: 'Hành động đang diễn ra', image: teiru,
    pattern: '〜ている', example: '父は今、新聞を読んでいます。', exampleReading: 'ちちはいま、しんぶんをよんでいます。',
    translation: 'Bố tôi đang đọc báo.' },
  after: { text: '宿題', reading: 'しゅくだい', meaning: 'Làm xong việc này rồi làm việc kia', image: tekara,
    pattern: '〜てから', example: '宿題をしてから、ゲームをします。', exampleReading: 'しゅくだいをしてから、ゲームをします。',
    translation: 'Làm xong bài tập, tôi mới chơi game.' },
  while: { text: '音楽', reading: 'おんがく', meaning: 'Một người làm hai việc cùng lúc', image: nagara,
    pattern: '〜ながら', example: '音楽を聞きながら、勉強します。', exampleReading: 'おんがくをききながら、べんきょうします。',
    translation: 'Tôi vừa nghe nhạc vừa học bài.' },
} satisfies Record<string, StudyItem>

export interface Question {
  task: string
  cue: string
  audio?: string
  image?: StudyItem
  options: string[]
  pictures?: StudyItem[]
  answer: number
  hint: string
}

interface Lesson {
  title: string
  guide: string
  kana?: string[][]
  cards: StudyItem[]
  questions: Question[]
}

const vowels = [['あ','ア','a'], ['い','イ','i'], ['う','ウ','u'], ['え','エ','e'], ['お','オ','o']]
const ka = [['か','カ','ka'], ['き','キ','ki'], ['く','ク','ku'], ['け','ケ','ke'], ['こ','コ','ko']]
const { cat, dog, fish, bag, umbrella, bike, shoes, paper, after, while: simultaneous } = items

function sound(row: string[][], index: number): Question {
  const [letter, , cue] = row[index]
  return { task: 'Chọn chữ ứng với âm này.', cue, audio: letter, options: row.map(r => r[0]),
    answer: index, hint: row[index].join(' · ') }
}

function picture(target: StudyItem, pictures: StudyItem[]): Question {
  return { task: 'Nghe hoặc đọc rồi chọn tranh.', cue: target.reading, audio: target.reading,
    options: pictures.map(p => p.meaning), pictures, answer: pictures.indexOf(target), hint: target.meaning }
}

function sentence(target: StudyItem, choices: StudyItem[]): Question {
  return { task: 'Chọn câu đúng với tranh.', cue: '', image: target, options: choices.map(p => p.example),
    answer: choices.indexOf(target), hint: target.translation }
}

export const lessons: Lesson[] = [
  {
    title: 'Năm nguyên âm',
    guide: 'Mỗi âm có hai cách viết. Hàng trên là hiragana, hàng dưới là katakana. Bấm loa để nghe rồi đọc theo.',
    kana: vowels, cards: [],
    questions: [0, 3, 1, 4, 2].map(i => sound(vowels, i)),
  },
  {
    title: 'Hàng chữ K',
    guide: 'Ghép k với a, i, u, e, o. Hãy nghe âm đầu của かさ và かばん.',
    kana: ka, cards: [umbrella, bag],
    questions: [sound(ka, 1), sound(ka, 3), sound(ka, 2), sound(ka, 4),
      { task: 'Điền chữ đầu còn thiếu vào cả hai từ.', cue: '＿さ  ·  ＿ばん', audio: 'かさ、かばん',
        options: ['こ','く','か'], answer: 2, hint: 'かさ · かばん' }],
  },
  {
    title: 'Những người bạn nhỏ',
    guide: 'Nghe tên ba con vật. Thử che chữ và gọi tên từng con bằng tiếng Nhật.',
    cards: [cat, dog, fish],
    questions: [picture(dog, [fish, dog, cat]), picture(cat, [dog, fish, cat]), picture(fish, [fish, cat, dog])],
  },
  {
    title: 'Đây là gì?',
    guide: 'Dùng これは…です để giới thiệu đồ vật. Ở đây は đọc là wa. Đặt tên đồ vật vào chỗ trống.',
    cards: [umbrella, bag, bike],
    questions: [sentence(bike, [umbrella, bike, bag]), sentence(umbrella, [bag, bike, umbrella]),
      sentence(bag, [bag, bike, umbrella])],
  },
  {
    title: 'Điều mình mong muốn',
    guide: 'Đặt がほしいです sau tên thứ bạn muốn có. くつ là giày, 新しい nghĩa là mới.',
    cards: [shoes],
    questions: [
      { task: 'Chọn trợ từ còn thiếu.', cue: '新しいくつ＿ほしいです。', options: ['を','が','で'],
        answer: 1, hint: '新しいくつがほしいです。' },
      { task: 'Chọn câu diễn tả điều bạn muốn có.', cue: 'かばん', image: bag,
        options: ['これはかばんです。','かばんがほしいです。','かばんがあります。'], answer: 1, hint: 'Tôi muốn có một chiếc cặp.' },
      { task: 'Câu này có nghĩa gì?', cue: '自転車がほしいです。', audio: 'じてんしゃがほしいです。',
        options: ['Đây là một chiếc xe đạp.','Tôi muốn có một chiếc ô.','Tôi muốn có một chiếc xe đạp.'],
        answer: 2, hint: '自転車 · じてんしゃ' },
    ],
  },
  {
    title: 'Đang làm gì?',
    guide: 'Trong những câu này, động từ dạng て đi với います để tả việc đang diễn ra. 読みます là đọc, 読んでいます là đang đọc.',
    cards: [paper],
    questions: [
      { task: 'Bố đang làm gì?', cue: '父は今、新聞を読んでいます。', audio: paper.example,
        options: ['Đang đọc báo','Đang ăn sáng','Đang ngủ'], answer: 0, hint: '新聞を読んでいます。' },
      { task: 'Điền vào chỗ trống để nói “đang đọc”.', cue: '新聞を読んで＿＿。', options: ['です','ほしいです','います'],
        answer: 2, hint: '読んでいます' },
      { task: 'Câu nào có nghĩa là “Con cá đang bơi”?', cue: '魚', image: fish,
        options: ['魚がほしいです。','魚が泳いでいます。','これは魚です。'], answer: 1, hint: '泳いでいます' },
    ],
  },
  {
    title: 'Thử sức với 5 câu',
    guide: 'Nhớ lại các từ và mẫu câu đã học. Sau khi hoàn thành, xem lại câu từng nhầm và chọn thẻ để ôn.',
    cards: [],
    questions: [picture(cat, [dog, cat, fish]), sentence(umbrella, [bike, umbrella, bag]),
      picture(dog, [dog, fish, cat]), sentence(shoes, [paper, bag, shoes]), sentence(paper, [paper, shoes, bike])],
  },
]

export const bonus = [after, simultaneous]
