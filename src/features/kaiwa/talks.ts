import type { Pair } from '@/features/path/outline'
import type { Word } from '@/features/path/content/kit'
import type { Ruby } from '@/shared/ruby'

export const personIds = ['clerk', 'florist', 'student', 'granny', 'officer', 'attendant'] as const
export type PersonId = typeof personIds[number]
export type Manner = 'rest' | 'serve' | 'talk' | 'guide' | 'agree' | 'puzzled' | 'hello'

interface Line { ja: Ruby; meaning: Pair }
/** Who spoke the recordings, as their terms ask to be named. */
interface Voice { name: string; terms: string }
/** 2 sounds natural, 1 is understood but off, 0 says something else. */
export type Fit = 0 | 1 | 2
export interface Choice extends Line { fit: Fit; why: Pair }
export interface Turn { say?: Line; manner?: Manner; ask: Pair; choices: Choice[] }
export interface Talk {
  name: Ruby
  role: Pair
  voice: Voice
  level: 5 | 4
  task: Pair
  turns: Turn[]
  end: Line
  /** Phrases worth remembering. */
  keep: [Ruby, Pair][]
  /** From the talk, as the catalog writes them. */
  cards: { words: Word[]; points: [pattern: string, level: 5 | 4][] }
  /** Something to do in the street with what was heard. */
  errand?: { task: Pair; action: Pair; done: Pair }
}

/** The learner answers in a voice that fits their character. */
export type PlayerId = 'girl' | 'boy'
export const players: Record<PlayerId, { title: Pair; mark: string; voice: Voice }> = {
  girl: { title: ['Bạn, khi chọn nhân vật nữ', 'You, as a girl character'], mark: '私', voice: { name: 'VOICEVOX:小夜/SAYO', terms: 'https://316soramegu.wixsite.com/sayo-official/guideline' } },
  boy: { title: ['Bạn, khi chọn nhân vật nam', 'You, as a boy character'], mark: '僕', voice: { name: 'VOICEVOX:白上虎太郎', terms: 'https://www.virvoxproject.com/voicevox%E3%81%AE%E5%88%A9%E7%94%A8%E8%A6%8F%E7%B4%84' } },
}

