import type { Pair } from '@/features/path/outline'
import type { Ruby } from '@/shared/ruby'

/** Who spoke the recordings, as their terms ask to be named. */
interface Voice { name: string; terms: string }
interface Character { name: Ruby; role: Pair; voice: Voice }

export const personIds = ['clerk', 'florist', 'student', 'granny', 'officer', 'attendant', 'dango', 'masks', 'chef', 'friend', 'patrol', 'tanaka', 'boss', 'guard', 'kiosk', 'grandpa', 'keeper', 'tea', 'kid', 'camera', 'monk'] as const
export type PersonId = typeof personIds[number]
export const cast: Record<PersonId, Character> = {
  clerk: { name: '[店員|てんいん]さん', role: ['Nhân viên cửa hàng tiện lợi', 'Convenience store clerk'], voice: { name: 'VOICEVOX:玄野武宏', terms: 'https://www.virvoxproject.com/voicevox%E3%81%AE%E5%88%A9%E7%94%A8%E8%A6%8F%E7%B4%84' } },
  florist: { name: '[花屋|はなや]さん', role: ['Chủ tiệm hoa', 'Florist'], voice: { name: 'VOICEVOX:冥鳴ひまり', terms: 'https://www.meimeihimari.com/terms-of-use' } },
  student: { name: 'ゆいちゃん', role: ['Bạn cùng lớp', 'Classmate'], voice: { name: 'VOICEVOX:雨晴はう', terms: 'https://amehau.com/?page_id=225' } },
  granny: { name: 'おばあさん', role: ['Bà cụ đang tìm nhà ga', 'An elderly lady looking for the station'], voice: { name: 'VOICEVOX:九州そら', terms: 'https://zunko.jp/con_ongen_kiyaku.html' } },
  officer: { name: 'お[巡|まわ]りさん', role: ['Cảnh sát khu phố', 'Neighborhood police officer'], voice: { name: 'VOICEVOX:雀松朱司', terms: 'https://www.virvoxproject.com/voicevox%E3%81%AE%E5%88%A9%E7%94%A8%E8%A6%8F%E7%B4%84' } },
  attendant: { name: '[駅員|えきいん]さん', role: ['Nhân viên nhà ga', 'Station attendant'], voice: { name: 'VOICEVOX:東北ずん子', terms: 'https://zunko.jp/con_ongen_kiyaku.html' } },
  dango: { name: 'だんご[屋|や]さん', role: ['Cô bán dango', 'Dango seller'], voice: { name: 'VOICEVOX:春日部つむぎ', terms: 'https://tsumugi-official.studio.site/rule' } },
  masks: { name: 'お[面屋|めんや]さん', role: ['Anh bán mặt nạ', 'Mask seller'], voice: { name: 'VOICEVOX:剣崎雌雄', terms: 'https://frontier.creatia.cc/fanclubs/413/posts/4507' } },
  chef: { name: '[大将|たいしょう]', role: ['Chủ quán ramen', 'Ramen cook'], voice: { name: 'VOICEVOX:青山龍星', terms: 'https://www.virvoxproject.com/voicevox%E3%81%AE%E5%88%A9%E7%94%A8%E8%A6%8F%E7%B4%84' } },
  friend: { name: 'あおいさん', role: ['Bạn cùng trường đi hội', 'Schoolmate at the festival'], voice: { name: 'VOICEVOX:波音リツ', terms: 'https://www.canon-voice.com/terms' } },
  patrol: { name: 'お[巡|まわ]りさん', role: ['Cảnh sát trực lễ hội', 'Police officer on festival duty'], voice: { name: 'VOICEVOX:黒沢冴白', terms: 'https://www.virvoxproject.com/voicevox%E3%81%AE%E5%88%A9%E7%94%A8%E8%A6%8F%E7%B4%84' } },
  tanaka: { name: '[田中|たなか]さん', role: ['Đồng nghiệp', 'Colleague'], voice: { name: 'VOICEVOX:離途', terms: 'https://litmus9.com/#/voicebank#rules' } },
  boss: { name: '[鈴木課長|すずきかちょう]', role: ['Trưởng phòng', 'Your manager'], voice: { name: 'VOICEVOX:中部つるぎ', terms: 'https://zunko.jp/con_ongen_kiyaku.html' } },
  guard: { name: '[駅員|えきいん]さん', role: ['Nhân viên trực sân ga', 'Platform attendant'], voice: { name: 'VOICEVOX:麒ヶ島宗麟', terms: 'https://www.virvoxproject.com/voicevox%E3%81%AE%E5%88%A9%E7%94%A8%E8%A6%8F%E7%B4%84' } },
  kiosk: { name: '[売店|ばいてん]の[人|ひと]', role: ['Người bán ở quầy sân ga', 'Kiosk seller'], voice: { name: 'VOICEVOX:猫使アル', terms: 'https://nekotukarb.wixsite.com/nekonohako/%E5%88%A9%E7%94%A8%E8%A6%8F%E7%B4%84' } },
  grandpa: { name: 'おじいさん', role: ['Ông cụ đi thăm cháu', 'An elderly man visiting his grandchild'], voice: { name: 'VOICEVOX:ちび式じい', terms: 'https://docs.google.com/presentation/d/1AcD8zXkfzKFf2ertHwWRwJuQXjNnijMxhz7AJzEkaI4' } },
  keeper: { name: '[庭師|にわし]さん', role: ['Ông quét vườn', 'Gardener'], voice: { name: 'VOICEVOX Nemo 男声3', terms: 'https://voicevox.hiroshiba.jp/nemo/term/' } },
  tea: { name: 'お[茶屋|ちゃや]さん', role: ['Người bán ở quán trà', 'Tea house keeper'], voice: { name: 'VOICEVOX Nemo 女声1', terms: 'https://voicevox.hiroshiba.jp/nemo/term/' } },
  kid: { name: '[男|おとこ]の[子|こ]', role: ['Cậu bé đi ngắm lá', 'Little boy on a day out'], voice: { name: 'VOICEVOX:春歌ナナ', terms: 'https://nanahira.jp/haruka_nana/guideline.html' } },
  camera: { name: 'カメラの[人|ひと]', role: ['Khách đi chụp ảnh', 'Visitor with a camera'], voice: { name: 'VOICEVOX Nemo 女声4', terms: 'https://voicevox.hiroshiba.jp/nemo/term/' } },
  monk: { name: 'お[坊|ぼう]さん', role: ['Nhà sư', 'Monk'], voice: { name: 'VOICEVOX Nemo 男声2', terms: 'https://voicevox.hiroshiba.jp/nemo/term/' } },
}

/** The learner answers in a voice that fits their character. */
export type PlayerId = 'girl' | 'boy'
export const players: Record<PlayerId, { title: Pair; mark: string; voice: Voice }> = {
  girl: { title: ['Bạn, khi chọn nhân vật nữ', 'You, as a girl character'], mark: '私', voice: { name: 'VOICEVOX:小夜/SAYO', terms: 'https://316soramegu.wixsite.com/sayo-official/guideline' } },
  boy: { title: ['Bạn, khi chọn nhân vật nam', 'You, as a boy character'], mark: '僕', voice: { name: 'VOICEVOX:白上虎太郎', terms: 'https://www.virvoxproject.com/voicevox%E3%81%AE%E5%88%A9%E7%94%A8%E8%A6%8F%E7%B4%84' } },
}
