import type { Pair } from '@/features/path/outline'
import type { Ruby } from '@/shared/ruby'
import type { DishId } from './dishes'

export const guestNames = ['kappa', 'kitsune', 'tanuki', 'nekomata', 'yukionna', 'karakasa', 'oni', 'zashiki'] as const
export type GuestName = typeof guestNames[number]

interface Guest {
  name: Ruby
  title: Pair
  tale: Pair
  likes: DishId[]
  hello: Ruby
  thanks: Ruby
  thanksMeaning: Pair
  /** The voice of the recordings. Its terms ask for this exact credit. */
  voice: { name: string; terms: string }
}

export const guests: Record<GuestName, Guest> = {
  kappa: {
    name: '[河童|かっぱ]', title: ['Kappa', 'Kappa'], likes: ['kyuuri'],
    tale: ['Sống dưới sông, đội một đĩa nước trên đầu và mê dưa chuột. Vì thế sushi cuộn dưa chuột gọi là kappamaki.',
      'Lives in rivers, carries a dish of water on its head and loves cucumbers. That is why cucumber sushi rolls are called kappamaki.'],
    hello: 'こんばんは。[川|かわ]から[来|き]ました。', thanks: 'おいしい！[川|かわ]に[持|も]って[帰|かえ]ります。', thanksMeaning: ['Ngon quá! Tôi mang về sông đây.', 'Delicious! I’ll take it back to the river.'],
    voice: { name: 'VOICEVOX:ずんだもん', terms: 'https://zunko.jp/con_ongen_kiyaku.html' },
  },
  kitsune: {
    name: '[狐|きつね]', title: ['Hồ ly', 'Fox spirit'], likes: ['aburaage'],
    tale: ['Sứ giả của thần lúa Inari, giỏi biến hình và thích đậu phụ chiên. Mì udon có đậu phụ chiên gọi là kitsune udon.',
      'Messenger of the rice god Inari, a shape-shifter that loves fried tofu. Udon topped with fried tofu is called kitsune udon.'],
    hello: 'こんばんは。いい[月|つき]ですね。', thanks: 'ありがとう。[山|やま]に[持|も]って[帰|かえ]ります。', thanksMeaning: ['Cảm ơn. Tôi mang về núi đây.', 'Thank you. I’ll take it back to the mountain.'],
    voice: { name: 'VOICEVOX:東北イタコ', terms: 'https://zunko.jp/con_ongen_kiyaku.html' },
  },
  tanuki: {
    name: '[狸|たぬき]', title: ['Tanuki', 'Tanuki'], likes: ['dango'],
    tale: ['Đặt chiếc lá lên đầu để biến hình và hay vỗ bụng dưới trăng. Tượng tanuki đứng trước quán ăn để mời khách may mắn.',
      'Puts a leaf on its head to change shape and drums on its belly under the moon. Its statue stands outside restaurants for good luck.'],
    hello: 'お[腹|なか]が[空|す]きました。', thanks: 'ごちそうさま！お[腹|なか]がいっぱいです。', thanksMeaning: ['Cảm ơn vì bữa ăn! Tôi no quá.', 'Thanks for the meal! I’m full.'],
    voice: { name: 'VOICEVOX:あんこもん', terms: 'https://zunko.jp/con_ongen_kiyaku.html' },
  },
  nekomata: {
    name: '[猫又|ねこまた]', title: ['Mèo hai đuôi', 'Two-tailed cat'], likes: ['sakana'],
    tale: ['Người xưa kể rằng mèo sống thật lâu thì đuôi tách làm hai và biết nói tiếng người.',
      'Old tales say that when a cat lives long enough, its tail splits in two and it learns to speak.'],
    hello: 'いい[匂|にお]いですね。', thanks: 'おいしかったです。また[来|き]ます。', thanksMeaning: ['Ngon lắm. Tôi sẽ lại đến.', 'That was delicious. I’ll come again.'],
    voice: { name: 'VOICEVOX:四国めたん', terms: 'https://zunko.jp/con_ongen_kiyaku.html' },
  },
  yukionna: {
    name: '[雪女|ゆきおんな]', title: ['Nàng tuyết', 'Snow woman'], likes: ['kakigoori-red', 'kakigoori-blue', 'kakigoori-green'],
    tale: ['Hiện ra trong đêm tuyết với bộ kimono trắng và hơi thở lạnh như băng.',
      'Appears on snowy nights in a white kimono, with a breath as cold as ice.'],
    hello: '[今夜|こんや]は[少|すこ]し[暑|あつ]いですね。', thanks: 'ありがとう。[雪|ゆき]の[日|ひ]にまた[来|き]ます。', thanksMeaning: ['Cảm ơn. Ngày tuyết rơi tôi sẽ lại đến.', 'Thank you. I’ll come again on a snowy day.'],
    voice: { name: 'VOICEVOX:WhiteCUL', terms: 'https://www.whitecul.net/guideline' },
  },
  karakasa: {
    name: 'から[傘|かさ]お[化|ば]け', title: ['Ma ô giấy', 'Umbrella ghost'], likes: ['tea-hot', 'tea-cold'],
    tale: ['Chiếc ô giấy bị bỏ quên trăm năm thì có hồn, thêm một con mắt và cái lưỡi dài để trêu người.',
      'A paper umbrella forgotten for a hundred years gains a soul, one eye and a long tongue, and teases people.'],
    hello: '[雨|あめ]がやみましたね。', thanks: 'ありがとう！[雨|あめ]の[日|ひ]に[会|あ]いましょう。', thanksMeaning: ['Cảm ơn! Hẹn gặp vào ngày mưa.', 'Thank you! See you on a rainy day.'],
    voice: { name: 'VOICEVOX:満別花丸', terms: 'https://100hanamaru.wixsite.com/manbetsu-hanamaru/rule' },
  },
  oni: {
    name: '[鬼|おに]', title: ['Quỷ Oni', 'Oni'], likes: ['yakitori'],
    tale: ['Có sừng, khoẻ và ồn ào. Đêm Setsubun tháng Hai, mọi nhà ném đậu và hô “Quỷ ra ngoài, phúc vào nhà!”.',
      'Horned, strong and loud. On Setsubun in February, families throw beans and shout “Demons out, luck in!”'],
    hello: 'こんばんは。[怖|こわ]くないですよ。', thanks: 'うまい！[元気|げんき]が[出|で]ました。', thanksMeaning: ['Ngon! Tôi khoẻ hẳn ra.', 'So good! That gave me energy.'],
    voice: { name: 'VOICEVOX:†聖騎士 紅桜†', terms: 'https://commons.nicovideo.jp/material/nc296132' },
  },
  zashiki: {
    name: '[座敷童|ざしきわらし]', title: ['Bé giữ nhà', 'House child'], likes: ['taiyaki'],
    tale: ['Đứa trẻ sống trong nhà cổ và thích đùa. Nhà nào có em ở thì làm ăn phát đạt.',
      'A playful child that lives in old houses. A home with one of them prospers.'],
    hello: 'こんばんは。[遊|あそ]びに[来|き]ました。', thanks: 'ありがとう。このお[店|みせ]にいいことがありますよ。', thanksMeaning: ['Cảm ơn. Quán này sẽ gặp chuyện vui đấy.', 'Thank you. Something good will come to this stall.'],
    voice: { name: 'VOICEVOX:東北きりたん', terms: 'https://zunko.jp/con_ongen_kiyaku.html' },
  },
}
