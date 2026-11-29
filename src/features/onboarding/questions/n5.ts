import classroom from '../assets/classroom-book.jpg'
import volleyball from '../assets/volleyball-court.jpg'
import type { PlacementQuestion } from '../types'

export const n5Questions: readonly PlacementQuestion[] = [
  {
    id: 'hiragana-ki',
    skill: 'kana',
    prompt: 'Chữ Hiragana này đọc thế nào?',
    japanese: 'き',
    options: ['sa', 'ki', 'chi'],
    correctOption: 1,
  },
  {
    id: 'katakana-ka',
    skill: 'kana',
    prompt: 'Chữ Katakana này đọc thế nào?',
    japanese: 'カ',
    options: ['ka', 'ko', 'ke'],
    correctOption: 0,
  },
  {
    id: 'volleyball-ball',
    skill: 'word',
    prompt: 'Từ nào chỉ quả bóng trong hình?',
    image: { src: volleyball, alt: 'Một quả bóng đặt trên sàn sân bóng chuyền trong nhà.' },
    options: ['くつ', 'いす', 'ボール'],
    optionsLang: 'ja',
    correctOption: 2,
  },
  {
    id: 'kanji-mountain',
    skill: 'kanji',
    prompt: 'Bạn có nhớ nghĩa của chữ Kanji này không?',
    japanese: '山',
    options: ['Sông', 'Núi', 'Biển'],
    correctOption: 1,
  },
  {
    id: 'read-book',
    skill: 'sentence',
    prompt: 'Câu tiếng Nhật dưới đây nói về việc gì?',
    japanese: 'この本を読みます。',
    image: { src: classroom, alt: 'Một quyển sách đang mở trên bàn học trong lớp.' },
    options: ['Đọc quyển sách này', 'Mua quyển sách này', 'Mượn quyển sách này'],
    correctOption: 0,
  },
  {
    id: 'wake-up',
    skill: 'sentence',
    prompt: 'Bạn hiểu câu này thế nào?',
    japanese: '毎朝、七時に起きます。',
    options: ['Đi ngủ lúc bảy giờ mỗi tối', 'Thức dậy lúc sáu giờ mỗi sáng', 'Thức dậy lúc bảy giờ mỗi sáng'],
    correctOption: 2,
  },
]
