import type { Pair } from '@/features/path/outline'

interface Credit {
  name: string
  by?: string
  use: Pair
  license?: [name: string, url: string]
  url: string
}
interface Section {
  title: Pair
  intro?: Pair
  credits: Credit[]
}

export const lessonVoice = { name: 'VOICEVOX Nemo', terms: 'https://voicevox.hiroshiba.jp/nemo/term/' }

const bySa4: Credit['license'] = ['CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/']
const ofl: Credit['license'] = ['SIL OFL 1.1', 'https://openfontlicense.org/open-font-license-official-text/']
const mit = (url: string): Credit['license'] => ['MIT', url]

export const sections: Section[] = [
  {
    title: ['Từ vựng, kanji và ngữ pháp', 'Vocabulary, kanji and grammar'],
    intro: ['Kho học liệu được biên soạn từ các nguồn dưới đây, có thêm nghĩa tiếng Việt, chọn lại câu và sửa lỗi. Phần phái sinh từ OpenJLPT và EDRDG cũng dùng CC BY-SA 4.0.',
      'The study library is adapted from the sources below, with Vietnamese meanings, a new choice of sentences and corrections. The parts derived from OpenJLPT and EDRDG are also under CC BY-SA 4.0.'],
    credits: [
      { name: 'OpenJLPT', by: 'evanclan', url: 'https://github.com/evanclan/OpenJLPT', license: bySa4,
        use: ['Danh sách từ, kanji, ngữ pháp và ví dụ ngữ pháp N3', 'Lists of words, kanji and grammar, and the N3 grammar examples'] },
      { name: 'JLPT Resources', by: 'Jonathan Waller', url: 'https://www.tanos.co.uk/jlpt/', license: ['CC BY', 'https://www.tanos.co.uk/jlpt/sharing/'],
        use: ['Cách chia từ và kanji theo cấp', 'The level of each word and kanji'] },
      { name: 'JMdict · KANJIDIC2', by: 'Electronic Dictionary Research and Development Group', url: 'https://www.edrdg.org/', license: ['CC BY-SA 4.0', 'https://www.edrdg.org/edrdg/licence.html'],
        use: ['Cách đọc, nghĩa gốc và số nét', 'Readings, original meanings and stroke counts'] },
      { name: 'Tatoeba', url: 'https://tatoeba.org/', license: ['CC BY 2.0 FR', 'https://creativecommons.org/licenses/by/2.0/fr/'],
        use: ['Phần lớn câu ví dụ của từ vựng và bản dịch tiếng Anh', 'Most example sentences of the vocabulary and their English translations'] },
      { name: 'Jisho', by: 'Kim Ahlström, Miwa Ahlström, Andrew Plummer', url: 'https://jisho.org/about',
        use: ['Tra từ khi thêm từ mới', 'Looks up a word when one is added'] },
      { name: 'KanjiVG', by: 'Ulrich Apel et al.', url: 'https://kanjivg.tagaini.net/', license: ['CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/'],
        use: ['Nét chữ mẫu N5–N3 và chặng đầu N2, đã lấy mẫu lại và thu nhỏ', 'Stroke shapes for N5–N3 and the first N2 stage, resampled and scaled'] },
    ],
  },
  {
    title: ['Phông chữ', 'Fonts'],
    credits: [
      { name: 'Nunito', by: 'The Nunito Project Authors', url: 'https://fonts.google.com/specimen/Nunito', license: ofl, use: ['Chữ trong bài', 'Body text'] },
      { name: 'Playfair Display', by: 'The Playfair Display Project Authors', url: 'https://fonts.google.com/specimen/Playfair+Display', license: ofl, use: ['Tiêu đề', 'Headings'] },
      { name: 'Shippori Mincho', by: 'The Shippori Mincho Project Authors', url: 'https://fonts.google.com/specimen/Shippori+Mincho', license: ofl, use: ['Tiêu đề tiếng Nhật', 'Japanese headings'] },
      { name: 'Zen Kaku Gothic New', by: 'The Zen Kaku Gothic Project Authors', url: 'https://fonts.google.com/specimen/Zen+Kaku+Gothic+New', license: ofl, use: ['Chữ tiếng Nhật', 'Japanese text'] },
      { name: 'Dela Gothic One', by: 'The Dela Gothic Project Authors', url: 'https://fonts.google.com/specimen/Dela+Gothic+One', license: ofl, use: ['Biển hiệu trong phố', 'Signs in the street'] },
      { name: 'Yuji Syuku', by: 'The Yuji Project Authors', url: 'https://fonts.google.com/specimen/Yuji+Syuku', license: ofl, use: ['Biển hiệu viết bút lông', 'Brush lettering on signs'] },
    ],
  },
  {
    title: ['Phần mềm', 'Software'],
    credits: [
      { name: 'Vue', by: 'Yuxi (Evan) You', url: 'https://vuejs.org/', license: mit('https://github.com/vuejs/core/blob/main/LICENSE'), use: ['Giao diện', 'Interface'] },
      { name: 'Vue Router', by: 'Eduardo San Martin Morote', url: 'https://router.vuejs.org/', license: mit('https://github.com/vuejs/router/blob/main/LICENSE'), use: ['Chuyển trang', 'Navigation'] },
      { name: 'Vue I18n', by: 'Kazuya Kawaguchi', url: 'https://vue-i18n.intlify.dev/', license: mit('https://github.com/intlify/vue-i18n/blob/master/LICENSE'), use: ['Hai ngôn ngữ', 'Two languages'] },
      { name: 'Three.js', by: 'three.js authors', url: 'https://threejs.org/', license: mit('https://github.com/mrdoob/three.js/blob/dev/LICENSE'), use: ['Nhân vật và sàn đấu 3D', '3D characters and stages'] },
      { name: 'SignalR', by: '.NET Foundation', url: 'https://github.com/dotnet/aspnetcore', license: mit('https://github.com/dotnet/aspnetcore/blob/main/LICENSE.txt'), use: ['Đấu với bạn', 'Friend battles'] },
    ],
  },
]

export const documents: [label: Pair, url: string][] = [
  [['Ghi công đầy đủ của giao diện', 'Full notices of the web app'], '/THIRD-PARTY-NOTICES.md'],
  [['Giấy phép các gói đi kèm bản web', 'Licenses of the bundled packages'], '/dependency-licenses.md'],
  [['Ghi công của máy chủ API', 'Notices of the API server'], 'https://github.com/trthinh2003/jlpt-trainer-api/blob/main/THIRD-PARTY-NOTICES.md'],
  [['Danh sách câu Tatoeba và người đóng góp', 'Tatoeba sentences and their contributors'], '/tatoeba-sentences.tsv'],
]