export const talks: Record<PersonId, Talk> = {
  clerk: {
    name: '[店員|てんいん]さん', role: ['Nhân viên cửa hàng tiện lợi', 'Convenience store clerk'], level: 5,
    voice: { name: 'VOICEVOX:玄野武宏', terms: 'https://www.virvoxproject.com/voicevox%E3%81%AE%E5%88%A9%E7%94%A8%E8%A6%8F%E7%B4%84' },
    task: ['Mua hai nắm cơm cá hồi', 'Buy two salmon rice balls'],
    turns: [
      {
        say: { ja: 'いらっしゃいませ！[新発売|しんはつばい]のおにぎり、いかがですか。', meaning: ['Xin mời! Cơm nắm mới ra, bạn dùng thử không ạ?', 'Welcome! Would you like to try our new rice balls?'] },
        ask: ['Bạn muốn biết có những vị nào.', 'You want to know which flavors there are.'],
        choices: [
          { ja: 'どんな[味|あじ]がありますか。', meaning: ['Có những vị nào ạ?', 'What flavors do you have?'], fit: 2, why: ['「どんな＋danh từ」 dùng để hỏi loại, kiểu. Câu này lịch sự và đúng lúc.', '「どんな + noun」 asks what kind. The sentence is polite and fits the moment.'] },
          { ja: 'おにぎり、[何|なに]？', meaning: ['Cơm nắm, gì?', 'Rice balls, what?'], fit: 1, why: ['Người nghe đoán được nhưng câu cụt. Với nhân viên nên nói đủ: 「どんな味がありますか」.', 'The clerk can guess, but it is cut short. Say the whole sentence: 「どんな味がありますか」.'] },
          { ja: 'はい、[私|わたし]はおにぎりです。', meaning: ['Vâng, phần tôi là cơm nắm.', 'Yes, a rice ball for me.'], fit: 0, why: ['Người Nhật có nói vậy khi chọn món, nhưng câu này không hỏi về vị. Hỏi loại nào thì dùng 「どんな」.', 'People do say this when they order, but it does not ask about flavors. To ask what kind, use 「どんな」.'] },
        ],
      },
      {
        say: { ja: '[鮭|さけ]と[梅|うめ]がございます。どちらになさいますか。', meaning: ['Có cá hồi và mơ muối ạ. Bạn chọn loại nào?', 'We have salmon and pickled plum. Which would you like?'] },
        ask: ['Lấy hai nắm vị cá hồi.', 'Take two with salmon.'],
        choices: [
          { ja: '[鮭|さけ]を[二|ふた]つください。', meaning: ['Cho tôi hai cái cá hồi.', 'Two salmon ones, please.'], fit: 2, why: ['Đúng mẫu mua hàng: món ＋を＋ số lượng ＋ください.', 'The pattern for buying: item + を + number + ください.'] },
          { ja: '[鮭|さけ]が[二|ふた]つです。', meaning: ['Cá hồi thì hai cái.', 'Two of the salmon.'], fit: 1, why: ['Câu này hợp lúc đọc lại đơn hơn. Khi gọi mua, 「〜を＋số lượng＋ください」 rõ ý xin lấy hàng hơn.', 'This fits better when you confirm an order. To buy, 「〜を + number + ください」 asks for it clearly.'] },
          { ja: '[鮭|さけ]を[二|ふた]つあげます。', meaning: ['Tôi cho bạn hai cái cá hồi.', 'I will give you two salmon ones.'], fit: 0, why: ['「あげます」 là mình cho người khác. Người mua phải dùng 「ください」.', '「あげます」 means you give something away. A customer says 「ください」.'] },
        ],
      },
      {
        say: { ja: '[二百五十円|にひゃくごじゅうえん]です。[袋|ふくろ]はご[利用|りよう]ですか。', meaning: ['Hết 250 yên ạ. Bạn có dùng túi không?', 'That is 250 yen. Would you like a bag?'] }, manner: 'serve',
        ask: ['Bạn không cần túi.', 'You do not need a bag.'],
        choices: [
          { ja: 'いえ、そのままで[大丈夫|だいじょうぶ]です。', meaning: ['Không, để vậy được rồi ạ.', 'No, it is fine as it is.'], fit: 2, why: ['Câu người Nhật nói hằng ngày ở quầy. 「そのまま」 là “để nguyên như vậy”.', 'People say this at the counter every day. 「そのまま」 means “just as it is”.'] },
          { ja: 'いいえ、[違|ちが]います。', meaning: ['Không, sai rồi.', 'No, that is wrong.'], fit: 1, why: ['「違います」 dùng khi điều người ta nói không đúng. Từ chối lời mời thì nói 「大丈夫です」.', '「違います」 says that something is not correct. To turn down an offer, say 「大丈夫です」.'] },
          { ja: '[袋|ふくろ]は[嫌|きら]いです。', meaning: ['Tôi ghét túi.', 'I hate bags.'], fit: 0, why: ['Ngữ pháp đúng nhưng nghe rất lạ. Nhân viên chỉ hỏi bạn có cần túi hay không.', 'The grammar is right, but it sounds odd. The clerk only asked whether you need a bag.'] },
        ],
      },
    ],
    end: { ja: 'ありがとうございました。またお[越|こ]しくださいませ。', meaning: ['Cảm ơn bạn. Mời bạn lại đến ạ.', 'Thank you very much. Please come again.'] },
    keep: [['〜を[二|ふた]つください', ['Cho tôi hai cái …', 'Two …, please']], ['そのままで[大丈夫|だいじょうぶ]です', ['Để vậy được rồi ạ', 'It is fine as it is']]],
    cards: { words: [['味', 'あじ', 'vị', 'flavor'], ['袋', 'ふくろ', 'túi', 'bag'], ['二つ', 'ふたつ', 'hai cái', 'two (things)'], ['大丈夫', 'だいじょうぶ', 'ổn, không sao', 'all right']], points: [['〜をください', 5]] },
  },
  florist: {
    name: '[花屋|はなや]さん', role: ['Chủ tiệm hoa', 'Florist'], level: 5,
    voice: { name: 'VOICEVOX:冥鳴ひまり', terms: 'https://www.meimeihimari.com/terms-of-use' },
    task: ['Mua hoa tặng mẹ', 'Buy flowers for your mother'],
    turns: [
      {
        say: { ja: 'いらっしゃいませ。[何|なに]かお[探|さが]しですか。', meaning: ['Chào bạn. Bạn đang tìm gì à?', 'Welcome. Are you looking for something?'] },
        ask: ['Bạn muốn mua hoa tặng mẹ mình.', 'You want to give flowers to your mother.'],
        choices: [
          { ja: '[母|はは]に[花|はな]をあげたいんです。', meaning: ['Tôi muốn tặng hoa cho mẹ.', 'I want to give my mother flowers.'], fit: 2, why: ['「に」 chỉ người nhận. 「〜たいんです」 vừa nói ý muốn vừa giải thích lý do bạn đến.', '「に」 marks the person who receives. 「〜たいんです」 says what you want and explains why you came.'] },
          { ja: 'お[母|かあ]さんに[花|はな]をあげたいです。', meaning: ['Tôi muốn tặng hoa cho mẹ.', 'I want to give Mom flowers.'], fit: 1, why: ['Ai cũng hiểu. Nhưng khi nói về mẹ mình với người ngoài, người Nhật dùng 「母」.', 'Everyone understands. When you talk about your own mother to other people, use 「母」.'] },
          { ja: '[母|はは]に[花|はな]をもらいたいんです。', meaning: ['Tôi muốn được mẹ tặng hoa.', 'I want to get flowers from my mother.'], fit: 0, why: ['「もらう」 là nhận. Câu này đổi chỗ người tặng và người nhận.', '「もらう」 means to receive. This swaps the giver and the receiver.'] },
        ],
      },
      {
        say: { ja: 'いいですね。お[母|かあ]さんは[何色|なにいろ]がお[好|す]きですか。', meaning: ['Hay quá. Mẹ bạn thích màu gì?', 'How nice. What color does your mother like?'] },
        ask: ['Mẹ bạn thích màu hồng.', 'She likes pink.'],
        choices: [
          { ja: 'ピンクが[好|す]きです。', meaning: ['Mẹ tôi thích màu hồng.', 'She likes pink.'], fit: 2, why: ['「好き」 đi với 「が」. Đang nói về mẹ rồi nên bỏ chủ ngữ vẫn rõ.', '「好き」 goes with 「が」. You are already talking about her, so the subject can be left out.'] },
          { ja: 'ピンクに[好|す]きです。', meaning: ['(sai trợ từ) Thích màu hồng.', '(wrong particle) Likes pink.'], fit: 1, why: ['Người nghe vẫn hiểu, nhưng thứ mình thích phải đi với 「が」, không phải 「に」.', 'It is understood, but the thing you like takes 「が」, not 「に」.'] },
          { ja: 'はい、お[好|す]きです。', meaning: ['Vâng, thích ạ.', 'Yes, she does.'], fit: 0, why: ['Người ta hỏi “màu nào” nên đáp “vâng” là lạc câu hỏi. 「お好き」 cũng không dùng cho người nhà mình.', 'The question is “which color”, so “yes” does not answer it. 「お好き」 is also not for your own family.'] },
        ],
      },
      {
        say: { ja: 'では、こちらの[花束|はなたば]はいかがですか。[千円|せんえん]です。', meaning: ['Vậy bó hoa này thì sao ạ? 1.000 yên.', 'Then how about this bouquet? It is 1,000 yen.'] }, manner: 'guide',
        ask: ['Bạn ưng rồi, lấy bó đó.', 'You like it. Take it.'],
        choices: [
          { ja: 'きれいですね。それをください。', meaning: ['Đẹp quá. Cho tôi bó đó.', 'It is beautiful. I will take it.'], fit: 2, why: ['Khen một câu rồi mua rất tự nhiên. Vật ở gần người bán nên dùng 「それ」.', 'A short compliment before buying sounds natural. The bouquet is near the florist, so it is 「それ」.'] },
          { ja: 'それ。', meaning: ['Cái đó.', 'That.'], fit: 1, why: ['Hiểu được nhưng cộc lốc. Thêm 「をください」 là đủ lịch sự.', 'It is understood, but blunt. Adding 「をください」 makes it polite.'] },
          { ja: 'いえ、[結構|けっこう]です。', meaning: ['Không, thôi ạ.', 'No, thank you.'], fit: 0, why: ['「結構」 nghĩa là “tốt”, nhưng 「いえ、結構です」 lại là lời từ chối. Bạn đang muốn mua mà.', '「結構」 means “fine”, yet 「いえ、結構です」 turns the offer down. You wanted to buy it.'] },
        ],
      },
    ],
    end: { ja: 'ありがとうございます。お[母|かあ]さん、きっと[喜|よろこ]びますよ。', meaning: ['Cảm ơn bạn. Mẹ bạn chắc chắn sẽ vui lắm.', 'Thank you. Your mother will surely be happy.'] },
    keep: [['〜に〜をあげたいんです', ['Tôi muốn tặng … cho …', 'I want to give … to …']], ['それをください', ['Cho tôi cái đó', 'I will take that one']]],
    cards: { words: [['花', 'はな', 'hoa', 'flower'], ['色', 'いろ', 'màu', 'color'], ['探す', 'さがす', 'tìm', 'to look for'], ['喜ぶ', 'よろこぶ', 'vui mừng', 'to be pleased']], points: [['〜たい', 5], ['〜んです／〜のです', 4]] },
  },
  student: {
    name: 'ゆいちゃん', role: ['Bạn cùng lớp', 'Classmate'], level: 4,
    voice: { name: 'VOICEVOX:雨晴はう', terms: 'https://amehau.com/?page_id=225' },
    task: ['Hẹn Yui đi xem phim', 'Plan a movie with Yui'],
    turns: [
      {
        say: { ja: 'あ、[久|ひさ]しぶり！[元気|げんき]だった？', meaning: ['A, lâu quá không gặp! Cậu khỏe không?', 'Oh, long time no see! How have you been?'] }, manner: 'hello',
        ask: ['Bạn thân hỏi thăm. Đáp lại thật thoải mái.', 'A close friend asks how you are. Answer casually.'],
        choices: [
          { ja: 'うん、[元気|げんき]だよ。ゆいは？', meaning: ['Ừ, tớ khỏe. Yui thì sao?', 'Yeah, I am good. And you?'], fit: 2, why: ['Bạn bè dùng thể thường. Hỏi ngược lại 「〜は？」 giúp câu chuyện tiếp tục.', 'Friends use plain forms. Asking back with 「〜は？」 keeps the talk going.'] },
          { ja: 'はい、[元気|げんき]でございます。', meaning: ['Vâng, tôi vẫn khỏe ạ.', 'Yes, I am quite well, thank you.'], fit: 1, why: ['Đúng nghĩa nhưng quá trang trọng. Nói vậy với bạn thân nghe xa cách.', 'The meaning is right, but it is far too formal and sounds distant to a friend.'] },
          { ja: 'うん、[元気|げんき]をください。', meaning: ['Ừ, cho tớ xin sức khỏe.', 'Yeah, give me energy.'], fit: 0, why: ['「ください」 là xin một thứ gì đó. Trả lời thăm hỏi chỉ cần 「元気だよ」.', '「ください」 asks for something. To answer a greeting, 「元気だよ」 is enough.'] },
        ],
      },
      {
        say: { ja: 'ねえ、[土曜日|どようび]、[一緒|いっしょ]に[映画|えいが]を[見|み]に[行|い]かない？', meaning: ['Này, thứ bảy đi xem phim với tớ không?', 'Hey, do you want to go see a movie on Saturday?'] },
        ask: ['Thứ bảy bạn bận. Từ chối khéo rồi đề nghị chủ nhật.', 'You are busy on Saturday. Decline gently and suggest Sunday.'],
        choices: [
          { ja: 'ごめん、[土曜日|どようび]はちょっと…。[日曜日|にちようび]はどう？', meaning: ['Xin lỗi, thứ bảy thì hơi kẹt… Chủ nhật thì sao?', 'Sorry, Saturday is a bit… How about Sunday?'], fit: 2, why: ['Bỏ lửng 「ちょっと…」 là cách từ chối nhẹ nhàng. Đề nghị ngày khác cho thấy bạn vẫn muốn đi.', 'Trailing off with 「ちょっと…」 is a gentle no. Offering another day shows that you still want to go.'] },
          { ja: '[土曜日|どようび]は[行|い]かない。[日曜日|にちようび]にして。', meaning: ['Thứ bảy tớ không đi. Đổi sang chủ nhật đi.', 'I am not going on Saturday. Make it Sunday.'], fit: 1, why: ['Đủ ý nhưng nghe như ra lệnh. Mở đầu bằng 「ごめん」 và hỏi ý bạn bằng 「〜はどう？」 thì dễ nghe hơn.', 'Everything is there, but it sounds like an order. Start with 「ごめん」 and ask with 「〜はどう？」.'] },
          { ja: 'うん、[土曜日|どようび]に[行|い]こう。', meaning: ['Ừ, thứ bảy đi nhé.', 'Yeah, let us go on Saturday.'], fit: 0, why: ['Câu rất tự nhiên, nhưng bạn vừa nhận lời đúng ngày mình bận.', 'It sounds natural, but you have just agreed to the day you are busy.'] },
        ],
      },
      {
        say: { ja: '[日曜日|にちようび]？いいよ！じゃあ、[何時|なんじ]にする？', meaning: ['Chủ nhật à? Được chứ! Vậy mấy giờ?', 'Sunday? Sure! So, what time?'] },
        ask: ['Hẹn mười giờ, trước nhà ga.', 'Meet at ten, in front of the station.'],
        choices: [
          { ja: '[十時|じゅうじ]に[駅|えき]の[前|まえ]で[会|あ]おう。', meaning: ['Mười giờ gặp nhau trước ga nhé.', 'Let us meet at ten in front of the station.'], fit: 2, why: ['「に」 cho giờ giấc, 「で」 cho nơi diễn ra. 「会おう」 là rủ bạn bè.', '「に」 marks the time and 「で」 the place where it happens. 「会おう」 invites a friend.'] },
          { ja: '[十時|じゅうじ]で[駅|えき]の[前|まえ]に[会|あ]おう。', meaning: ['(sai trợ từ) Mười giờ gặp trước ga.', '(wrong particles) Meet at ten in front of the station.'], fit: 1, why: ['Yui đoán được, nhưng hai trợ từ bị đổi chỗ: giờ đi với 「に」, nơi gặp đi với 「で」.', 'Yui can guess, but the particles are swapped: 「に」 for the time, 「で」 for the place.'] },
          { ja: '[十時|じゅうじ]に[駅|えき]の[前|まえ]で[会|あ]ったよ。', meaning: ['Tớ đã gặp lúc mười giờ trước ga.', 'We met at ten in front of the station.'], fit: 0, why: ['「会った」 là quá khứ. Hẹn nhau thì dùng thể ý chí 「会おう」.', '「会った」 is in the past. To make a plan, use 「会おう」.'] },
        ],
      },
    ],
    end: { ja: 'オッケー！[楽|たの]しみにしてるね。', meaning: ['OK! Tớ mong đến hôm đó lắm.', 'Okay! I am looking forward to it.'] },
    keep: [['〜はちょっと…', ['… thì hơi kẹt (từ chối khéo)', '… is a bit difficult (a gentle no)']], ['〜に〜で[会|あ]おう', ['Gặp nhau lúc … ở … nhé', 'Let us meet at … in …']]],
    cards: { words: [['映画', 'えいが', 'phim', 'movie'], ['会う', 'あう', 'gặp', 'to meet'], ['土曜日', 'どようび', 'thứ Bảy', 'Saturday'], ['日曜日', 'にちようび', 'Chủ nhật', 'Sunday'], ['楽しみ', 'たのしみ', 'niềm mong đợi', 'something to look forward to']], points: [['〜おう／〜よう', 4]] },
  },
  granny: {
    name: 'おばあさん', role: ['Bà cụ đang tìm nhà ga', 'An elderly lady looking for the station'], level: 4,
    voice: { name: 'VOICEVOX:九州そら', terms: 'https://zunko.jp/con_ongen_kiyaku.html' },
    task: ['Chỉ đường cho bà cụ', 'Give an elderly lady directions'],
    turns: [
      {
        say: { ja: 'あのう、すみません。ひばり[駅|えき]へはどう[行|い]けばいいですか。', meaning: ['À, xin lỗi cháu. Tới ga Hibari thì đi thế nào?', 'Um, excuse me. How do I get to Hibari Station?'] },
        ask: ['Nhìn về cuối phố rồi chỉ đường cho bà.', 'Look to the end of the street, then give directions.'],
        choices: [
          { ja: 'まっすぐ[行|い]って、[横断歩道|おうだんほどう]を[渡|わた]ってください。', meaning: ['Bà đi thẳng rồi sang đường ở vạch kẻ ạ.', 'Go straight and cross at the crosswalk.'], fit: 2, why: ['Nối hai bước bằng thể て, kết thúc bằng 「てください」. Rõ ràng và lịch sự.', 'The て-form joins two steps, and 「てください」 ends the sentence. Clear and polite.'] },
          { ja: 'まっすぐ[行|い]って、[橋|はし]を[渡|わた]ってください。', meaning: ['Bà đi thẳng rồi qua cầu ạ.', 'Go straight and cross the bridge.'], fit: 0, why: ['Câu đúng ngữ pháp, nhưng ở đây không có cây cầu nào. Trước ga là vạch sang đường: 「横断歩道」.', 'The grammar is right, but there is no bridge here. In front of the station is a crosswalk: 「横断歩道」.'] },
          { ja: 'まっすぐ[行|い]け。', meaning: ['Đi thẳng!', 'Go straight!'], fit: 1, why: ['Hướng thì đúng, nhưng 「行け」 là mệnh lệnh, rất thô với người lớn tuổi. Câu cũng thiếu bước sang đường.', 'The direction is right, but 「行け」 is a command and very rude to an older person. It also leaves out the crosswalk.'] },
        ],
      },
      {
        say: { ja: 'ご[親切|しんせつ]に、どうもありがとう。', meaning: ['Cháu tốt bụng quá, cảm ơn cháu.', 'How kind of you. Thank you very much.'] }, manner: 'agree',
        ask: ['Chào bà.', 'Say goodbye.'],
        choices: [
          { ja: 'いいえ。お[気|き]をつけて。', meaning: ['Không có gì ạ. Bà đi cẩn thận.', 'Not at all. Take care.'], fit: 2, why: ['Ngắn gọn và ấm áp. 「お気をつけて」 là lời chào người sắp đi.', 'Short and warm. 「お気をつけて」 is for someone who is about to leave.'] },
          { ja: 'ご[苦労様|くろうさま]でした。', meaning: ['Vất vả cho bà rồi.', 'Good work today.'], fit: 0, why: ['Câu này người trên nói với người dưới sau khi xong việc, không dùng với người lớn tuổi.', 'A superior says this to staff after work. Do not use it with an older person.'] },
          { ja: 'おやすみなさい。', meaning: ['Chúc ngủ ngon.', 'Good night.'], fit: 0, why: ['Chỉ dùng trước khi đi ngủ hoặc khi chia tay lúc khuya. Bây giờ đang là ban ngày.', 'This is for bedtime or for parting late at night. It is daytime now.'] },
        ],
      },
    ],
    end: { ja: 'では、[行|い]ってみますね。', meaning: ['Vậy bà đi thử nhé.', 'Then I will go that way.'] },
    keep: [['まっすぐ[行|い]って、〜を[渡|わた]る', ['Đi thẳng rồi băng qua …', 'Go straight and cross …']], ['お[気|き]をつけて', ['Đi cẩn thận nhé', 'Take care on your way']]],
    cards: { words: [['まっすぐ', 'まっすぐ', 'đi thẳng', 'straight'], ['渡る', 'わたる', 'băng qua', 'to cross'], ['橋', 'はし', 'cầu', 'bridge'], ['駅', 'えき', 'nhà ga', 'station']], points: [['〜てください', 5], ['〜ば', 4], ['〜てみる', 4]] },
  },
  officer: {
    name: 'お[巡|まわ]りさん', role: ['Cảnh sát khu phố', 'Neighborhood police officer'], level: 4,
    voice: { name: 'VOICEVOX:雀松朱司', terms: 'https://www.virvoxproject.com/voicevox%E3%81%AE%E5%88%A9%E7%94%A8%E8%A6%8F%E7%B4%84' },
    task: ['Hỏi chỗ gửi thư', 'Ask where to post a letter'],
    turns: [
      {
        ask: ['Bạn cần gửi thư nhưng không thấy hòm thư. Mở lời với cảnh sát.', 'You have a letter to send but cannot see a postbox. Speak to the officer.'],
        choices: [
          { ja: 'すみません、この[近|ちか]くにポストはありますか。', meaning: ['Xin lỗi, gần đây có hòm thư không ạ?', 'Excuse me, is there a postbox near here?'], fit: 2, why: ['「すみません」 để gọi người lạ. Đồ vật dùng 「あります」.', '「すみません」 gets a stranger’s attention. Things take 「あります」.'] },
          { ja: 'すみません、この[近|ちか]くにポストはいますか。', meaning: ['(sai động từ) Gần đây có hòm thư không?', '(wrong verb) Is there a postbox near here?'], fit: 1, why: ['「います」 dành cho người và con vật. Hòm thư là đồ vật nên dùng 「あります」.', '「います」 is for people and animals. A postbox is a thing, so use 「あります」.'] },
          { ja: 'ねえ、ポストどこ？', meaning: ['Này, hòm thư đâu?', 'Hey, where is the postbox?'], fit: 1, why: ['Chỉ nói với bạn thân. Với người lạ, mở đầu bằng 「すみません」 và dùng 「です・ます」.', 'Only for close friends. With strangers, start with 「すみません」 and use 「です・ます」.'] },
        ],
      },
      {
        say: { ja: 'ありますよ。[花屋|はなや]と[薬屋|くすりや]の[間|あいだ]です。[赤|あか]いからすぐ[分|わ]かりますよ。', meaning: ['Có chứ. Ở giữa tiệm hoa và hiệu thuốc. Nó màu đỏ nên thấy ngay thôi.', 'Yes, there is. It is between the florist and the pharmacy. It is red, so you will see it at once.'] }, manner: 'guide',
        ask: ['Nhắc lại để chắc mình nghe đúng.', 'Repeat it to make sure you heard right.'],
        choices: [
          { ja: '[花屋|はなや]と[薬屋|くすりや]の[間|あいだ]ですね。ありがとうございます。', meaning: ['Giữa tiệm hoa và hiệu thuốc ạ. Cháu cảm ơn.', 'Between the florist and the pharmacy. Thank you.'], fit: 2, why: ['Nhắc lại thông tin kèm 「ですね」 là cách xác nhận rất tự nhiên.', 'Repeating the key point with 「ですね」 is a natural way to confirm it.'] },
          { ja: '[花屋|はなや]の[中|なか]ですね。', meaning: ['Trong tiệm hoa, đúng không ạ?', 'Inside the florist, right?'], fit: 0, why: ['「中」 là bên trong. Chú ấy nói 「間」, tức là ở giữa hai nơi.', '「中」 means inside. He said 「間」, between two places.'] },
          { ja: '[駅|えき]の[前|まえ]ですね。', meaning: ['Trước ga, đúng không ạ?', 'In front of the station, right?'], fit: 0, why: ['Chú ấy không nhắc tới ga. Nghe lại: 「花屋と薬屋の間」.', 'He did not mention the station. Listen again: 「花屋と薬屋の間」.'] },
        ],
      },
    ],
    end: { ja: 'どういたしまして。[気|き]をつけて。', meaning: ['Không có gì. Đi cẩn thận nhé.', 'You are welcome. Take care.'] },
    keep: [['この[近|ちか]くに〜はありますか', ['Gần đây có … không?', 'Is there a … near here?']], ['〜と〜の[間|あいだ]', ['ở giữa … và …', 'between … and …']]],
    cards: { words: [['ポスト', 'ポスト', 'hòm thư', 'postbox'], ['近く', 'ちかく', 'ở gần', 'nearby'], ['赤い', 'あかい', 'đỏ', 'red'], ['すぐ', 'すぐ', 'ngay', 'right away']], points: [['〜がある／〜がいる', 5]] },
    errand: {
      task: ['Tự tìm hòm thư theo lời chỉ', 'Find the postbox from what you heard'],
      action: ['Gửi thư', 'Post the letter'],
      done: ['Gửi xong! Bạn nghe chỉ đường và tự tìm đúng chỗ.', 'Sent! You followed the directions to the right place.'],
    },
  },
  attendant: {
    name: '[駅員|えきいん]さん', role: ['Nhân viên nhà ga', 'Station attendant'], level: 4,
    voice: { name: 'VOICEVOX:東北ずん子', terms: 'https://zunko.jp/con_ongen_kiyaku.html' },
    task: ['Hỏi tàu đi ga Midori', 'Ask about the train to Midori'],
    turns: [
      {
        ask: ['Bạn muốn tới ga Midori. Mở lời nhờ nhân viên giúp.', 'You want to get to Midori Station. Ask the attendant for help.'],
        choices: [
          { ja: 'すみません、みどり[駅|えき]に[行|い]きたいんですが…。', meaning: ['Xin lỗi, tôi muốn đến ga Midori…', 'Excuse me, I would like to go to Midori Station…'], fit: 2, why: ['Nêu hoàn cảnh bằng 「〜んですが…」 rồi dừng lại là cách nhờ giúp rất lịch sự.', 'Explaining with 「〜んですが…」 and stopping there is a polite way to ask for help.'] },
          { ja: 'みどり[駅|えき]に[行|い]きたい！', meaning: ['Muốn đi ga Midori!', 'I want to go to Midori Station!'], fit: 1, why: ['Người nghe hiểu, nhưng nghe như trẻ con đòi. Thêm 「すみません」 và 「んですが」.', 'It is understood, but sounds like a child. Add 「すみません」 and 「んですが」.'] },
          { ja: 'みどり[駅|えき]に[行|い]ってください。', meaning: ['Xin hãy đi tới ga Midori.', 'Please go to Midori Station.'], fit: 0, why: ['Câu này bảo người nghe đi, như nói với tài xế taxi. Nhân viên ga không chở bạn đi được.', 'This tells the listener to go, as you would a taxi driver. The attendant cannot drive you there.'] },
        ],
      },
      {
        say: { ja: 'みどり[駅|えき]でしたら、[二番線|にばんせん]の[電車|でんしゃ]にお[乗|の]りください。', meaning: ['Nếu đến ga Midori thì mời bạn lên tàu ở đường số 2.', 'For Midori Station, please take the train on track 2.'] }, manner: 'guide',
        ask: ['Hỏi xem đi mất bao lâu.', 'Ask how long it takes.'],
        choices: [
          { ja: 'どのくらい[時間|じかん]がかかりますか。', meaning: ['Mất khoảng bao lâu ạ?', 'How long does it take?'], fit: 2, why: ['「かかる」 dùng cho cả thời gian lẫn tiền, nên thêm 「時間が」 cho rõ.', '「かかる」 is for both time and money, so 「時間が」 makes it clear.'] },
          { ja: 'どのくらいですか。', meaning: ['Khoảng bao nhiêu ạ?', 'About how much is it?'], fit: 1, why: ['Chưa rõ bạn hỏi bao lâu, bao xa hay bao nhiêu tiền. Thêm 「時間がかかりますか」.', 'It is not clear whether you mean time, distance or money. Add 「時間がかかりますか」.'] },
          { ja: 'いくらですか。', meaning: ['Bao nhiêu tiền ạ?', 'How much does it cost?'], fit: 0, why: ['「いくら」 hỏi giá tiền. Hỏi thời gian thì dùng 「どのくらい時間が」.', '「いくら」 asks for the price. For time, use 「どのくらい時間が」.'] },
        ],
      },
      {
        say: { ja: '[十五分|じゅうごふん]ほどです。[次|つぎ]の[電車|でんしゃ]は[十時|じゅうじ][二十分|にじゅっぷん]に[出|で]ます。', meaning: ['Khoảng 15 phút. Chuyến tới chạy lúc 10 giờ 20.', 'About 15 minutes. The next train leaves at 10:20.'] },
        ask: ['Xác nhận lại đường tàu và giờ chạy.', 'Confirm the track and the time.'],
        choices: [
          { ja: '[二番線|にばんせん]、[十時|じゅうじ][二十分|にじゅっぷん]ですね。ありがとうございます。', meaning: ['Đường số 2, 10 giờ 20 ạ. Cảm ơn nhiều.', 'Track 2, 10:20. Thank you.'], fit: 2, why: ['Nhắc lại đủ hai thông tin rồi cảm ơn. Nếu nghe sót, người ta sẽ sửa giúp bạn.', 'You repeat both facts and say thanks. If you misheard, they can correct you.'] },
          { ja: '[二番線|にばんせん]、[十時|じゅうじ][十五分|じゅうごふん]ですね。', meaning: ['Đường số 2, 10 giờ 15, đúng không ạ?', 'Track 2, 10:15, right?'], fit: 0, why: ['Mười lăm phút là thời gian đi. Tàu chạy lúc 「十時二十分」.', 'Fifteen minutes is how long it takes. The train leaves at 「十時二十分」.'] },
          { ja: '[三番線|さんばんせん]、[十時|じゅうじ][二十分|にじゅっぷん]ですね。', meaning: ['Đường số 3, 10 giờ 20, đúng không ạ?', 'Track 3, 10:20, right?'], fit: 0, why: ['Giờ đúng rồi, nhưng đường tàu là 「二番線」.', 'The time is right, but the track is 「二番線」.'] },
        ],
      },
    ],
    end: { ja: 'はい。[行|い]ってらっしゃいませ。', meaning: ['Vâng. Chúc bạn đi vui vẻ.', 'That is right. Have a good trip.'] },
    keep: [['〜に[行|い]きたいんですが…', ['Tôi muốn đến … (nhờ giúp)', 'I would like to go to … (asking for help)']], ['どのくらい[時間|じかん]がかかりますか', ['Mất khoảng bao lâu?', 'How long does it take?']]],
    cards: { words: [['電車', 'でんしゃ', 'tàu điện', 'train'], ['乗る', 'のる', 'lên tàu, xe', 'to get on'], ['時間', 'じかん', 'thời gian', 'time'], ['かかる', 'かかる', 'mất (thời gian)', 'to take (time)'], ['次', 'つぎ', 'tiếp theo', 'next']], points: [['〜たい', 5], ['〜んです／〜のです', 4]] },
  },
}
