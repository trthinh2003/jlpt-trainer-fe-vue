import type { Talk } from './kit'

export const templeTalks: Talk[] = [
  {
    id: 'keeper5', who: 'keeper', level: 5,
    task: ['Khen khu vườn mùa thu', 'Praise the garden in autumn'],
    turns: [
      {
        say: { ja: 'こんにちは。[今日|きょう]は[寒|さむ]いですね。', meaning: ['Chào cháu. Hôm nay lạnh nhỉ.', 'Hello. It is cold today.'] }, manner: 'serve',
        ask: ['Đồng ý, rồi khen khu vườn đẹp.', 'Agree, then say how pretty the garden is.'],
        choices: [
          { ja: 'そうですね。でも、[庭|にわ]がとてもきれいですね。', meaning: ['Vâng ạ. Nhưng khu vườn đẹp quá.', 'It is. But the garden is very pretty.'], fit: 2, why: ['「でも」 là nhưng. 「きれい」 dùng được cho cảnh đẹp lẫn chỗ sạch.', '「でも」 means “but”. 「きれい」 is for both pretty and clean.'] },
          { ja: 'そうですね。でも、[庭|にわ]がとてもきれいなですね。', meaning: ['(thừa な) Vâng ạ. Nhưng khu vườn đẹp quá.', '(extra な) It is. But the garden is very pretty.'], fit: 1, why: ['Ông ấy hiểu, nhưng trước 「です」 thì tính từ な không mang theo 「な」.', 'He understands, but a な-adjective drops 「な」 before 「です」.'] },
          { ja: 'そうですね。でも、[庭|にわ]がとても[暑|あつ]いですね。', meaning: ['Vâng ạ. Nhưng trong vườn nóng quá.', 'It is. But the garden is very hot.'], fit: 0, why: ['「暑い」 là trời nóng. Đẹp là 「きれい」.', '「暑い」 means hot weather. Pretty is 「きれい」.'] },
        ],
      },
      {
        say: { ja: 'ありがとうございます。[毎日|まいにち][掃除|そうじ]をしていますから。', meaning: ['Cảm ơn cháu. Vì ngày nào ông cũng quét dọn mà.', 'Thank you. I clean it every day.'] }, manner: 'agree',
        ask: ['Hỏi ông quét từ mấy giờ.', 'Ask from what time he cleans.'],
        choices: [
          { ja: '[何時|なんじ]から[掃除|そうじ]をしますか。', meaning: ['Ông quét từ mấy giờ ạ?', 'From what time do you clean?'], fit: 2, why: ['「何時から」 là từ mấy giờ.', '「何時から」 asks for the time something starts.'] },
          { ja: '[何時|なんじ]にから[掃除|そうじ]をしますか。', meaning: ['(thừa に) Ông quét từ mấy giờ ạ?', '(extra に) From what time do you clean?'], fit: 1, why: ['Ông ấy hiểu, nhưng 「から」 đứng ngay sau giờ, không có 「に」.', 'He understands, but 「から」 follows the time directly, without 「に」.'] },
          { ja: '[何時|なんじ]まで[寝|ね]ますか。', meaning: ['Ông ngủ tới mấy giờ ạ?', 'Until what time do you sleep?'], fit: 0, why: ['「寝る」 là ngủ, 「まで」 là cho tới.', '「寝る」 is to sleep, and 「まで」 means “until”.'] },
        ],
      },
      {
        say: { ja: '[朝|あさ][六時|ろくじ]からです。', meaning: ['Từ 6 giờ sáng.', 'From six in the morning.'] }, manner: 'serve',
        ask: ['Ngạc nhiên vì sớm quá, giờ đó bạn còn ngủ.', 'You are surprised. At that time you are still asleep.'],
        choices: [
          { ja: '[早|はや]いですね。[私|わたし]はまだ[寝|ね]ています。', meaning: ['Sớm thật. Giờ đó cháu vẫn còn ngủ.', 'That is early. I am still asleep then.'], fit: 2, why: ['「まだ〜ています」 là vẫn còn đang.', '「まだ〜ています」 means “still doing”.'] },
          { ja: '[早|はや]いですね。[私|わたし]はもう[寝|ね]ています。', meaning: ['Sớm thật. Giờ đó cháu đã ngủ rồi.', 'That is early. I am already asleep then.'], fit: 1, why: ['「もう」 là đã. Vẫn còn ngủ thì dùng 「まだ」.', '「もう」 means “already”. For “still asleep”, use 「まだ」.'] },
          { ja: '[遅|おそ]いですね。[私|わたし]はもう[起|お]きています。', meaning: ['Muộn thật. Giờ đó cháu dậy rồi.', 'That is late. I am already up then.'], fit: 0, why: ['「遅い」 là muộn. Sớm là 「早い」.', '「遅い」 is late. Early is 「早い」.'] },
        ],
      },
    ],
    end: { ja: 'はは。[朝|あさ]の[庭|にわ]は[静|しず]かで、いいですよ。', meaning: ['Ha ha. Vườn buổi sáng yên tĩnh, thích lắm.', 'Ha ha. The garden is quiet in the morning. It is nice.'] },
    keep: [['とてもきれいですね', ['Đẹp quá', 'It is very pretty']], ['まだ[寝|ね]ています', ['Vẫn còn ngủ', 'Still asleep']]],
    cards: { words: [['庭', 'にわ', 'vườn', 'garden'], ['掃除', 'そうじ', 'quét dọn', 'cleaning'], ['朝', 'あさ', 'buổi sáng', 'morning'], ['静か', 'しずか', 'yên tĩnh', 'quiet']], points: [['〜ている', 5], ['〜から（điểm bắt đầu）', 5]] },
  },
  {
    id: 'keeper4', who: 'keeper', level: 4,
    task: ['Nói chuyện lá rụng trên bậc đá', 'Talk about the leaves on the steps'],
    turns: [
      {
        say: { ja: '[階段|かいだん]が[滑|すべ]りやすいので、[気|き]をつけてください。', meaning: ['Cầu thang dễ trượt lắm, cháu cẩn thận nhé.', 'The steps are slippery, so please be careful.'] }, manner: 'guide',
        ask: ['Cảm ơn, bạn sẽ cố đi chậm.', 'Say thanks. You will try to walk slowly.'],
        choices: [
          { ja: 'ありがとうございます。ゆっくり[歩|ある]くようにします。', meaning: ['Cháu cảm ơn ông. Cháu sẽ cố đi chậm ạ.', 'Thank you. I will make sure to walk slowly.'], fit: 2, why: ['「〜ようにする」 là cố gắng làm cho được.', '「〜ようにする」 means to make an effort to do something.'] },
          { ja: 'ありがとうございます。ゆっくり[歩|ある]くようになります。', meaning: ['Cháu cảm ơn ông. Cháu sẽ dần đi chậm lại ạ.', 'Thank you. I will come to walk slowly.'], fit: 1, why: ['「〜ようになる」 là dần trở nên như vậy. Tự mình cố gắng thì dùng 「〜ようにする」.', '「〜ようになる」 is a change over time. For your own effort, use 「〜ようにする」.'] },
          { ja: 'ありがとうございます。[走|はし]って[行|い]きます。', meaning: ['Cháu cảm ơn ông. Cháu chạy đi đây ạ.', 'Thank you. I will run there.'], fit: 0, why: ['「走る」 là chạy. Ông vừa nhắc đường trơn mà.', '「走る」 is to run. He has just said that it is slippery.'] },
        ],
      },
      {
        say: { ja: '[昨日|きのう]の[風|かぜ]で、[葉|は]がたくさん[落|お]ちてしまってね。', meaning: ['Gió hôm qua làm lá rụng nhiều quá.', 'A lot of leaves fell in yesterday’s wind.'] },
        ask: ['Nói con đường đầy lá rụng cũng đẹp.', 'Say that a path with fallen leaves is pretty, too.'],
        choices: [
          { ja: '[葉|は]が[落|お]ちている[道|みち]も、きれいですね。', meaning: ['Con đường có lá rụng cũng đẹp mà ông.', 'A path with fallen leaves is pretty, too.'], fit: 2, why: ['「落ちている」 tả lá đã rụng và còn nằm đó.', '「落ちている」 describes leaves that fell and still lie there.'] },
          { ja: '[葉|は]が[落|お]としている[道|みち]も、きれいですね。', meaning: ['(sai động từ) Con đường có lá rụng cũng đẹp mà ông.', '(wrong verb) A path with fallen leaves is pretty, too.'], fit: 1, why: ['「落とす」 là đánh rơi thứ gì đó. Lá rụng thì dùng 「落ちる」.', '「落とす」 is to drop something. For falling leaves, use 「落ちる」.'] },
          { ja: '[葉|は]がない[道|みち]のほうが、きれいですね。', meaning: ['Con đường không có lá đẹp hơn ông nhỉ.', 'A path without leaves is prettier.'], fit: 0, why: ['Câu này khen đường không có lá đẹp hơn. Bạn muốn khen con đường đầy lá.', 'This prefers a path without leaves. You want to praise the one with leaves.'] },
        ],
      },
      {
        say: { ja: 'そうですか。[来週|らいしゅう]は、もっと[赤|あか]くなりますよ。', meaning: ['Vậy à. Tuần sau lá còn đỏ hơn nữa đấy.', 'You think so? Next week they will be even redder.'] }, manner: 'agree',
        ask: ['Nói nếu trời đẹp thì bạn sẽ tới nữa.', 'Say that you will come again if the weather is good.'],
        choices: [
          { ja: '[天気|てんき]がよかったら、また[来|き]ます。', meaning: ['Nếu trời đẹp cháu sẽ lại tới ạ.', 'If the weather is good, I will come again.'], fit: 2, why: ['「〜たら」 nêu điều kiện cho một dự định. 「いい」 đổi thành 「よかったら」.', '「〜たら」 sets the condition for a plan. 「いい」 becomes 「よかったら」.'] },
          { ja: '[天気|てんき]がいいと、また[来|き]ます。', meaning: ['Hễ trời đẹp là cháu lại tới ạ.', 'Whenever the weather is good, I come again.'], fit: 1, why: ['「〜と」 hợp với điều luôn xảy ra. Nói dự định thì dùng 「〜たら」.', '「〜と」 suits things that always happen. For a plan, use 「〜たら」.'] },
          { ja: '[天気|てんき]がよくても、もう[来|き]ません。', meaning: ['Dù trời đẹp cháu cũng không tới nữa ạ.', 'Even if the weather is good, I will not come any more.'], fit: 0, why: ['「〜ても」 là dù. 「もう来ません」 là không tới nữa.', '「〜ても」 means “even if”, and 「もう来ません」 that you will not come any more.'] },
        ],
      },
    ],
    end: { ja: '[待|ま]っていますよ。[気|き]をつけて。', meaning: ['Ông chờ nhé. Đi cẩn thận.', 'I will be waiting. Take care.'] },
    keep: [['ゆっくり[歩|ある]くようにします', ['Tôi sẽ cố đi chậm', 'I will make sure to walk slowly']], ['[天気|てんき]がよかったら', ['Nếu trời đẹp', 'If the weather is good']]],
    cards: { words: [['滑る', 'すべる', 'trượt', 'to slip'], ['葉', 'は', 'lá cây', 'leaf'], ['落ちる', 'おちる', 'rơi, rụng', 'to fall'], ['風', 'かぜ', 'gió', 'wind']], points: [['〜ようにする', 4], ['〜たら', 4], ['〜やすい／〜にくい', 4]] },
  },
  {
    id: 'tea5', who: 'tea', level: 5,
    task: ['Gọi trà nóng và bánh', 'Order hot tea and a sweet'],
    turns: [
      {
        say: { ja: 'いらっしゃいませ。お[一人|ひとり]ですか。', meaning: ['Xin mời. Bạn đi một mình ạ?', 'Welcome. Just one person?'] }, manner: 'hello',
        ask: ['Đúng, bạn đi một mình.', 'Yes, you are on your own.'],
        choices: [
          { ja: 'はい、[一人|ひとり]です。', meaning: ['Vâng, một mình ạ.', 'Yes, just me.'], fit: 2, why: ['Nói về mình thì bỏ 「お」: 「一人です」.', 'About yourself, leave out 「お」: 「一人です」.'] },
          { ja: 'はい、[一人|ひとり]があります。', meaning: ['(sai cách nói) Vâng, có một người ạ.', '(wrong phrase) Yes, there is one person.'], fit: 1, why: ['Người nghe đoán được, nhưng đáp số người thì chỉ cần 「一人です」.', 'It can be guessed, but to give the number of people, 「一人です」 is enough.'] },
          { ja: 'いいえ、[二人|ふたり]です。', meaning: ['Không, hai người ạ.', 'No, there are two of us.'], fit: 0, why: ['「二人」 là hai người. Bạn đang đi một mình.', '「二人」 is two people. You are alone.'] },
        ],
      },
      {
        say: { ja: 'こちらへどうぞ。[何|なに]にしますか。', meaning: ['Mời bạn ngồi đây. Bạn dùng gì ạ?', 'This way, please. What will you have?'] }, manner: 'guide',
        ask: ['Gọi trà nóng và một cái bánh.', 'Order a hot tea and one sweet.'],
        choices: [
          { ja: '[熱|あつ]いお[茶|ちゃ]と、お[菓子|かし]を[一|ひと]つください。', meaning: ['Cho tôi trà nóng và một cái bánh.', 'A hot tea and one sweet, please.'], fit: 2, why: ['「と」 nối hai món. Đếm bánh bằng 「一つ」.', '「と」 joins the two items. Sweets are counted with 「一つ」.'] },
          { ja: '[熱|あつ]いお[茶|ちゃ]と、お[菓子|かし]を[一人|ひとり]ください。', meaning: ['(sai từ đếm) Cho tôi trà nóng và một người bánh.', '(wrong counter) A hot tea and one person of sweets, please.'], fit: 1, why: ['Người nghe đoán được, nhưng 「一人」 đếm người. Đếm bánh thì dùng 「一つ」.', 'It can be guessed, but 「一人」 counts people. For sweets, use 「一つ」.'] },
          { ja: '[冷|つめ]たいお[茶|ちゃ]だけください。', meaning: ['Cho tôi trà lạnh thôi.', 'Just a cold tea, please.'], fit: 0, why: ['「冷たい」 là lạnh, 「だけ」 là chỉ. Bạn muốn trà nóng và bánh.', '「冷たい」 is cold, and 「だけ」 means “only”. You want hot tea and a sweet.'] },
        ],
      },
      {
        say: { ja: 'はい、どうぞ。とても[甘|あま]いですよ。', meaning: ['Mời bạn. Bánh ngọt lắm đấy.', 'Here you are. It is very sweet.'] }, manner: 'serve',
        ask: ['Mời rồi ăn thử, khen ngon.', 'Say the phrase before eating, try it and praise it.'],
        choices: [
          { ja: 'いただきます。…あ、おいしいです。', meaning: ['Tôi xin phép dùng. …A, ngon quá.', '(before eating) …Oh, it is good.'], fit: 2, why: ['「いただきます」 là câu nói trước khi ăn.', '「いただきます」 is what you say before you eat.'] },
          { ja: 'いただきました。…あ、おいしいです。', meaning: ['Tôi đã dùng xong. …A, ngon quá.', 'I have had it. …Oh, it is good.'], fit: 1, why: ['Dạng quá khứ nghe như đã ăn xong. Trước khi ăn nói 「いただきます」.', 'The past form sounds as if you had finished. Before eating, say 「いただきます」.'] },
          { ja: 'ごちそうさまでした。[甘|あま]くないですね。', meaning: ['Cảm ơn vì bữa ăn. Không ngọt nhỉ.', 'Thank you for the food. It is not sweet.'], fit: 0, why: ['「ごちそうさまでした」 nói sau khi ăn. Bạn còn chưa ăn mà.', '「ごちそうさまでした」 comes after eating. You have not started yet.'] },
        ],
      },
    ],
    end: { ja: 'よかったです。ゆっくり[休|やす]んでくださいね。', meaning: ['May quá. Bạn cứ nghỉ thong thả nhé.', 'I am glad. Please take a good rest.'] },
    keep: [['〜と〜をください', ['Cho tôi … và …', '…and…, please']], ['いただきます', ['Câu nói trước khi ăn', 'What you say before eating']]],
    cards: { words: [['お茶', 'おちゃ', 'trà', 'tea'], ['お菓子', 'おかし', 'bánh kẹo', 'sweets'], ['熱い', 'あつい', 'nóng', 'hot'], ['甘い', 'あまい', 'ngọt', 'sweet']], points: [['〜をください', 5], ['〜と（liệt kê）', 5]] },
  },
  {
    id: 'tea4', who: 'tea', level: 4,
    task: ['Chọn chỗ ngồi và món bánh mùa thu', 'Choose a seat and an autumn sweet'],
    turns: [
      {
        say: { ja: 'いらっしゃいませ。[外|そと]の[席|せき]もありますよ。', meaning: ['Xin mời. Quán có cả chỗ ngồi ngoài trời đấy ạ.', 'Welcome. We have seats outside as well.'] }, manner: 'hello',
        ask: ['Chọn chỗ ngoài trời vì nhìn thấy núi.', 'Take a seat outside, as you can see the mountain.'],
        choices: [
          { ja: '[山|やま]が[見|み]えるので、[外|そと]がいいです。', meaning: ['Ngoài trời nhìn thấy núi nên tôi ngồi ngoài ạ.', 'I can see the mountain, so outside is good.'], fit: 2, why: ['「見える」 là nhìn thấy được. 「ので」 nêu lý do nhẹ nhàng.', '「見える」 means that something can be seen. 「ので」 gives a reason softly.'] },
          { ja: '[山|やま]が[見|み]せるので、[外|そと]がいいです。', meaning: ['(sai động từ) Ngoài trời nhìn thấy núi nên tôi ngồi ngoài ạ.', '(wrong verb) I can see the mountain, so outside is good.'], fit: 1, why: ['「見せる」 là cho ai xem. Nhìn thấy được là 「見える」.', '「見せる」 is to show somebody something. To be in sight is 「見える」.'] },
          { ja: '[山|やま]が[見|み]えないので、[中|なか]がいいです。', meaning: ['Không nhìn thấy núi nên tôi ngồi trong ạ.', 'I cannot see the mountain, so inside is good.'], fit: 0, why: ['「見えない」 là không thấy, 「中」 là bên trong.', '「見えない」 means that it cannot be seen, and 「中」 is inside.'] },
        ],
      },
      {
        say: { ja: 'こちらへどうぞ。[秋|あき]のお[菓子|かし]はいかがですか。', meaning: ['Mời bạn ngồi đây. Bạn dùng bánh mùa thu không ạ?', 'This way, please. Would you like an autumn sweet?'] }, manner: 'guide',
        ask: ['Bạn không ăn được đồ quá ngọt. Nói cho cô ấy biết.', 'You cannot take things that are too sweet. Tell her.'],
        choices: [
          { ja: '[甘|あま]すぎるのは、[少|すこ]し[苦手|にがて]です。', meaning: ['Đồ quá ngọt thì tôi hơi ngại ạ.', 'I am not so good with things that are too sweet.'], fit: 2, why: ['Bỏ 「い」 rồi thêm 「すぎる」 là quá mức. 「苦手」 là không hợp, không giỏi.', 'Drop 「い」 and add 「すぎる」 for “too much”. 「苦手」 is something you are not good with.'] },
          { ja: '[甘|あま]いすぎるのは、[少|すこ]し[苦手|にがて]です。', meaning: ['(sai dạng từ) Đồ quá ngọt thì tôi hơi ngại ạ.', '(wrong form) I am not so good with things that are too sweet.'], fit: 1, why: ['Người nghe hiểu, nhưng phải bỏ 「い」: 「甘すぎる」.', 'It is understood, but 「い」 has to go: 「甘すぎる」.'] },
          { ja: '[甘|あま]いお[菓子|かし]が[大好|だいす]きです。', meaning: ['Tôi mê bánh ngọt lắm ạ.', 'I love sweet things.'], fit: 0, why: ['「大好き」 là rất thích. Bạn đang muốn nói mình ngại đồ quá ngọt.', '「大好き」 means you love it. You want to say that too sweet is hard for you.'] },
        ],
      },
      {
        say: { ja: '[大丈夫|だいじょうぶ]ですよ。お[茶|ちゃ]によく[合|あ]います。', meaning: ['Không sao đâu ạ. Bánh hợp với trà lắm.', 'It is fine. It goes very well with tea.'] }, manner: 'agree',
        ask: ['Bạn quyết định ăn thử.', 'You decide to try it.'],
        choices: [
          { ja: 'じゃあ、[食|た]べてみます。', meaning: ['Vậy để tôi ăn thử.', 'Then I will try it.'], fit: 2, why: ['「〜てみる」 là làm thử xem sao.', '「〜てみる」 is to do something and see.'] },
          { ja: 'じゃあ、[食|た]べておきます。', meaning: ['Vậy tôi ăn sẵn.', 'Then I will eat it beforehand.'], fit: 1, why: ['「〜ておく」 là làm sẵn cho việc sau. Ăn thử thì dùng 「〜てみる」.', '「〜ておく」 is to do something in advance. To try it, use 「〜てみる」.'] },
          { ja: 'じゃあ、[食|た]べないことにします。', meaning: ['Vậy tôi quyết định không ăn.', 'Then I have decided not to eat it.'], fit: 0, why: ['「〜ないことにする」 là quyết định không làm.', '「〜ないことにする」 is to decide not to do it.'] },
        ],
      },
    ],
    end: { ja: 'はい。[熱|あつ]いお[茶|ちゃ]も、すぐ[持|も]ってきますね。', meaning: ['Vâng. Tôi mang trà nóng ra ngay nhé.', 'Sure. I will bring you hot tea right away.'] },
    keep: [['[甘|あま]すぎるのは[苦手|にがて]です', ['Tôi ngại đồ quá ngọt', 'I am not good with things that are too sweet']], ['[食|た]べてみます', ['Tôi ăn thử', 'I will try it']]],
    cards: { words: [['席', 'せき', 'chỗ ngồi', 'seat'], ['外', 'そと', 'bên ngoài', 'outside'], ['見える', 'みえる', 'nhìn thấy', 'can be seen'], ['秋', 'あき', 'mùa thu', 'autumn']], points: [['〜すぎる', 4], ['〜てみる', 4], ['〜ので', 4]] },
  },
  {
    id: 'kid5', who: 'kid', level: 5,
    task: ['Tìm mẹ giúp em bé bị lạc', 'Help a lost boy find his mother'],
    turns: [
      {
        say: { ja: 'お[母|かあ]さん…。', meaning: ['Mẹ ơi…', 'Mom…'] }, manner: 'puzzled',
        ask: ['Chào và hỏi tên em.', 'Say hello and ask his name.'],
        choices: [
          { ja: 'こんにちは。お[名前|なまえ]は？', meaning: ['Chào em. Em tên gì?', 'Hello. What is your name?'], fit: 2, why: ['Hỏi ngắn và nhẹ nhàng, hợp với trẻ nhỏ.', 'Short and gentle, good for a small child.'] },
          { ja: 'こんにちは。[名前|なまえ]を[言|い]ってください。', meaning: ['Xin chào. Hãy nói tên.', 'Hello. State your name.'], fit: 1, why: ['Câu này giống lời yêu cầu. Với em bé đang lo, 「お名前は？」 nhẹ nhàng hơn.', 'This sounds like a request. To a worried child, 「お名前は？」 is gentler.'] },
          { ja: 'こんにちは。これは[何|なん]ですか。', meaning: ['Xin chào. Cái này là gì?', 'Hello. What is this?'], fit: 0, why: ['「これは何ですか」 hỏi về đồ vật.', '「これは何ですか」 asks about a thing.'] },
        ],
      },
      {
        say: { ja: 'けんた。お[母|かあ]さんがいない…。', meaning: ['Kenta ạ. Em không thấy mẹ…', 'Kenta. My mom is gone…'] },
        ask: ['Hỏi áo của mẹ màu gì.', 'Ask what color his mother’s clothes are.'],
        choices: [
          { ja: 'お[母|かあ]さんの[服|ふく]は[何色|なにいろ]ですか。', meaning: ['Áo của mẹ màu gì em?', 'What color are your mom’s clothes?'], fit: 2, why: ['「何色」 đọc là なにいろ.', '「何色」 is read なにいろ.'] },
          { ja: 'お[母|かあ]さんの[服|ふく]は[何|なん]の[色|いろ]ですか。', meaning: ['Áo của mẹ là màu của cái gì em?', 'Your mom’s clothes are the color of what?'], fit: 1, why: ['「何の色」 hỏi màu của vật nào. Hỏi màu gì thì nói 「何色」.', '「何の色」 asks what the color belongs to. To ask which color, say 「何色」.'] },
          { ja: 'お[母|かあ]さんの[服|ふく]はいくらですか。', meaning: ['Áo của mẹ bao nhiêu tiền em?', 'How much are your mom’s clothes?'], fit: 0, why: ['「いくら」 hỏi giá tiền.', '「いくら」 asks a price.'] },
        ],
      },
      {
        say: { ja: '[赤|あか]い[服|ふく]。', meaning: ['Áo đỏ ạ.', 'Red ones.'] },
        ask: ['Bạn thấy một người áo đỏ ở đằng kia. Chỉ cho em.', 'You see somebody in red over there. Tell him.'],
        choices: [
          { ja: 'あそこに[赤|あか]い[服|ふく]の[人|ひと]がいますよ。', meaning: ['Đằng kia có người mặc áo đỏ kìa.', 'There is somebody in red over there.'], fit: 2, why: ['Nói có người thì dùng 「います」.', 'For people, use 「います」.'] },
          { ja: 'あそこに[赤|あか]い[服|ふく]の[人|ひと]がありますよ。', meaning: ['(sai động từ) Đằng kia có người mặc áo đỏ kìa.', '(wrong verb) There is somebody in red over there.'], fit: 1, why: ['Em hiểu, nhưng nói có người thì dùng 「います」.', 'He understands, but for people, use 「います」.'] },
          { ja: 'あそこに[赤|あか]い[花|はな]がありますよ。', meaning: ['Đằng kia có bông hoa đỏ kìa.', 'There are red flowers over there.'], fit: 0, why: ['「花」 là hoa. Em đang tìm mẹ.', '「花」 is a flower. He is looking for his mother.'] },
        ],
      },
    ],
    end: { ja: 'あ、お[母|かあ]さんだ！ありがとう！', meaning: ['A, mẹ kìa! Em cảm ơn!', 'Oh, it is Mom! Thank you!'] },
    keep: [['お[名前|なまえ]は？', ['Em tên gì?', 'What is your name?']], ['あそこにいますよ', ['Ở đằng kia kìa', 'Over there']]],
    cards: { words: [['お母さん', 'おかあさん', 'mẹ', 'mother'], ['名前', 'なまえ', 'tên', 'name'], ['服', 'ふく', 'quần áo', 'clothes'], ['赤い', 'あかい', 'đỏ', 'red']], points: [['〜がある／〜がいる', 5], ['ここ／そこ／あそこ／どこ', 5]] },
  },
  {
    id: 'kid4', who: 'kid', level: 4,
    task: ['Tìm chiếc mũ bị rơi', 'Look for a lost hat'],
    turns: [
      {
        say: { ja: '[帽子|ぼうし]、[落|お]としちゃった…。', meaning: ['Em làm rơi mũ mất rồi…', 'I dropped my hat…'] }, manner: 'puzzled',
        ask: ['Hỏi em có nhớ làm rơi ở đâu không.', 'Ask whether he remembers where he dropped it.'],
        choices: [
          { ja: 'どこで[落|お]としたか、[覚|おぼ]えてる？', meaning: ['Em có nhớ làm rơi ở đâu không?', 'Do you remember where you dropped it?'], fit: 2, why: ['Câu hỏi nằm trong câu khác thì kết bằng 「か」.', 'A question inside another sentence ends in 「か」.'] },
          { ja: 'どこで[落|お]としたと、[覚|おぼ]えてる？', meaning: ['(sai trợ từ) Em có nhớ làm rơi ở đâu không?', '(wrong particle) Do you remember where you dropped it?'], fit: 1, why: ['Em đoán được, nhưng câu hỏi lồng bên trong phải kết bằng 「か」.', 'He can guess, but the question inside has to end in 「か」.'] },
          { ja: 'どこで[買|か]ったか、[覚|おぼ]えてる？', meaning: ['Em có nhớ mua ở đâu không?', 'Do you remember where you bought it?'], fit: 0, why: ['「買った」 là đã mua. Làm rơi là 「落とした」.', '「買った」 is “bought”. Dropped is 「落とした」.'] },
        ],
      },
      {
        say: { ja: '[池|いけ]の[近|ちか]くで[走|はし]っていたとき…。', meaning: ['Lúc em chạy gần cái ao…', 'When I was running near the pond…'] }, manner: 'guide',
        ask: ['Rủ em cùng đi tìm.', 'Offer to look for it together.'],
        choices: [
          { ja: 'じゃあ、[一緒|いっしょ]に[探|さが]しに[行|い]こうか。', meaning: ['Vậy mình cùng đi tìm nhé?', 'Then shall we go and look for it together?'], fit: 2, why: ['「探しに行く」 là đi tìm. 「行こうか」 là lời rủ thân mật.', '「探しに行く」 is to go and look for something. 「行こうか」 is a friendly offer.'] },
          { ja: 'じゃあ、[一緒|いっしょ]に[探|さが]しに[行|い]きなさい。', meaning: ['Vậy cùng đi tìm đi.', 'Then go and look for it together.'], fit: 1, why: ['「〜なさい」 là bảo người khác làm. Muốn rủ em cùng đi thì nói 「行こうか」.', '「〜なさい」 tells somebody else to do it. To go together, say 「行こうか」.'] },
          { ja: 'じゃあ、[一人|ひとり]で[探|さが]してね。', meaning: ['Vậy em tự đi tìm nhé.', 'Then look for it by yourself.'], fit: 0, why: ['「一人で」 là một mình. Bạn muốn giúp em mà.', '「一人で」 means alone. You want to help him.'] },
        ],
      },
      {
        say: { ja: 'うん！…あ、[木|き]の[上|うえ]にある！', meaning: ['Dạ! …A, nó ở trên cây!', 'Yes! …Oh, it is up in the tree!'] }, manner: 'agree',
        ask: ['Dặn em đừng leo, để bạn lấy cho.', 'Tell him not to climb. You will get it for him.'],
        choices: [
          { ja: '[危|あぶ]ないから、[登|のぼ]らないで。[取|と]ってあげるね。', meaning: ['Nguy hiểm lắm, em đừng leo. Để mình lấy cho nhé.', 'It is dangerous, so do not climb. I will get it for you.'], fit: 2, why: ['「〜ないで」 là đừng làm. 「〜てあげる」 là làm giúp, hợp khi nói với em nhỏ.', '「〜ないで」 means “do not”. 「〜てあげる」 is to do it for someone, fine with a child.'] },
          { ja: '[危|あぶ]ないから、[登|のぼ]らなくて。[取|と]ってあげるね。', meaning: ['(sai dạng từ) Nguy hiểm lắm, em đừng leo. Để mình lấy cho nhé.', '(wrong form) It is dangerous, so do not climb. I will get it for you.'], fit: 1, why: ['Em đoán được, nhưng dặn đừng làm thì dùng 「〜ないで」.', 'He can guess, but to tell him not to, use 「〜ないで」.'] },
          { ja: '[危|あぶ]なくないから、[登|のぼ]ってみて。', meaning: ['Không nguy hiểm đâu, em leo thử đi.', 'It is not dangerous, so try climbing.'], fit: 0, why: ['「登ってみて」 là bảo em leo thử.', '「登ってみて」 tells him to try climbing.'] },
        ],
      },
    ],
    end: { ja: 'やった！ありがとう！', meaning: ['Hay quá! Em cảm ơn!', 'Yay! Thank you!'] },
    keep: [['[一緒|いっしょ]に[行|い]こうか', ['Mình cùng đi nhé?', 'Shall we go together?']], ['[取|と]ってあげるね', ['Để mình lấy cho nhé', 'I will get it for you']]],
    cards: { words: [['帽子', 'ぼうし', 'mũ', 'hat'], ['落とす', 'おとす', 'làm rơi', 'to drop'], ['探す', 'さがす', 'tìm', 'to look for'], ['危ない', 'あぶない', 'nguy hiểm', 'dangerous']], points: [['〜か（câu hỏi gián tiếp）', 4], ['〜てあげる', 4], ['〜てしまう／〜ちゃう', 4]] },
  },
  {
    id: 'camera5', who: 'camera', level: 5,
    task: ['Nhờ chụp giúp một tấm ảnh', 'Ask somebody to take your picture'],
    turns: [
      {
        ask: ['Bạn muốn có ảnh. Nhờ người đang cầm máy ảnh chụp giúp.', 'You would like a picture. Ask the person with the camera.'],
        choices: [
          { ja: 'すみません。[写真|しゃしん]をお[願|ねが]いします。', meaning: ['Xin lỗi. Nhờ bạn chụp giúp tấm ảnh ạ.', 'Excuse me. Could you take a picture, please?'], fit: 2, why: ['「〜をお願いします」 là lời nhờ gọn và lịch sự.', '「〜をお願いします」 is a short and polite request.'] },
          { ja: 'すみません。[写真|しゃしん]、[撮|と]って。', meaning: ['Xin lỗi. Chụp ảnh đi.', 'Excuse me. Take a picture.'], fit: 1, why: ['Cách nói với bạn bè. Với người lạ, nên nói 「お願いします」.', 'This is how you talk to friends. With a stranger, say 「お願いします」.'] },
          { ja: 'すみません。[写真|しゃしん]はいりません。', meaning: ['Xin lỗi. Tôi không cần ảnh.', 'Excuse me. I do not need a picture.'], fit: 0, why: ['「いりません」 là không cần.', '「いりません」 means you do not need it.'] },
        ],
      },
      {
        say: { ja: 'いいですよ。どこで[撮|と]りますか。', meaning: ['Được chứ. Bạn chụp ở đâu?', 'Sure. Where shall I take it?'] }, manner: 'agree',
        ask: ['Chỉ chỗ bạn muốn đứng: đằng kia.', 'Point to where you want to stand: over there.'],
        choices: [
          { ja: 'あそこでお[願|ねが]いします。', meaning: ['Nhờ bạn chụp ở đằng kia ạ.', 'Over there, please.'], fit: 2, why: ['Nơi chụp đi với 「で」.', 'The place where the picture is taken goes with 「で」.'] },
          { ja: 'あそこをお[願|ねが]いします。', meaning: ['Nhờ bạn chụp chỗ đằng kia ạ.', 'That place over there, please.'], fit: 1, why: ['「を」 chỉ thứ cần chụp, nên nghe như nhờ chụp cảnh. Nơi bạn đứng đi với 「で」.', '「を」 marks what to photograph, as if you wanted the view. The place where you stand takes 「で」.'] },
          { ja: 'あそこで[食|た]べましょう。', meaning: ['Mình ăn ở đằng kia đi.', 'Let us eat over there.'], fit: 0, why: ['「食べる」 là ăn. Người ta đang hỏi chỗ chụp ảnh.', '「食べる」 is to eat. They asked where to take the picture.'] },
        ],
      },
      {
        say: { ja: 'はい、[撮|と]りました。[見|み]てください。', meaning: ['Xong, tôi chụp rồi. Bạn xem đi.', 'All right, done. Have a look.'] }, manner: 'serve',
        ask: ['Khen ảnh đẹp và cảm ơn.', 'Say it is a nice picture and thank him.'],
        choices: [
          { ja: 'とてもいいですね。ありがとうございます。', meaning: ['Đẹp quá. Cảm ơn bạn.', 'That is very nice. Thank you.'], fit: 2, why: ['Khen thứ đang xem thì dùng 「いいですね」.', 'For something in front of you, say 「いいですね」.'] },
          { ja: 'とてもいいでしたね。ありがとうございます。', meaning: ['(sai dạng từ) Đẹp quá. Cảm ơn bạn.', '(wrong form) That was very nice. Thank you.'], fit: 1, why: ['Người nghe hiểu, nhưng quá khứ của 「いい」 là 「よかった」. Ảnh đang xem thì nói 「いいですね」.', 'It is understood, but the past of 「いい」 is 「よかった」. For a picture you are looking at, say 「いいですね」.'] },
          { ja: 'あまりよくないですね。ごめんなさい。', meaning: ['Không đẹp lắm nhỉ. Xin lỗi.', 'It is not very good. Sorry.'], fit: 0, why: ['「あまりよくない」 là không đẹp lắm. Bạn đang muốn khen.', '「あまりよくない」 means “not very good”. You want to praise it.'] },
        ],
      },
    ],
    end: { ja: 'どういたしまして。いい[旅行|りょこう]を！', meaning: ['Không có gì. Chúc bạn đi chơi vui!', 'You are welcome. Have a nice trip!'] },
    keep: [['〜をお[願|ねが]いします', ['Nhờ bạn …', '…, please']], ['あそこでお[願|ねが]いします', ['Nhờ bạn, ở đằng kia', 'Over there, please']]],
    cards: { words: [['写真', 'しゃしん', 'ảnh', 'picture'], ['撮る', 'とる', 'chụp', 'to take (a picture)'], ['見る', 'みる', 'xem, nhìn', 'to look'], ['旅行', 'りょこう', 'du lịch', 'trip']], points: [['〜で（nơi hành động diễn ra）', 5], ['ここ／そこ／あそこ／どこ', 5]] },
  },
  {
    id: 'camera4', who: 'camera', level: 4,
    task: ['Hỏi giờ chụp ảnh đẹp', 'Ask about the best time for pictures'],
    turns: [
      {
        ask: ['Xin xem tấm ảnh trên máy của người đó. Bạn không quen người này.', 'Ask to see the picture on that camera. You do not know this person.'],
        choices: [
          { ja: 'すみません。その[写真|しゃしん]を[見|み]せていただけませんか。', meaning: ['Xin lỗi. Bạn cho tôi xem tấm ảnh đó được không ạ?', 'Excuse me. Could you show me that picture?'], fit: 2, why: ['「〜ていただけませんか」 là lời nhờ rất lịch sự.', '「〜ていただけませんか」 is a very polite request.'] },
          { ja: 'すみません。その[写真|しゃしん]を[見|み]せてくれる？', meaning: ['Xin lỗi. Cho xem tấm ảnh đó đi?', 'Excuse me. Will you show me that picture?'], fit: 1, why: ['「〜てくれる？」 hợp với bạn bè. Với người lạ, dùng 「〜ていただけませんか」.', '「〜てくれる？」 is for friends. With a stranger, use 「〜ていただけませんか」.'] },
          { ja: 'すみません。この[写真|しゃしん]を[見|み]ていただけませんか。', meaning: ['Xin lỗi. Bạn xem giúp tấm ảnh này được không ạ?', 'Excuse me. Could you look at this picture?'], fit: 0, why: ['「見ていただく」 là nhờ người kia xem. Bạn mới là người muốn xem.', '「見ていただく」 asks the other person to look. You are the one who wants to see it.'] },
        ],
      },
      {
        say: { ja: 'どうぞ。[朝|あさ]の[六時|ろくじ]に[撮|と]ったんです。', meaning: ['Mời bạn. Tôi chụp lúc 6 giờ sáng đấy.', 'Here you are. I took it at six in the morning.'] }, manner: 'agree',
        ask: ['Hỏi giờ đó có ít người không.', 'Ask whether there are few people at that time.'],
        choices: [
          { ja: 'その[時間|じかん]なら、[人|ひと]が[少|すく]ないですか。', meaning: ['Giờ đó thì ít người ạ?', 'Are there few people at that time?'], fit: 2, why: ['「〜なら」 là nếu nói về. Ít người là 「少ない」.', '「〜なら」 means “if it is”. Few people is 「少ない」.'] },
          { ja: 'その[時間|じかん]なら、[人|ひと]が[小|ちい]さいですか。', meaning: ['(sai từ) Giờ đó thì người nhỏ ạ?', '(wrong word) Are people small at that time?'], fit: 1, why: ['「小さい」 nói về kích cỡ. Số lượng ít là 「少ない」.', '「小さい」 is about size. A small number is 「少ない」.'] },
          { ja: 'その[時間|じかん]なら、お[店|みせ]が[安|やす]いですか。', meaning: ['Giờ đó thì cửa hàng rẻ ạ?', 'Are the shops cheap at that time?'], fit: 0, why: ['「安い」 là rẻ. Bạn đang hỏi về số người.', '「安い」 is cheap. You are asking about the number of people.'] },
        ],
      },
      {
        say: { ja: 'ええ、[誰|だれ]もいませんよ。[明日|あした]、[来|き]てみたらどうですか。', meaning: ['Vâng, chẳng có ai. Mai bạn thử tới xem?', 'Yes, nobody is here. Why don’t you come tomorrow?'] }, manner: 'guide',
        ask: ['Nói bạn định mai dậy sớm.', 'Say that you mean to get up early tomorrow.'],
        choices: [
          { ja: 'そうですね。[明日|あした]は[早|はや]く[起|お]きようと[思|おも]います。', meaning: ['Vâng. Tôi định mai dậy sớm.', 'Good idea. I think I will get up early tomorrow.'], fit: 2, why: ['「〜ようと思う」 nêu dự định của mình.', '「〜ようと思う」 states what you intend to do.'] },
          { ja: 'そうですね。[明日|あした]は[早|はや]く[起|お]きたと[思|おも]います。', meaning: ['(sai thì) Vâng. Tôi nghĩ là mai đã dậy sớm.', '(wrong tense) Good idea. I think I got up early tomorrow.'], fit: 1, why: ['「起きた」 là đã dậy. Nói dự định thì dùng 「起きようと思う」.', '「起きた」 is the past. For a plan, use 「起きようと思う」.'] },
          { ja: 'そうですね。[明日|あした]は[遅|おそ]くまで[寝|ね]ようと[思|おも]います。', meaning: ['Vâng. Tôi định mai ngủ tới muộn.', 'Good idea. I think I will sleep late tomorrow.'], fit: 0, why: ['「遅くまで寝る」 là ngủ tới muộn.', '「遅くまで寝る」 is to sleep late.'] },
        ],
      },
    ],
    end: { ja: '[朝|あさ]は[寒|さむ]いので、[暖|あたた]かい[服|ふく]を[着|き]てきてくださいね。', meaning: ['Buổi sáng lạnh nên bạn nhớ mặc ấm tới nhé.', 'Mornings are cold, so please come in warm clothes.'] },
    keep: [['[見|み]せていただけませんか', ['Cho tôi xem được không ạ?', 'Could you show me?']], ['[早|はや]く[起|お]きようと[思|おも]います', ['Tôi định dậy sớm', 'I think I will get up early']]],
    cards: { words: [['見せる', 'みせる', 'cho xem', 'to show'], ['少ない', 'すくない', 'ít', 'few'], ['起きる', 'おきる', 'dậy', 'to get up'], ['暖かい', 'あたたかい', 'ấm', 'warm']], points: [['〜（よ）うと思う', 4], ['〜なら', 4], ['〜たらどう', 4]] },
  },
  {
    id: 'monk5', who: 'monk', level: 5,
    task: ['Hỏi phép trước khi vào trong', 'Ask before you go inside'],
    turns: [
      {
        say: { ja: 'こんにちは。どうぞ、[中|なか]に[入|はい]ってください。', meaning: ['Chào bạn. Mời bạn vào trong.', 'Hello. Please come in.'] }, manner: 'hello',
        ask: ['Hỏi có cởi giày ở đây không.', 'Ask whether you take off your shoes here.'],
        choices: [
          { ja: 'ここで[靴|くつ]を[脱|ぬ]ぎますか。', meaning: ['Mình cởi giày ở đây ạ?', 'Do I take off my shoes here?'], fit: 2, why: ['Giày, quần áo cởi ra đều dùng 「脱ぐ」.', '「脱ぐ」 is for taking off shoes and clothes.'] },
          { ja: 'ここで[靴|くつ]が[脱|ぬ]ぎますか。', meaning: ['(sai trợ từ) Mình cởi giày ở đây ạ?', '(wrong particle) Do I take off my shoes here?'], fit: 1, why: ['Thầy hiểu, nhưng thứ được cởi ra đi với 「を」.', 'He understands, but what you take off goes with 「を」.'] },
          { ja: 'ここで[靴|くつ]を[買|か]いますか。', meaning: ['Mình mua giày ở đây ạ?', 'Do I buy shoes here?'], fit: 0, why: ['「買う」 là mua. Cởi là 「脱ぐ」.', '「買う」 is to buy. To take off is 「脱ぐ」.'] },
        ],
      },
      {
        say: { ja: 'はい、お[願|ねが]いします。', meaning: ['Vâng, nhờ bạn.', 'Yes, please.'] }, manner: 'agree',
        ask: ['Xin phép chụp ảnh bên trong.', 'Ask whether you may take pictures inside.'],
        choices: [
          { ja: '[中|なか]で[写真|しゃしん]を[撮|と]ってもいいですか。', meaning: ['Tôi chụp ảnh bên trong được không ạ?', 'May I take pictures inside?'], fit: 2, why: ['「〜てもいいですか」 là xin phép.', '「〜てもいいですか」 asks for permission.'] },
          { ja: '[中|なか]で[写真|しゃしん]を[撮|と]るもいいですか。', meaning: ['(sai dạng từ) Tôi chụp ảnh bên trong được không ạ?', '(wrong form) May I take pictures inside?'], fit: 1, why: ['Thầy hiểu, nhưng trước 「もいいですか」 là thể て: 「撮ってもいいですか」.', 'He understands, but 「もいいですか」 follows the て form: 「撮ってもいいですか」.'] },
          { ja: '[中|なか]で[写真|しゃしん]を[見|み]ました。', meaning: ['Tôi đã xem ảnh ở bên trong.', 'I saw pictures inside.'], fit: 0, why: ['「見ました」 là đã xem. Bạn đang xin phép chụp.', '「見ました」 is “saw”. You are asking to take some.'] },
        ],
      },
      {
        say: { ja: 'すみません。[中|なか]は、ちょっと…。', meaning: ['Xin lỗi. Bên trong thì hơi…', 'I am sorry. Inside is a little…'] }, manner: 'puzzled',
        ask: ['Thầy từ chối khéo. Nói bạn hiểu và sẽ chụp ở vườn.', 'That was a soft no. Say you see, and take them in the garden.'],
        choices: [
          { ja: 'わかりました。[庭|にわ]で[撮|と]ります。', meaning: ['Tôi hiểu rồi ạ. Tôi chụp ở vườn.', 'I see. I will take them in the garden.'], fit: 2, why: ['「ちょっと…」 bỏ lửng thường là lời từ chối nhẹ.', 'An unfinished 「ちょっと…」 is often a soft no.'] },
          { ja: '「ちょっと」は、どういう[意味|いみ]ですか。', meaning: ['“Hơi…” là ý gì ạ?', 'What do you mean by “a little”?'], fit: 1, why: ['Hỏi lại như vậy sẽ làm thầy khó xử. 「ちょっと…」 ở đây là không được.', 'Asking that is awkward for him. Here, 「ちょっと…」 means no.'] },
          { ja: 'ありがとうございます。[中|なか]で[撮|と]ります。', meaning: ['Cảm ơn thầy. Tôi chụp ở bên trong.', 'Thank you. I will take them inside.'], fit: 0, why: ['Thầy vừa từ chối khéo, nên không chụp bên trong được.', 'He has just declined, so you cannot take pictures inside.'] },
        ],
      },
    ],
    end: { ja: 'ありがとうございます。[今|いま]、[庭|にわ]がきれいですよ。', meaning: ['Cảm ơn bạn. Vườn đang đẹp lắm.', 'Thank you. The garden is beautiful now.'] },
    keep: [['〜てもいいですか', ['Tôi … được không ạ?', 'May I …?']], ['〜は、ちょっと…', ['… thì hơi… (từ chối khéo)', '… is a little… (a soft no)']]],
    cards: { words: [['靴', 'くつ', 'giày', 'shoes'], ['脱ぐ', 'ぬぐ', 'cởi', 'to take off'], ['入る', 'はいる', 'vào', 'to enter'], ['中', 'なか', 'bên trong', 'inside']], points: [['〜てもいい', 5], ['〜てください', 5]] },
  },
  {
    id: 'monk4', who: 'monk', level: 4,
    task: ['Hỏi giờ tham quan và cái cây già', 'Ask about the opening time and the old tree'],
    turns: [
      {
        say: { ja: 'よくいらっしゃいました。[五時|ごじ]に[閉|し]まります。', meaning: ['Chào mừng bạn. 5 giờ là đóng cửa.', 'Welcome. We close at five.'] }, manner: 'hello',
        ask: ['Hỏi trước 5 giờ có xem hết được không.', 'Ask whether you can see everything before five.'],
        choices: [
          { ja: '[五時|ごじ]までに[全部|ぜんぶ][見|み]られますか。', meaning: ['Trước 5 giờ tôi xem hết được không ạ?', 'Can I see everything by five?'], fit: 2, why: ['「までに」 là hạn chót. 「見られる」 là xem được.', '「までに」 sets a deadline. 「見られる」 is “can see”.'] },
          { ja: '[五時|ごじ]まで[全部|ぜんぶ][見|み]られますか。', meaning: ['Tôi xem hết suốt tới 5 giờ được không ạ?', 'Can I see everything until five?'], fit: 1, why: ['「まで」 ở đây hỏi được xem đến mấy giờ. Hỏi có kịp xem hết không thì dùng 「までに」.', '「まで」 asks how long you may look. To ask whether there is time for everything, use 「までに」.'] },
          { ja: '[五時|ごじ]から[全部|ぜんぶ][見|み]られますか。', meaning: ['Từ 5 giờ tôi xem hết được không ạ?', 'Can I see everything from five?'], fit: 0, why: ['「から」 là từ lúc đó. 5 giờ thì đã đóng cửa.', '「から」 means “from”. At five, it is closed.'] },
        ],
      },
      {
        say: { ja: 'ええ、[一時間|いちじかん]あれば[大丈夫|だいじょうぶ]です。', meaning: ['Được, có một tiếng là đủ.', 'Yes, one hour is enough.'] }, manner: 'agree',
        ask: ['Bạn nghe nói cái cây trong vườn nổi tiếng. Gợi chuyện.', 'You have heard that the tree in the garden is famous. Bring it up.'],
        choices: [
          { ja: '[庭|にわ]の[木|き]が[有名|ゆうめい]だそうですね。', meaning: ['Nghe nói cái cây trong vườn nổi tiếng lắm ạ.', 'I hear the tree in the garden is famous.'], fit: 2, why: ['「〜だそうです」 là thuật lại điều nghe được.', '「〜だそうです」 passes on what you heard.'] },
          { ja: '[庭|にわ]の[木|き]が[有名|ゆうめい]なそうですね。', meaning: ['(sai dạng từ) Nghe nói cái cây trong vườn nổi tiếng lắm ạ.', '(wrong form) I hear the tree in the garden is famous.'], fit: 1, why: ['Thầy hiểu, nhưng để thuật lại, 「有名」 đi với 「だ」: 「有名だそうです」.', 'He understands, but to pass on news, 「有名」 takes 「だ」: 「有名だそうです」.'] },
          { ja: '[庭|にわ]に[木|き]がないそうですね。', meaning: ['Nghe nói trong vườn không có cây ạ.', 'I hear there are no trees in the garden.'], fit: 0, why: ['「ない」 là không có.', '「ない」 means there are none.'] },
        ],
      },
      {
        say: { ja: 'はい。[三百年|さんびゃくねん][前|まえ]に[植|う]えられた[木|き]です。', meaning: ['Vâng. Cây được trồng từ 300 năm trước.', 'Yes. It was planted three hundred years ago.'] }, manner: 'guide',
        ask: ['Ngạc nhiên vì con số lớn như vậy.', 'Show surprise at such a big number.'],
        choices: [
          { ja: '[三百年|さんびゃくねん]も[前|まえ]ですか。すごいですね。', meaning: ['Từ tận 300 năm trước ạ? Ghê thật.', 'As long as three hundred years ago? Amazing.'], fit: 2, why: ['「も」 sau con số nhấn rằng như vậy là nhiều.', '「も」 after a number stresses how much it is.'] },
          { ja: '[三百年|さんびゃくねん]が[前|まえ]ですか。すごいですね。', meaning: ['(sai trợ từ) Từ 300 năm trước ạ? Ghê thật.', '(wrong particle) Three hundred years ago? Amazing.'], fit: 1, why: ['Thầy đoán được, nhưng nhấn con số lớn thì dùng 「も」.', 'He can guess, but to stress a big number, use 「も」.'] },
          { ja: '[三百年|さんびゃくねん]だけですか。[新|あたら]しいですね。', meaning: ['Chỉ 300 năm thôi ạ? Mới nhỉ.', 'Only three hundred years? That is new.'], fit: 0, why: ['「だけ」 là chỉ, 「新しい」 là mới.', '「だけ」 means “only”, and 「新しい」 is new.'] },
        ],
      },
    ],
    end: { ja: 'ええ。[今|いま]が[一番|いちばん]きれいです。ゆっくり[見|み]ていってください。', meaning: ['Vâng. Lúc này là đẹp nhất. Bạn cứ thong thả xem nhé.', 'Yes. It is at its most beautiful now. Please take your time.'] },
    keep: [['〜だそうですね', ['Nghe nói …', 'I hear that …']], ['[三百年|さんびゃくねん]も[前|まえ]', ['Từ tận 300 năm trước', 'As long as 300 years ago']]],
    cards: { words: [['閉まる', 'しまる', 'đóng cửa', 'to close'], ['全部', 'ぜんぶ', 'tất cả', 'all'], ['有名', 'ゆうめい', 'nổi tiếng', 'famous'], ['木', 'き', 'cây', 'tree']], points: [['〜までに', 4], ['〜そうだ（nghe kể）', 4], ['〜も（nhấn mạnh lượng）', 4]] },
  },
]
