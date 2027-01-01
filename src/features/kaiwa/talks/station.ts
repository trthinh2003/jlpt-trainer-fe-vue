import type { Talk } from './kit'

export const stationTalks: Talk[] = [
  {
    id: 'clerk', who: 'clerk', level: 5,
    task: ['Mua hai nắm cơm cá hồi', 'Buy two salmon rice balls'],
    turns: [
      {
        say: { ja: 'いらっしゃいませ。', meaning: ['Xin mời!', 'Welcome!'] },
        ask: ['Bạn muốn biết có những loại cơm nắm nào.', 'You want to know which rice balls there are.'],
        choices: [
          { ja: 'どんなおにぎりがありますか。', meaning: ['Có những loại cơm nắm nào ạ?', 'What kinds of rice balls do you have?'], fit: 2, why: ['「どんな＋danh từ」 dùng để hỏi loại, kiểu. Câu này lịch sự và đúng lúc.', '「どんな + noun」 asks what kind. The sentence is polite and fits the moment.'] },
          { ja: 'おにぎり、[何|なに]？', meaning: ['Cơm nắm, gì?', 'Rice balls, what?'], fit: 1, why: ['Người nghe đoán được nhưng câu cụt. Với nhân viên nên nói đủ: 「どんなおにぎりがありますか」.', 'The clerk can guess, but it is cut short. Say the whole sentence: 「どんなおにぎりがありますか」.'] },
          { ja: 'おにぎりは[好|す]きですか。', meaning: ['Bạn có thích cơm nắm không?', 'Do you like rice balls?'], fit: 0, why: ['Câu này hỏi sở thích của nhân viên. Hỏi có những loại nào thì dùng 「どんな〜がありますか」.', 'This asks what the clerk likes. To ask what there is, use 「どんな〜がありますか」.'] },
        ],
      },
      {
        say: { ja: '[鮭|さけ]と[梅|うめ]があります。どちらがいいですか。', meaning: ['Có cá hồi và mơ muối. Bạn chọn loại nào ạ?', 'We have salmon and pickled plum. Which would you like?'] },
        ask: ['Lấy hai nắm vị cá hồi.', 'Take two with salmon.'],
        choices: [
          { ja: '[鮭|さけ]を[二|ふた]つください。', meaning: ['Cho tôi hai nắm cá hồi.', 'Two salmon ones, please.'], fit: 2, why: ['Đúng mẫu mua hàng: món ＋を＋ số lượng ＋ください. Nói 「お願いします」 cũng được.', 'The pattern for buying: item + を + number + ください. 「お願いします」 works, too.'] },
          { ja: '[鮭|さけ]に[二|ふた]つください。', meaning: ['(sai trợ từ) Cho tôi hai nắm cá hồi.', '(wrong particle) Two salmon ones, please.'], fit: 1, why: ['Nhân viên hiểu, nhưng món mình lấy đi với 「を」, không phải 「に」.', 'The clerk understands, but what you take goes with 「を」, not 「に」.'] },
          { ja: '[鮭|さけ]を[二|ふた]つあげます。', meaning: ['Tôi cho bạn hai nắm cá hồi.', 'I will give you two salmon ones.'], fit: 0, why: ['「あげます」 là mình cho người khác. Người mua nói 「ください」.', '「あげます」 means you give something away. A customer says 「ください」.'] },
        ],
      },
      {
        say: { ja: '[二|ふた]つで[二百五十円|にひゃくごじゅうえん]です。[袋|ふくろ]はいりますか。', meaning: ['Hai cái hết 250 yên ạ. Bạn có cần túi không?', 'Two come to 250 yen. Do you need a bag?'] }, manner: 'serve',
        ask: ['Bạn không cần túi.', 'You do not need a bag.'],
        choices: [
          { ja: 'いいえ、[大丈夫|だいじょうぶ]です。', meaning: ['Không cần đâu ạ.', 'No, thank you, I am fine.'], fit: 2, why: ['Ở quầy, 「大丈夫です」 nghĩa là “không cần đâu ạ”. Ngắn mà vẫn lịch sự.', 'At the counter, 「大丈夫です」 means “no, thank you”. Short and still polite.'] },
          { ja: 'いいえ、[違|ちが]います。', meaning: ['Không, sai rồi.', 'No, that is wrong.'], fit: 1, why: ['「違います」 dùng khi điều người ta nói không đúng. Từ chối lời mời thì nói 「大丈夫です」.', '「違います」 says that something is not correct. To turn down an offer, say 「大丈夫です」.'] },
          { ja: '[袋|ふくろ]は[嫌|きら]いです。', meaning: ['Tôi ghét túi.', 'I hate bags.'], fit: 0, why: ['Ngữ pháp đúng nhưng nghe rất lạ. Nhân viên chỉ hỏi bạn có cần túi hay không.', 'The grammar is right, but it sounds odd. The clerk only asked whether you need a bag.'] },
        ],
      },
    ],
    end: { ja: 'ありがとうございました。', meaning: ['Cảm ơn bạn.', 'Thank you very much.'] },
    keep: [['〜を[二|ふた]つください', ['Cho tôi hai cái …', 'Two …, please']], ['いいえ、[大丈夫|だいじょうぶ]です', ['Không cần đâu ạ', 'No, thank you']]],
    cards: { words: [['袋', 'ふくろ', 'túi', 'bag'], ['二つ', 'ふたつ', 'hai cái', 'two (things)'], ['大丈夫', 'だいじょうぶ', 'ổn, không sao', 'all right']], points: [['〜をください', 5]] },
  },
  {
    id: 'clerk4', who: 'clerk', level: 4,
    task: ['Hâm nóng cơm hộp và xin thêm đũa', 'Have a boxed lunch heated and ask for chopsticks'],
    turns: [
      {
        say: { ja: 'いらっしゃいませ。お[弁当|べんとう]は[温|あたた]めますか。', meaning: ['Xin mời. Cơm hộp có hâm nóng không ạ?', 'Welcome. Shall I heat up your lunch?'] },
        ask: ['Bạn muốn hâm nóng.', 'You want it heated.'],
        choices: [
          { ja: 'はい、お[願|ねが]いします。', meaning: ['Vâng, nhờ bạn ạ.', 'Yes, please.'], fit: 2, why: ['Khi người ta đề nghị làm giúp, 「お願いします」 là câu đáp gọn và lịch sự nhất.', 'When someone offers to do something, 「お願いします」 is the shortest polite answer.'] },
          { ja: 'はい、[自分|じぶん]で[温|あたた]めます。', meaning: ['Vâng, tôi sẽ tự hâm.', 'Yes, I will heat it myself.'], fit: 0, why: ['「自分で」 là tự mình làm. Nhờ nhân viên thì nói 「お願いします」.', '「自分で」 means you do it yourself. To have the clerk do it, say 「お願いします」.'] },
          { ja: 'はい、[温|あたた]かいです。', meaning: ['Vâng, nó ấm rồi.', 'Yes, it is warm.'], fit: 0, why: ['「温かい」 là tính từ, tả hộp cơm đang ấm. Nhân viên sẽ tưởng không cần hâm nữa.', '「温かい」 is an adjective. The clerk would think it is warm already.'] },
        ],
      },
      {
        say: { ja: 'はい。お[箸|はし]は[一|ひと]つでよろしいですか。', meaning: ['Vâng. Một đôi đũa là đủ phải không ạ?', 'Certainly. Is one pair of chopsticks enough?'] }, manner: 'serve',
        ask: ['Bạn ăn cùng một người bạn nên cần hai đôi.', 'You are eating with a friend, so you need two.'],
        choices: [
          { ja: '[友達|ともだち]と[食|た]べるので、[二|ふた]つもらえますか。', meaning: ['Tôi ăn với bạn nên cho tôi hai đôi được không?', 'I am eating with a friend, so could I have two?'], fit: 2, why: ['Nêu lý do bằng 「ので」 rồi hỏi 「もらえますか」 nghe rất nhẹ nhàng.', 'A reason with 「ので」 and then 「もらえますか」 sounds considerate.'] },
          { ja: '[二|ふた]つ。', meaning: ['Hai.', 'Two.'], fit: 1, why: ['Đủ ý nhưng cộc lốc. Thêm 「もらえますか」 là thành lời nhờ lịch sự.', 'The meaning is there, but it is blunt. 「もらえますか」 turns it into a polite request.'] },
          { ja: '[友達|ともだち]が[食|た]べたので、[二|ふた]つあります。', meaning: ['Bạn tôi ăn rồi nên có hai đôi.', 'My friend ate, so there are two.'], fit: 0, why: ['「食べた」 là đã ăn xong, còn 「あります」 chỉ nói là có sẵn. Câu này không xin thêm đũa.', '「食べた」 says the meal is over, and 「あります」 only says that they exist. It does not ask for more.'] },
        ],
      },
      {
        say: { ja: 'かしこまりました。ポイントカードはお[持|も]ちですか。', meaning: ['Vâng ạ. Bạn có thẻ tích điểm không?', 'Certainly. Do you have a point card?'] },
        ask: ['Bạn không có thẻ.', 'You do not have one.'],
        choices: [
          { ja: 'いえ、[持|も]っていません。', meaning: ['Không, tôi không có.', 'No, I do not have one.'], fit: 2, why: ['“Đang có” là 「持っている」, nên phủ định là 「持っていません」.', 'To have something is 「持っている」, so the negative is 「持っていません」.'] },
          { ja: 'いえ、[持|も]ちません。', meaning: ['Không, tôi không mang.', 'No, I do not carry one.'], fit: 1, why: ['Câu này nói về thói quen hoặc ý định. Nói bây giờ không có thì dùng 「持っていません」.', 'This is about a habit or a plan. For what you have now, say 「持っていません」.'] },
          { ja: 'はい、お[持|も]ちです。', meaning: ['Vâng, quý khách có ạ.', 'Yes, the customer has one.'], fit: 0, why: ['「お持ちです」 là kính ngữ, chỉ nói về người khác. Mà bạn cũng đâu có thẻ.', '「お持ちです」 is honorific and only for other people. And you do not have a card.'] },
        ],
      },
    ],
    end: { ja: 'ありがとうございます。[熱|あつ]いので、お[気|き]をつけください。', meaning: ['Cảm ơn bạn. Hộp cơm nóng, bạn cẩn thận nhé.', 'Thank you. It is hot, so please be careful.'] },
    keep: [['[二|ふた]つもらえますか', ['Cho tôi hai cái được không?', 'Could I have two?']], ['いえ、[持|も]っていません', ['Không, tôi không có', 'No, I do not have one']]],
    cards: { words: [['お弁当', 'おべんとう', 'cơm hộp', 'boxed lunch'], ['友達', 'ともだち', 'bạn bè', 'friend'], ['持つ', 'もつ', 'cầm, có', 'to hold, to have'], ['熱い', 'あつい', 'nóng', 'hot']], points: [['〜ので', 4], ['〜ている', 5]] },
  },
  {
    id: 'florist', who: 'florist', level: 5,
    task: ['Mua hoa tặng mẹ', 'Buy flowers for your mother'],
    turns: [
      {
        say: { ja: 'いらっしゃいませ。プレゼントですか。', meaning: ['Chào bạn. Bạn mua làm quà à?', 'Welcome. Is it a present?'] },
        ask: ['Bạn muốn mua hoa tặng mẹ mình.', 'You want to give flowers to your mother.'],
        choices: [
          { ja: 'はい。[母|はは]に[花|はな]をあげたいです。', meaning: ['Vâng. Tôi muốn tặng hoa cho mẹ.', 'Yes. I want to give my mother flowers.'], fit: 2, why: ['「に」 chỉ người nhận. Nói về mẹ mình với người ngoài thì dùng 「母」, nghe chững chạc hơn 「お母さん」.', '「に」 marks the person who receives. To others, call your own mother 「母」. It sounds more grown-up than 「お母さん」.'] },
          { ja: 'はい。[母|はは]に[花|はな]がほしいです。', meaning: ['(sai động từ) Vâng. Tôi muốn có hoa cho mẹ.', '(wrong verb) Yes. I want flowers to my mother.'], fit: 1, why: ['Cô đoán được, nhưng 「ほしい」 là mình muốn có. Muốn tặng thì nói 「あげたい」.', 'She can guess, but 「ほしい」 means you want to have something. To give, say 「あげたい」.'] },
          { ja: 'はい。[母|はは]に[花|はな]をもらいました。', meaning: ['Vâng. Tôi được mẹ tặng hoa.', 'Yes. I got flowers from my mother.'], fit: 0, why: ['「もらう」 là nhận. Câu này đổi chỗ người tặng và người nhận.', '「もらう」 means to receive. This swaps the giver and the receiver.'] },
        ],
      },
      {
        say: { ja: 'いいですね。お[母|かあ]さんは[何色|なにいろ]が[好|す]きですか。', meaning: ['Hay quá. Mẹ bạn thích màu gì?', 'How nice. What color does your mother like?'] },
        ask: ['Mẹ bạn thích màu hồng.', 'She likes pink.'],
        choices: [
          { ja: 'ピンクが[好|す]きです。', meaning: ['Mẹ tôi thích màu hồng.', 'She likes pink.'], fit: 2, why: ['「好き」 đi với 「が」. Đang nói về mẹ rồi nên bỏ chủ ngữ vẫn rõ.', '「好き」 goes with 「が」. You are already talking about her, so the subject can be left out.'] },
          { ja: 'ピンクに[好|す]きです。', meaning: ['(sai trợ từ) Thích màu hồng.', '(wrong particle) Likes pink.'], fit: 1, why: ['Người nghe vẫn hiểu, nhưng thứ mình thích phải đi với 「が」, không phải 「に」.', 'It is understood, but the thing you like takes 「が」, not 「に」.'] },
          { ja: 'はい、[好|す]きです。', meaning: ['Vâng, mẹ tôi thích.', 'Yes, she does.'], fit: 0, why: ['Người ta hỏi “màu nào” nên đáp “vâng” là lạc câu hỏi. Hãy nói tên màu.', 'The question is “which color”, so “yes” does not answer it. Name the color.'] },
        ],
      },
      {
        say: { ja: 'では、この[花|はな]はどうですか。[千円|せんえん]です。', meaning: ['Vậy hoa này thì sao? 1.000 yên.', 'Then how about these flowers? They are 1,000 yen.'] }, manner: 'guide',
        ask: ['Bạn ưng rồi, lấy bó đó.', 'You like them. Take them.'],
        choices: [
          { ja: 'きれいですね。それをください。', meaning: ['Đẹp quá. Cho tôi bó đó.', 'They are beautiful. I will take them.'], fit: 2, why: ['Khen một câu rồi mua rất tự nhiên. Hoa ở gần người bán nên dùng 「それ」.', 'A short compliment before buying sounds natural. The flowers are near the florist, so it is 「それ」.'] },
          { ja: 'それ。', meaning: ['Cái đó.', 'That.'], fit: 1, why: ['Hiểu được nhưng cộc lốc. Thêm 「をください」 là đủ lịch sự.', 'It is understood, but blunt. Adding 「をください」 makes it polite.'] },
          { ja: 'いいえ、いいです。', meaning: ['Không, thôi ạ.', 'No, thank you.'], fit: 0, why: ['「いい」 nghĩa là “tốt”, nhưng 「いいえ、いいです」 lại là lời từ chối. Bạn đang muốn mua mà.', '「いい」 means “good”, yet 「いいえ、いいです」 turns the offer down. You wanted to buy them.'] },
        ],
      },
    ],
    end: { ja: 'ありがとうございました。また[来|き]てください。', meaning: ['Cảm ơn bạn. Lần sau lại ghé nhé.', 'Thank you very much. Please come again.'] },
    keep: [['〜に〜をあげたいです', ['Tôi muốn tặng … cho …', 'I want to give … to …']], ['それをください', ['Cho tôi cái đó', 'I will take that one']]],
    cards: { words: [['花', 'はな', 'hoa', 'flower'], ['きれい', 'きれい', 'đẹp', 'beautiful'], ['好き', 'すき', 'thích', 'to like'], ['お母さん', 'おかあさん', 'mẹ', 'mother']], points: [['〜たい', 5], ['〜をください', 5]] },
  },
  {
    id: 'florist4', who: 'florist', level: 4,
    task: ['Chọn hoa đi thăm bạn nằm viện', 'Choose flowers for a friend in hospital'],
    turns: [
      {
        say: { ja: 'いらっしゃいませ。どんな[花|はな]をお[探|さが]しですか。', meaning: ['Chào bạn. Bạn đang tìm loại hoa nào?', 'Welcome. What kind of flowers are you looking for?'] },
        ask: ['Bạn của bạn nằm viện. Nói là bạn muốn mang hoa tới thăm.', 'Your friend is in hospital. Say that you want to bring flowers on your visit.'],
        choices: [
          { ja: '[友達|ともだち]が[入院|にゅういん]したので、お[見舞|みま]いに[持|も]って[行|い]きたいんです。', meaning: ['Bạn tôi nằm viện nên tôi muốn mang tới thăm.', 'My friend is in hospital, so I want to take some on my visit.'], fit: 2, why: ['「ので」 nêu lý do nhẹ nhàng, 「〜たいんです」 giải thích điều bạn cần.', '「ので」 gives the reason gently, and 「〜たいんです」 explains what you need.'] },
          { ja: '[友達|ともだち]が[入院|にゅういん]したのに、お[見舞|みま]いに[持|も]って[行|い]きたいんです。', meaning: ['Bạn tôi nằm viện, thế mà tôi muốn mang tới thăm.', 'Although my friend is in hospital, I want to take some.'], fit: 1, why: ['「のに」 là “thế mà”, dùng cho điều trái với mong đợi. Nêu lý do thì dùng 「ので」.', '「のに」 means “even though”. To give a reason, use 「ので」.'] },
          { ja: '[友達|ともだち]を[入院|にゅういん]させたので、お[見舞|みま]いに[持|も]って[行|い]きたいんです。', meaning: ['Tôi đã bắt bạn tôi nhập viện nên muốn mang tới thăm.', 'I made my friend go into hospital, so I want to take some.'], fit: 0, why: ['「させた」 là thể sai khiến. Nghe như chính bạn bắt người ta nhập viện.', '「させた」 is causative. It sounds as if you made your friend go there.'] },
        ],
      },
      {
        say: { ja: 'それなら、においが[強|つよ]くない[花|はな]のほうがいいですよ。', meaning: ['Nếu vậy thì nên chọn hoa không nặng mùi.', 'In that case, flowers without a strong smell are better.'] }, manner: 'guide',
        ask: ['Nhờ cô chọn giúp trong khoảng hai nghìn yên.', 'Ask her to choose for about 2,000 yen.'],
        choices: [
          { ja: 'じゃあ、[二千円|にせんえん]ぐらいで[選|えら]んでもらえますか。', meaning: ['Vậy chị chọn giúp tôi trong khoảng 2.000 yên được không?', 'Then could you choose some for about 2,000 yen?'], fit: 2, why: ['「〜てもらえますか」 là cách nhờ lịch sự mà không quá trang trọng.', '「〜てもらえますか」 is a polite request that is not too formal.'] },
          { ja: 'じゃあ、[二千円|にせんえん]ぐらいで[選|えら]びなさい。', meaning: ['Vậy hãy chọn trong khoảng 2.000 yên đi.', 'Then choose some for about 2,000 yen.'], fit: 1, why: ['「〜なさい」 là lời bố mẹ, thầy cô bảo trẻ con. Nhờ người lạ thì dùng 「〜てもらえますか」.', '「〜なさい」 is what parents and teachers say to children. Ask a stranger with 「〜てもらえますか」.'] },
          { ja: 'じゃあ、[二千円|にせんえん]ぐらいで[選|えら]んであげます。', meaning: ['Vậy để tôi chọn giúp cho, khoảng 2.000 yên.', 'Then I will choose some for you, about 2,000 yen.'], fit: 0, why: ['「〜てあげます」 là mình làm giúp người khác. Ở đây bạn mới là người nhờ.', '「〜てあげます」 means you do it for someone else. Here you are the one asking.'] },
        ],
      },
      {
        say: { ja: 'はい。カードを[付|つ]けることもできますよ。', meaning: ['Vâng. Có thể kèm một tấm thiệp nữa đấy.', 'Sure. We can add a card, too.'] },
        ask: ['Bạn muốn viết thiệp ngay tại đây. Xin phép cô.', 'You want to write the card right here. Ask if you may.'],
        choices: [
          { ja: 'いいですね。ここで[書|か]いてもいいですか。', meaning: ['Hay quá. Tôi viết ở đây được không?', 'That is nice. May I write it here?'], fit: 2, why: ['「〜てもいいですか」 là câu xin phép thông dụng nhất.', '「〜てもいいですか」 is the most common way to ask for permission.'] },
          { ja: 'いいですね。ここで[書|か]いてはいけませんか。', meaning: ['Hay quá. Tôi không được viết ở đây à?', 'That is nice. Am I not allowed to write it here?'], fit: 1, why: ['Câu này nghe như bạn nghĩ là bị cấm. Xin phép thì hỏi 「〜てもいいですか」.', 'It sounds as if you think it is forbidden. To ask for permission, say 「〜てもいいですか」.'] },
          { ja: 'いいですね。ここで[書|か]いてくれました。', meaning: ['Hay quá. Người ta đã viết ở đây cho tôi.', 'That is nice. Someone wrote it here for me.'], fit: 0, why: ['「〜てくれました」 kể rằng ai đó đã làm giúp mình rồi. Bạn đang muốn tự viết.', '「〜てくれました」 says that someone already did it for you. You want to write it yourself.'] },
        ],
      },
    ],
    end: { ja: 'もちろんです。お[友達|ともだち]、[早|はや]く[元気|げんき]になるといいですね。', meaning: ['Tất nhiên rồi. Mong bạn của bạn mau khỏe nhé.', 'Of course. I hope your friend gets well soon.'] },
    keep: [['〜てもらえますか', ['… giúp tôi được không?', 'Could you … for me?']], ['〜てもいいですか', ['Tôi … được không?', 'May I …?']]],
    cards: { words: [['入院', 'にゅういん', 'nhập viện', 'going into hospital'], ['選ぶ', 'えらぶ', 'chọn', 'to choose'], ['お見舞い', 'おみまい', 'thăm người ốm', 'visiting a sick person'], ['付ける', 'つける', 'gắn kèm', 'to attach']], points: [['〜ので', 4], ['〜てもらう', 4], ['〜てもいい', 5]] },
  },
  {
    id: 'student5', who: 'student', level: 5,
    task: ['Rủ nhau đi ăn trưa với Yui', 'Have lunch with Yui'],
    turns: [
      {
        say: { ja: 'こんにちは。[今|いま]、[暇|ひま]ですか。', meaning: ['Chào bạn. Giờ bạn có rảnh không?', 'Hello. Are you free now?'] }, manner: 'hello',
        ask: ['Bạn đang rảnh. Đáp rồi hỏi lại Yui.', 'You are free. Answer, then ask Yui.'],
        choices: [
          { ja: 'はい、[暇|ひま]です。ゆいちゃんは？', meaning: ['Vâng, mình rảnh. Còn Yui?', 'Yes, I am. And you, Yui?'], fit: 2, why: ['Đáp xong hỏi lại 「〜は？」 là câu chuyện tự nhiên tiếp tục.', 'Answer, then ask back with 「〜は？」, and the talk goes on naturally.'] },
          { ja: 'はい、[暇|ひま]でした。ゆいちゃんは？', meaning: ['Vâng, mình đã rảnh. Còn Yui?', 'Yes, I was free. And you, Yui?'], fit: 1, why: ['「でした」 là quá khứ. Yui hỏi bây giờ nên dùng 「です」.', '「でした」 is the past. Yui asks about now, so use 「です」.'] },
          { ja: 'はい、[上手|じょうず]です。ゆいちゃんは？', meaning: ['Vâng, mình giỏi. Còn Yui?', 'Yes, I am good at it. And you, Yui?'], fit: 0, why: ['「上手」 là giỏi việc gì đó. Rảnh rỗi là 「暇」.', '「上手」 means good at something. Being free is 「暇」.'] },
        ],
      },
      {
        say: { ja: '[私|わたし]も[暇|ひま]です。[一緒|いっしょ]に[昼|ひる]ご[飯|はん]を[食|た]べませんか。', meaning: ['Mình cũng rảnh. Mình đi ăn trưa cùng nhau không?', 'I am free, too. Would you like to have lunch together?'] },
        ask: ['Bạn đồng ý.', 'You say yes.'],
        choices: [
          { ja: 'いいですね。[食|た]べましょう。', meaning: ['Hay đấy. Đi ăn thôi.', 'Good idea. Let us eat.'], fit: 2, why: ['Được rủ bằng 「〜ませんか」 thì đáp 「いいですね」 rồi 「〜ましょう」.', 'When invited with 「〜ませんか」, answer 「いいですね」 and then 「〜ましょう」.'] },
          { ja: 'はい、[食|た]べるです。', meaning: ['(sai ngữ pháp) Vâng, mình ăn.', '(wrong grammar) Yes, I eat.'], fit: 1, why: ['Yui hiểu, nhưng động từ không đi thẳng với 「です」. Nói 「食べます」, hay hơn nữa là 「食べましょう」.', 'Yui understands, but a plain verb does not take 「です」. Say 「食べます」 or, better, 「食べましょう」.'] },
          { ja: 'はい、[食|た]べました。', meaning: ['Vâng, mình ăn rồi.', 'Yes, I have eaten.'], fit: 0, why: ['「食べました」 là đã ăn xong. Yui sẽ tưởng bạn không đi nữa.', '「食べました」 says you have already eaten. Yui would think you are not coming.'] },
        ],
      },
      {
        say: { ja: '[何|なに]が[食|た]べたいですか。', meaning: ['Bạn muốn ăn gì?', 'What do you want to eat?'] },
        ask: ['Bạn muốn ăn ramen.', 'You want ramen.'],
        choices: [
          { ja: 'ラーメンが[食|た]べたいです。', meaning: ['Mình muốn ăn ramen.', 'I want to eat ramen.'], fit: 2, why: ['Được hỏi 「何が食べたい」 thì thay tên món vào chỗ 「何」 là xong.', 'The question is 「何が食べたい」. Put the dish in place of 「何」 and you are done.'] },
          { ja: 'ラーメンに[食|た]べたいです。', meaning: ['(sai trợ từ) Mình muốn ăn ramen.', '(wrong particle) I want to eat ramen.'], fit: 1, why: ['Yui hiểu, nhưng món muốn ăn đi với 「が」 hoặc 「を」, không phải 「に」.', 'Yui understands, but what you want to eat takes 「が」 or 「を」, not 「に」.'] },
          { ja: 'ラーメンを[食|た]べました。', meaning: ['Mình đã ăn ramen.', 'I ate ramen.'], fit: 0, why: ['Đây là chuyện đã qua. Nói điều muốn làm thì dùng 「〜たいです」.', 'This is in the past. For a wish, use 「〜たいです」.'] },
        ],
      },
    ],
    end: { ja: 'いいですね。じゃあ、[行|い]きましょう。', meaning: ['Được đấy. Vậy mình đi thôi.', 'Sounds good. Then let us go.'] },
    keep: [['[一緒|いっしょ]に〜ませんか', ['Cùng … không?', 'Would you like to … together?']], ['〜が[食|た]べたいです', ['Mình muốn ăn …', 'I want to eat …']]],
    cards: { words: [['暇', 'ひま', 'rảnh rỗi', 'free time'], ['今', 'いま', 'bây giờ', 'now'], ['食べる', 'たべる', 'ăn', 'to eat'], ['行く', 'いく', 'đi', 'to go']], points: [['〜ませんか', 5], ['〜ましょう', 5], ['〜たい', 5]] },
  },
  {
    id: 'student', who: 'student', level: 4,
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
  {
    id: 'granny5', who: 'granny', level: 5,
    task: ['Chỉ đường cho bà cụ', 'Give an elderly lady directions'],
    turns: [
      {
        say: { ja: 'すみません。[駅|えき]はどこですか。', meaning: ['Xin lỗi cháu. Nhà ga ở đâu?', 'Excuse me. Where is the station?'] },
        ask: ['Ga nằm ở cuối phố. Chỉ cho bà.', 'The station is at the end of the street. Show her.'],
        choices: [
          { ja: 'あそこです。まっすぐ[行|い]ってください。', meaning: ['Ở đằng kia ạ. Bà đi thẳng nhé.', 'It is over there. Please go straight.'], fit: 2, why: ['「あそこ」 chỉ nơi xa cả hai người. 「〜てください」 chỉ dẫn lịch sự.', '「あそこ」 is far from both of you. 「〜てください」 gives directions politely.'] },
          { ja: 'あそこ。まっすぐ。', meaning: ['Kia. Thẳng.', 'There. Straight.'], fit: 1, why: ['Bà hiểu, nhưng với người lớn tuổi nên nói đủ câu có 「です」 và 「ください」.', 'She understands, but use full sentences with 「です」 and 「ください」 for an older person.'] },
          { ja: 'ここです。まっすぐ[行|い]ってください。', meaning: ['Ở ngay đây ạ. Bà đi thẳng nhé.', 'It is right here. Please go straight.'], fit: 0, why: ['「ここ」 là ngay chỗ mình đứng. Nhà ga ở xa nên nói 「あそこ」.', '「ここ」 is where you stand. The station is far away, so say 「あそこ」.'] },
        ],
      },
      {
        say: { ja: 'ここから[近|ちか]いですか。', meaning: ['Từ đây có gần không?', 'Is it near here?'] },
        ask: ['Đi bộ khoảng năm phút.', 'It is about five minutes on foot.'],
        choices: [
          { ja: 'はい、[歩|ある]いて[五分|ごふん]ぐらいです。', meaning: ['Vâng, đi bộ khoảng năm phút ạ.', 'Yes, it is about five minutes on foot.'], fit: 2, why: ['「歩いて＋thời gian」 là cách nói quãng đường khi đi bộ.', '「歩いて + time」 tells how far something is on foot.'] },
          { ja: 'はい、[歩|ある]くで[五分|ごふん]ぐらいです。', meaning: ['(sai dạng từ) Vâng, đi bộ khoảng năm phút.', '(wrong form) Yes, about five minutes on foot.'], fit: 1, why: ['Bà đoán được, nhưng động từ phải đổi sang thể て: 「歩いて」.', 'She can guess, but the verb needs its て-form: 「歩いて」.'] },
          { ja: 'はい、[歩|ある]いて[五時|ごじ]ぐらいです。', meaning: ['Vâng, đi bộ vào khoảng 5 giờ ạ.', 'Yes, it is around five o’clock on foot.'], fit: 0, why: ['「五時」 là lúc 5 giờ. Năm phút là 「五分」.', '「五時」 is five o’clock. Five minutes is 「五分」.'] },
        ],
      },
      {
        say: { ja: 'ありがとう。[親切|しんせつ]ですね。', meaning: ['Cảm ơn cháu. Cháu tốt bụng quá.', 'Thank you. You are kind.'] }, manner: 'agree',
        ask: ['Đáp lại lời cảm ơn.', 'Answer her thanks.'],
        choices: [
          { ja: 'いいえ、どういたしまして。', meaning: ['Dạ, không có gì ạ.', 'Not at all. You are welcome.'], fit: 2, why: ['Câu đáp quen thuộc khi được cảm ơn. 「いいえ」 còn tỏ ý khiêm tốn.', 'The usual answer to thanks. 「いいえ」 also sounds modest.'] },
          { ja: 'はい、[親切|しんせつ]です。', meaning: ['Vâng, cháu tốt bụng ạ.', 'Yes, I am kind.'], fit: 1, why: ['Nghe như tự khen mình. Được khen thì người Nhật thường đáp 「いいえ」.', 'It sounds like praising yourself. People usually answer praise with 「いいえ」.'] },
          { ja: 'いただきます。', meaning: ['Cháu xin phép ăn ạ.', '(said before eating)'], fit: 0, why: ['Câu này thường nói trước khi ăn. Đáp lời cảm ơn thì nói 「どういたしまして」.', 'People say this before a meal. To answer thanks, say 「どういたしまして」.'] },
        ],
      },
    ],
    end: { ja: 'じゃあ、さようなら。', meaning: ['Vậy bà đi nhé.', 'Well then, goodbye.'] },
    keep: [['まっすぐ[行|い]ってください', ['Xin đi thẳng', 'Please go straight']], ['[歩|ある]いて〜ぐらいです', ['Đi bộ khoảng …', 'It is about … on foot']]],
    cards: { words: [['駅', 'えき', 'nhà ga', 'station'], ['近い', 'ちかい', 'gần', 'near'], ['歩く', 'あるく', 'đi bộ', 'to walk'], ['まっすぐ', 'まっすぐ', 'thẳng', 'straight']], points: [['〜てください', 5], ['〜くらい／〜ぐらい', 5]] },
  },
  {
    id: 'granny', who: 'granny', level: 4,
    task: ['Chỉ đường cho bà cụ', 'Give an elderly lady directions'],
    turns: [
      {
        say: { ja: 'あのう、すみません。ひばり[駅|えき]へはどう[行|い]けばいいですか。', meaning: ['À, xin lỗi cháu. Tới ga Hibari thì đi thế nào?', 'Um, excuse me. How do I get to Hibari Station?'] },
        ask: ['Nhìn về cuối phố rồi chỉ đường cho bà.', 'Look to the end of the street, then give directions.'],
        choices: [
          { ja: 'まっすぐ[行|い]って、[信号|しんごう]を[渡|わた]ってください。', meaning: ['Bà đi thẳng rồi sang đường ở chỗ đèn tín hiệu ạ.', 'Go straight and cross at the traffic light.'], fit: 2, why: ['Nối hai bước bằng thể て, kết thúc bằng 「てください」. Rõ ràng và lịch sự.', 'The て-form joins two steps, and 「てください」 ends the sentence. Clear and polite.'] },
          { ja: 'まっすぐ[行|い]って、[橋|はし]を[渡|わた]ってください。', meaning: ['Bà đi thẳng rồi qua cầu ạ.', 'Go straight and cross the bridge.'], fit: 0, why: ['Câu đúng ngữ pháp, nhưng ở đây không có cây cầu nào. Trước ga chỉ có đèn tín hiệu: 「信号」.', 'The grammar is right, but there is no bridge here. In front of the station is a traffic light: 「信号」.'] },
          { ja: 'まっすぐ[行|い]け。', meaning: ['Đi thẳng!', 'Go straight!'], fit: 1, why: ['Hướng thì đúng, nhưng 「行け」 là mệnh lệnh, rất thô với người lớn tuổi. Câu cũng thiếu bước sang đường.', 'The direction is right, but 「行け」 is a command and very rude to an older person. It also leaves out the crossing.'] },
        ],
      },
      {
        say: { ja: 'ご[親切|しんせつ]に、どうもありがとう。', meaning: ['Cháu tốt bụng quá, cảm ơn cháu.', 'How kind of you. Thank you very much.'] }, manner: 'agree',
        ask: ['Chào bà.', 'Say goodbye.'],
        choices: [
          { ja: 'いいえ。お[気|き]をつけて。', meaning: ['Không có gì ạ. Bà đi cẩn thận.', 'Not at all. Take care.'], fit: 2, why: ['Ngắn gọn và ấm áp. 「お気をつけて」 là lời chào người sắp đi.', 'Short and warm. 「お気をつけて」 is for someone who is about to leave.'] },
          { ja: 'ご[苦労様|くろうさま]でした。', meaning: ['Vất vả cho bà rồi.', 'Good work today.'], fit: 0, why: ['Câu này thường là cấp trên nói với cấp dưới khi xong việc. Với bà cụ vừa hỏi đường thì lạc ý.', 'A superior usually says this to staff after work. It does not fit a lady who asked for directions.'] },
          { ja: 'おやすみなさい。', meaning: ['Chúc ngủ ngon.', 'Good night.'], fit: 0, why: ['Chỉ dùng trước khi đi ngủ hoặc khi chia tay lúc khuya. Bây giờ đang là ban ngày.', 'This is for bedtime or for parting late at night. It is daytime now.'] },
        ],
      },
    ],
    end: { ja: 'では、[行|い]ってみますね。', meaning: ['Vậy bà đi thử nhé.', 'Then I will go that way.'] },
    keep: [['まっすぐ[行|い]って、〜を[渡|わた]る', ['Đi thẳng rồi băng qua …', 'Go straight and cross …']], ['お[気|き]をつけて', ['Đi cẩn thận nhé', 'Take care on your way']]],
    cards: { words: [['まっすぐ', 'まっすぐ', 'đi thẳng', 'straight'], ['渡る', 'わたる', 'băng qua', 'to cross'], ['信号', 'しんごう', 'đèn tín hiệu', 'traffic light'], ['駅', 'えき', 'nhà ga', 'station']], points: [['〜てください', 5], ['〜ば', 4], ['〜てみる', 4]] },
  },
  {
    id: 'officer', who: 'officer', level: 5,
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
  {
    id: 'officer4', who: 'officer', level: 4,
    task: ['Giao chiếc ví nhặt được', 'Hand in a wallet you found'],
    turns: [
      {
        say: { ja: 'こんにちは。どうしましたか。', meaning: ['Chào bạn. Có chuyện gì vậy?', 'Hello. What is the matter?'] },
        ask: ['Bạn nhặt được một chiếc ví trước ga.', 'You found a wallet in front of the station.'],
        choices: [
          { ja: '[駅|えき]の[前|まえ]で[財布|さいふ]を[拾|ひろ]ったんですが…。', meaning: ['Cháu nhặt được chiếc ví ở trước ga ạ…', 'I found a wallet in front of the station…'], fit: 2, why: ['Nêu chuyện bằng 「〜んですが…」 rồi dừng lại để chú ấy hỏi tiếp.', 'State it with 「〜んですが…」 and stop, so the officer can ask on.'] },
          { ja: '[駅|えき]の[前|まえ]に[財布|さいふ]を[拾|ひろ]ったんですが…。', meaning: ['(sai trợ từ) Cháu nhặt được ví trước ga ạ…', '(wrong particle) I found a wallet in front of the station…'], fit: 1, why: ['Nơi diễn ra hành động đi với 「で」, không phải 「に」.', 'The place where something happens takes 「で」, not 「に」.'] },
          { ja: '[駅|えき]の[前|まえ]で[財布|さいふ]を[落|お]としたんですが…。', meaning: ['Cháu đánh rơi ví ở trước ga ạ…', 'I dropped my wallet in front of the station…'], fit: 0, why: ['「落とす」 là đánh rơi. Nhặt được là 「拾う」.', '「落とす」 is to drop. To pick up is 「拾う」.'] },
        ],
      },
      {
        say: { ja: 'ありがとうございます。いつごろ[拾|ひろ]いましたか。', meaning: ['Cảm ơn bạn. Bạn nhặt được lúc nào?', 'Thank you. About when did you find it?'] },
        ask: ['Khoảng mười phút trước, theo bạn nhớ.', 'About ten minutes ago, as far as you remember.'],
        choices: [
          { ja: '[十分|じゅっぷん]ぐらい[前|まえ]だと[思|おも]います。', meaning: ['Cháu nghĩ là khoảng mười phút trước.', 'I think it was about ten minutes ago.'], fit: 2, why: ['Trước 「と思います」, danh từ cần có 「だ」.', 'Before 「と思います」, a noun needs 「だ」.'] },
          { ja: '[十分|じゅっぷん]ぐらい[前|まえ]と[思|おも]います。', meaning: ['(thiếu だ) Cháu nghĩ khoảng mười phút trước.', '(だ is missing) I think about ten minutes ago.'], fit: 1, why: ['Vẫn hiểu, nhưng sau danh từ phải có 「だ」: 「前だと思います」.', 'It is understood, but a noun needs 「だ」: 「前だと思います」.'] },
          { ja: '[十分|じゅっぷん]ぐらいかかると[思|おも]います。', meaning: ['Cháu nghĩ mất khoảng mười phút.', 'I think it takes about ten minutes.'], fit: 0, why: ['「かかる」 là mất bao lâu. Chú ấy hỏi thời điểm.', '「かかる」 is how long something takes. He asked when it was.'] },
        ],
      },
      {
        say: { ja: '[分|わ]かりました。ここに[名前|なまえ]を[書|か]いてもらえますか。', meaning: ['Tôi hiểu rồi. Bạn ghi tên vào đây giúp tôi nhé?', 'I see. Could you write your name here?'] }, manner: 'serve',
        ask: ['Bạn đồng ý, nhưng không mang bút.', 'You agree, but you have no pen.'],
        choices: [
          { ja: 'はい。ペンを[貸|か]してもらえますか。', meaning: ['Vâng. Chú cho cháu mượn bút được không ạ?', 'Sure. Could you lend me a pen?'], fit: 2, why: ['「貸す」 là cho mượn. Nhờ người khác cho mượn thì nói 「貸してもらえますか」.', '「貸す」 is to lend. Ask someone to lend with 「貸してもらえますか」.'] },
          { ja: 'はい。ペンを[借|か]りてもらえますか。', meaning: ['Vâng. Chú đi mượn bút giúp cháu được không ạ?', 'Sure. Could you borrow a pen for me?'], fit: 1, why: ['「借りる」 là đi mượn. Câu này thành nhờ chú ấy đi mượn của người khác.', '「借りる」 is to borrow. This asks him to borrow one from someone else.'] },
          { ja: 'はい。ペンを[返|かえ]してもらえますか。', meaning: ['Vâng. Chú trả lại bút cho cháu được không ạ?', 'Sure. Could you give me back my pen?'], fit: 0, why: ['「返す」 là trả lại. Chú ấy đâu có giữ bút của bạn.', '「返す」 is to return something. He does not have your pen.'] },
        ],
      },
    ],
    end: { ja: 'どうぞ。[落|お]とした[人|ひと]が[見|み]つかったら、[連絡|れんらく]しますね。', meaning: ['Đây bạn. Tìm được người đánh rơi thì tôi sẽ báo nhé.', 'Here you are. I will let you know when we find the owner.'] },
    keep: [['〜んですが…', ['Chuyện là … (mở lời)', 'The thing is, … (to begin)']], ['〜を[貸|か]してもらえますか', ['Cho tôi mượn … được không?', 'Could you lend me …?']]],
    cards: { words: [['財布', 'さいふ', 'ví', 'wallet'], ['拾う', 'ひろう', 'nhặt', 'to pick up'], ['貸す', 'かす', 'cho mượn', 'to lend'], ['連絡', 'れんらく', 'liên lạc', 'contact']], points: [['〜と思う', 4], ['〜たら', 4], ['〜んです／〜のです', 4]] },
  },
  {
    id: 'attendant5', who: 'attendant', level: 5,
    task: ['Hỏi tàu đi ga Midori', 'Ask about the train to Midori'],
    turns: [
      {
        ask: ['Hỏi xem tàu nào đi ga Midori.', 'Ask which train goes to Midori Station.'],
        choices: [
          { ja: 'すみません。みどり[駅|えき]へ[行|い]く[電車|でんしゃ]はどれですか。', meaning: ['Xin lỗi, tàu nào đi ga Midori ạ?', 'Excuse me. Which train goes to Midori Station?'], fit: 2, why: ['「どれ」 hỏi cái nào trong nhiều cái. Mở lời bằng 「すみません」 là lịch sự.', '「どれ」 asks which one of several. Starting with 「すみません」 is polite.'] },
          { ja: 'すみません。みどり[駅|えき]へ[行|い]く[電車|でんしゃ]はだれですか。', meaning: ['Xin lỗi, tàu đi ga Midori là ai ạ?', 'Excuse me. Who is the train to Midori Station?'], fit: 1, why: ['「だれ」 là ai, chỉ dùng cho người. Hỏi đồ vật thì dùng 「どれ」.', '「だれ」 means who. For things, use 「どれ」.'] },
          { ja: 'すみません。みどり[駅|えき]から[来|き]ましたか。', meaning: ['Xin lỗi, chị từ ga Midori tới à?', 'Excuse me. Did you come from Midori Station?'], fit: 0, why: ['「から」 là từ đâu tới. Nơi muốn đến thì dùng 「へ」.', '「から」 is where someone comes from. For where you are going, use 「へ」.'] },
        ],
      },
      {
        say: { ja: '[二番線|にばんせん]の[電車|でんしゃ]です。', meaning: ['Tàu ở đường số 2 ạ.', 'It is the train on track 2.'] }, manner: 'guide',
        ask: ['Hỏi giờ tàu chạy.', 'Ask when it leaves.'],
        choices: [
          { ja: '[何時|なんじ]に[出|で]ますか。', meaning: ['Mấy giờ tàu chạy ạ?', 'What time does it leave?'], fit: 2, why: ['Giờ giấc đi với 「に」. Đang nói về tàu nên không cần nhắc lại.', 'A clock time takes 「に」. You are already talking about the train.'] },
          { ja: '[何時|なんじ]で[出|で]ますか。', meaning: ['(sai trợ từ) Mấy giờ tàu chạy?', '(wrong particle) What time does it leave?'], fit: 1, why: ['Người nghe hiểu, nhưng giờ giấc đi với 「に」, không phải 「で」.', 'It is understood, but a clock time takes 「に」, not 「で」.'] },
          { ja: '[今|いま]、[何時|なんじ]ですか。', meaning: ['Bây giờ là mấy giờ ạ?', 'What time is it now?'], fit: 0, why: ['Câu này hỏi giờ hiện tại, chưa phải giờ tàu chạy.', 'This asks for the time now, not when the train leaves.'] },
        ],
      },
      {
        say: { ja: '[十時|じゅうじ][二十分|にじゅっぷん]です。', meaning: ['10 giờ 20 ạ.', 'At 10:20.'] },
        ask: ['Nhắc lại giờ cho chắc rồi cảm ơn.', 'Repeat the time to be sure and say thanks.'],
        choices: [
          { ja: '[十時|じゅうじ][二十分|にじゅっぷん]ですね。ありがとうございます。', meaning: ['10 giờ 20 ạ. Cảm ơn chị.', '10:20. Thank you.'], fit: 2, why: ['Nhắc lại con số kèm 「ですね」 giúp bạn biết mình nghe đúng.', 'Repeating the number with 「ですね」 shows whether you heard right.'] },
          { ja: '[二十時|にじゅうじ][十分|じゅっぷん]ですね。ありがとうございます。', meaning: ['20 giờ 10 ạ. Cảm ơn chị.', '20:10. Thank you.'], fit: 0, why: ['Giờ và phút bị đổi chỗ. Nghe lại: 「十時二十分」.', 'The hour and the minutes are swapped. Listen again: 「十時二十分」.'] },
          { ja: '[十時|じゅうじ][十二分|じゅうにふん]ですね。ありがとうございます。', meaning: ['10 giờ 12 ạ. Cảm ơn chị.', '10:12. Thank you.'], fit: 0, why: ['「十二」 là 12, còn 20 là 「二十」.', '「十二」 is 12, and 20 is 「二十」.'] },
        ],
      },
    ],
    end: { ja: 'はい。いってらっしゃい。', meaning: ['Vâng. Bạn đi nhé.', 'Yes. Have a good trip.'] },
    keep: [['〜へ[行|い]く[電車|でんしゃ]はどれですか', ['Tàu nào đi …?', 'Which train goes to …?']], ['[何時|なんじ]に[出|で]ますか', ['Mấy giờ tàu chạy?', 'What time does it leave?']]],
    cards: { words: [['電車', 'でんしゃ', 'tàu điện', 'train'], ['出る', 'でる', 'rời đi, xuất phát', 'to leave'], ['駅', 'えき', 'nhà ga', 'station'], ['今', 'いま', 'bây giờ', 'now']], points: [['これ／それ／あれ／どれ', 5], ['〜へ', 5]] },
  },
  {
    id: 'attendant', who: 'attendant', level: 4,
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
        say: { ja: 'みどり[駅|えき]なら、[二番線|にばんせん]の[電車|でんしゃ]に[乗|の]ってください。', meaning: ['Nếu đến ga Midori thì mời bạn lên tàu ở đường số 2.', 'For Midori Station, please take the train on track 2.'] }, manner: 'guide',
        ask: ['Hỏi xem đi mất bao lâu.', 'Ask how long it takes.'],
        choices: [
          { ja: 'どのくらい[時間|じかん]がかかりますか。', meaning: ['Mất khoảng bao lâu ạ?', 'How long does it take?'], fit: 2, why: ['「かかる」 dùng cho cả thời gian lẫn tiền, nên thêm 「時間が」 cho rõ.', '「かかる」 is for both time and money, so 「時間が」 makes it clear.'] },
          { ja: 'どのくらい[時間|じかん]をかかりますか。', meaning: ['(sai trợ từ) Mất khoảng bao lâu ạ?', '(wrong particle) How long does it take?'], fit: 1, why: ['Người nghe hiểu, nhưng 「かかる」 đi với 「が」: 「時間がかかります」.', 'It is understood, but 「かかる」 takes 「が」: 「時間がかかります」.'] },
          { ja: 'いくらですか。', meaning: ['Bao nhiêu tiền ạ?', 'How much does it cost?'], fit: 0, why: ['「いくら」 hỏi giá tiền. Hỏi thời gian thì dùng 「どのくらい時間が」.', '「いくら」 asks for the price. For time, use 「どのくらい時間が」.'] },
        ],
      },
      {
        say: { ja: '[十五分|じゅうごふん]ぐらいです。[次|つぎ]の[電車|でんしゃ]は[十時|じゅうじ][二十分|にじゅっぷん]に[出|で]ます。', meaning: ['Khoảng 15 phút. Chuyến tới chạy lúc 10 giờ 20.', 'About 15 minutes. The next train leaves at 10:20.'] },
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
]
