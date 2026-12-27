import ame from './art/ame.webp'
import densha from './art/densha.webp'
import hana from './art/hana.webp'
import hikouki from './art/hikouki.webp'
import hoshii from './art/hoshii.webp'
import inu from './art/inu.webp'
import jisho from './art/jisho.webp'
import jitensha from './art/jitensha.webp'
import kaban from './art/kaban.webp'
import kasa from './art/kasa.webp'
import kutsu from './art/kutsu.webp'
import nagara from './art/nagara.webp'
import neko from './art/neko.webp'
import reizouko from './art/reizouko.webp'
import sakana from './art/sakana.webp'
import shieki from './art/shieki.webp'
import shinbun from './art/shinbun.webp'
import souda from './art/souda.webp'
import sugiru from './art/sugiru.webp'
import tabakari from './art/tabakari.webp'
import tamago from './art/tamago.webp'
import tearu from './art/tearu.webp'
import teiru from './art/teiru.webp'
import tekara from './art/tekara.webp'
import teoku from './art/teoku.webp'
import teshimau from './art/teshimau.webp'
import tokei from './art/tokei.webp'
import tokoro from './art/tokoro.webp'
import tsukue from './art/tsukue.webp'
import ukemi from './art/ukemi.webp'
import umi from './art/umi.webp'
import yama from './art/yama.webp'
import yasui from './art/yasui.webp'
import yuki from './art/yuki.webp'

/** Pictures by word, or by grammar card. */
export const art: Record<string, string | undefined> = {
  猫: neko, 犬: inu, 魚: sakana, 傘: kasa, かばん: kaban, 自転車: jitensha,
  花: hana, 時計: tokei, 机: tsukue, 冷蔵庫: reizouko, 卵: tamago, 靴: kutsu,
  海: umi, 山: yama, 雨: ame, 雪: yuki, 電車: densha, 飛行機: hikouki, 辞書: jisho, 新聞: shinbun,
  '〜がほしい': hoshii, '〜ている': teiru, '〜てから': tekara, '〜ながら': nagara,
  '〜てある': tearu, '〜ておく': teoku, '〜てしまう／〜ちゃう': teshimau, '〜すぎる': sugiru,
  '〜そうだ（vẻ ngoài）': souda, '〜れる／〜られる（bị động）': ukemi, '〜せる／〜させる': shieki,
  '〜たばかり': tabakari, '〜ところだ': tokoro, '〜やすい／〜にくい': yasui,
}
