import type { Talk } from './kit'

export const festivalTalks: Talk[] = [
  {
    id: 'dango5', who: 'dango', level: 5,
    task: ['Mua ba xiên dango', 'Buy three skewers of dango'],
    turns: [
      {
        say: { ja: 'いらっしゃい！だんごはいかがですか。', meaning: ['Mời vào! Bạn ăn dango không?', 'Welcome! How about some dango?'] }, manner: 'hello',
        ask: ['Hỏi giá một xiên.', 'Ask the price of one skewer.'],
        choices: [
          { ja: '[一本|いっぽん]いくらですか。', meaning: ['Một xiên bao nhiêu tiền ạ?', 'How much is one skewer?'], fit: 2, why: ['Hỏi giá dùng 「いくら」. Xiên que là vật dài nên đếm bằng 「本」.', '「いくら」 asks the price. Skewers are long, so they are counted with 「本」.'] },
          { ja: '[一本|いっぽん]いくつですか。', meaning: ['Một xiên mấy cái ạ?', 'How many is one skewer?'], fit: 1, why: ['「いくつ」 hỏi số lượng hoặc tuổi. Hỏi tiền thì dùng 「いくら」.', '「いくつ」 asks how many or how old. For a price, use 「いくら」.'] },
          { ja: '[一本|いっぽん]どこですか。', meaning: ['Một xiên ở đâu ạ?', 'Where is one skewer?'], fit: 0, why: ['「どこ」 hỏi nơi chốn. Hỏi giá thì dùng 「いくら」.', '「どこ」 asks for a place. For a price, use 「いくら」.'] },
        ],
      },
      {
        say: { ja: '[百五十円|ひゃくごじゅうえん]です。[何本|なんぼん]ですか。', meaning: ['150 yên. Bạn lấy mấy xiên?', '150 yen. How many would you like?'] },
        ask: ['Mua ba xiên.', 'Buy three.'],
        choices: [
          { ja: '[三本|さんぼん]ください。', meaning: ['Cho tôi ba xiên.', 'Three, please.'], fit: 2, why: ['Số lượng đứng ngay trước 「ください」. Chú ý âm đọc さんぼん.', 'The number goes right before 「ください」. Note the sound さんぼん.'] },
          { ja: '[三枚|さんまい]ください。', meaning: ['Cho tôi ba tấm.', 'Three sheets, please.'], fit: 1, why: ['「枚」 đếm vật mỏng như giấy, áo. Xiên que đếm bằng 「本」.', '「枚」 counts flat things like paper and shirts. Skewers take 「本」.'] },
          { ja: '[三人|さんにん]ください。', meaning: ['Cho tôi ba người.', 'Three people, please.'], fit: 0, why: ['「人」 đếm người. Nghe như bạn muốn mua ba người.', '「人」 counts people. It sounds as if you were buying three people.'] },
        ],
      },
      {
        say: { ja: 'はい、どうぞ。[熱|あつ]いですよ。', meaning: ['Của bạn đây. Còn nóng đấy.', 'Here you are. They are hot.'] }, manner: 'serve',
        ask: ['Bạn cắn một miếng, ngon quá. Nói với cô.', 'You take a bite and it is delicious. Tell her.'],
        choices: [
          { ja: 'とてもおいしいです！', meaning: ['Ngon lắm ạ!', 'It is very good!'], fit: 2, why: ['Đang ăn thì dùng hiện tại 「おいしいです」.', 'You are still eating, so use the present 「おいしいです」.'] },
          { ja: 'とてもおいしいでした！', meaning: ['(sai ngữ pháp) Đã rất ngon!', '(wrong grammar) It was very good!'], fit: 1, why: ['Tính từ đuôi い không đi với 「でした」. Quá khứ là 「おいしかったです」.', 'An い-adjective never takes 「でした」. The past is 「おいしかったです」.'] },
          { ja: 'あまりおいしくないです。', meaning: ['Không ngon lắm.', 'It is not very good.'], fit: 0, why: ['「あまり〜ない」 là không … lắm. Cô bán hàng sẽ buồn đấy.', '「あまり〜ない」 means “not very”. She would be sad.'] },
        ],
      },
    ],
    end: { ja: 'ありがとう！また[来|き]てくださいね。', meaning: ['Cảm ơn bạn! Lần sau lại ghé nhé.', 'Thank you! Come again.'] },
    keep: [['[一本|いっぽん]いくらですか', ['Một xiên bao nhiêu tiền?', 'How much is one (long thing)?']], ['[三本|さんぼん]ください', ['Cho tôi ba xiên', 'Three, please']]],
    cards: { words: [['熱い', 'あつい', 'nóng', 'hot'], ['おいしい', 'おいしい', 'ngon', 'delicious'], ['いくら', 'いくら', 'bao nhiêu tiền', 'how much'], ['来る', 'くる', 'đến', 'to come']], points: [['〜をください', 5], ['あまり〜ない', 5]] },
  },
  {
    id: 'dango4', who: 'dango', level: 4,
    task: ['Ăn thử rồi mua dango về cho gia đình', 'Try the dango, then take some home'],
    turns: [
      {
        say: { ja: 'いらっしゃい！[今|いま]、[焼|や]いたところですよ。', meaning: ['Mời vào! Tôi vừa nướng xong đấy.', 'Welcome! I have just grilled these.'] }, manner: 'hello',
        ask: ['Trông ngon quá. Khen rồi hỏi loại nào được chuộng nhất.', 'They look good. Say so and ask which is the most popular.'],
        choices: [
          { ja: 'おいしそうですね。どれがいちばん[人気|にんき]ですか。', meaning: ['Trông ngon quá. Loại nào được chuộng nhất ạ?', 'They look delicious. Which is the most popular?'], fit: 2, why: ['「おいしそう」 là nhìn thấy ngon. Bỏ い rồi thêm そう.', '「おいしそう」 means it looks delicious. Drop the い and add そう.'] },
          { ja: 'おいしいそうですね。どれがいちばん[人気|にんき]ですか。', meaning: ['Nghe nói là ngon. Loại nào được chuộng nhất ạ?', 'I hear they are delicious. Which is the most popular?'], fit: 1, why: ['Giữ nguyên い rồi thêm 「そうです」 là “nghe nói”. Nhìn mà khen thì nói 「おいしそう」.', 'With the い kept, 「そうです」 means “I hear”. Judging by the look, say 「おいしそう」.'] },
          { ja: 'おいしくなさそうですね。どれがいちばん[人気|にんき]ですか。', meaning: ['Trông không ngon. Loại nào được chuộng nhất ạ?', 'They do not look good. Which is the most popular?'], fit: 0, why: ['「〜なさそう」 là trông không …. Bạn vừa chê hàng của cô.', '「〜なさそう」 means it does not look …. You have just put down her dango.'] },
        ],
      },
      {
        say: { ja: 'この[甘|あま]いだんごです。[食|た]べてみますか。', meaning: ['Loại dango ngọt này. Bạn ăn thử không?', 'This sweet one. Would you like to try it?'] },
        ask: ['Bạn muốn ăn thử.', 'You want to try it.'],
        choices: [
          { ja: 'はい、[食|た]べてみたいです。', meaning: ['Vâng, tôi muốn ăn thử.', 'Yes, I would like to try it.'], fit: 2, why: ['「〜てみる」 là làm thử, ghép với 「たい」 thành muốn làm thử.', '「〜てみる」 is to try doing something, and 「たい」 adds the wish.'] },
          { ja: 'はい、[食|た]べたがっています。', meaning: ['Vâng, (người ấy) đang muốn ăn.', 'Yes, he wants to eat it.'], fit: 1, why: ['「〜たがる」 nói về mong muốn của người khác. Mình muốn thì dùng 「〜たい」.', '「〜たがる」 is about what someone else wants. For yourself, use 「〜たい」.'] },
          { ja: 'はい、[食|た]べてしまいました。', meaning: ['Vâng, tôi lỡ ăn mất rồi.', 'Yes, I am afraid I have already eaten it.'], fit: 0, why: ['「〜てしまいました」 là đã lỡ làm xong. Bạn còn chưa ăn mà.', '「〜てしまいました」 says it is already done, often with regret. You have not eaten yet.'] },
        ],
      },
      {
        say: { ja: 'どうですか。', meaning: ['Bạn thấy sao?', 'How is it?'] },
        ask: ['Ngon. Mua năm xiên mang về cho gia đình.', 'It is good. Buy five to take home to your family.'],
        choices: [
          { ja: 'おいしいです。[家族|かぞく]にも[買|か]って[帰|かえ]りたいので、[五本|ごほん]ください。', meaning: ['Ngon ạ. Tôi muốn mua về cho cả nhà nên cho tôi năm xiên.', 'Delicious. I want to take some to my family, so five, please.'], fit: 2, why: ['「買って帰る」 là mua rồi mang về. 「ので」 nối lý do với lời nhờ rất êm.', '「買って帰る」 is to buy and take home. 「ので」 links the reason to the request smoothly.'] },
          { ja: 'おいしいです。[家族|かぞく]にも[買|か]って[帰|かえ]りたいのに、[五本|ごほん]ください。', meaning: ['Ngon ạ. Mặc dù tôi muốn mua về cho cả nhà, cho tôi năm xiên.', 'Delicious. Although I want to take some home, five, please.'], fit: 1, why: ['「のに」 là “mặc dù, thế mà”. Nêu lý do thì dùng 「ので」.', '「のに」 means “even though”. For a reason, use 「ので」.'] },
          { ja: 'おいしいです。[家族|かぞく]が[買|か]ってくれたので、[五本|ごほん]あります。', meaning: ['Ngon ạ. Gia đình mua cho tôi nên tôi có năm xiên.', 'Delicious. My family bought some for me, so I have five.'], fit: 0, why: ['「〜てくれた」 là người khác làm cho mình. Câu này không phải lời đặt mua.', '「〜てくれた」 says that someone did it for you. This is not an order.'] },
        ],
      },
    ],
    end: { ja: 'ありがとうございます。[今日中|きょうじゅう]に[食|た]べてくださいね。', meaning: ['Cảm ơn bạn. Bạn ăn hết trong hôm nay nhé.', 'Thank you. Please eat them today.'] },
    keep: [['おいしそうですね', ['Trông ngon quá', 'It looks delicious']], ['〜てみたいです', ['Tôi muốn thử …', 'I would like to try …']]],
    cards: { words: [['焼く', 'やく', 'nướng', 'to grill'], ['人気', 'にんき', 'được yêu thích', 'popularity'], ['いちばん', 'いちばん', 'nhất', 'the most'], ['家族', 'かぞく', 'gia đình', 'family']], points: [['〜てみる', 4], ['〜ところだ', 4], ['〜ので', 4]] },
  },
  {
    id: 'masks5', who: 'masks', level: 5,
    task: ['Mua mặt nạ cáo', 'Buy a fox mask'],
    turns: [
      {
        say: { ja: 'いらっしゃい！どれがいいですか。', meaning: ['Mời vào! Bạn thích cái nào?', 'Welcome! Which one would you like?'] }, manner: 'hello',
        ask: ['Bạn thích cái mặt nạ cáo màu trắng.', 'You like the white fox mask.'],
        choices: [
          { ja: 'その[白|しろ]いきつねのお[面|めん]がいいです。', meaning: ['Tôi thích cái mặt nạ cáo màu trắng đó.', 'I would like that white fox mask.'], fit: 2, why: ['Tính từ đuôi い đứng thẳng trước danh từ: 「白いきつね」.', 'An い-adjective goes right before the noun: 「白いきつね」.'] },
          { ja: 'その[白|しろ]いのきつねのお[面|めん]がいいです。', meaning: ['(thừa の) Tôi thích cái mặt nạ cáo trắng đó.', '(extra の) I would like that white fox mask.'], fit: 1, why: ['Người nghe hiểu, nhưng giữa tính từ đuôi い và danh từ không có 「の」.', 'It is understood, but there is no 「の」 between an い-adjective and a noun.'] },
          { ja: 'その[黒|くろ]いきつねのお[面|めん]がいいです。', meaning: ['Tôi thích cái mặt nạ cáo màu đen đó.', 'I would like that black fox mask.'], fit: 0, why: ['「黒い」 là đen. Bạn muốn cái màu trắng, 「白い」.', '「黒い」 is black. You want the white one, 「白い」.'] },
        ],
      },
      {
        say: { ja: 'これですね。[千二百円|せんにひゃくえん]です。', meaning: ['Cái này nhỉ. 1.200 yên.', 'This one. It is 1,200 yen.'] }, manner: 'serve',
        ask: ['Hơi đắt. Hỏi có cái rẻ hơn không.', 'It is a little expensive. Ask for a cheaper one.'],
        choices: [
          { ja: 'もっと[安|やす]いのはありますか。', meaning: ['Có cái nào rẻ hơn không ạ?', 'Is there a cheaper one?'], fit: 2, why: ['「もっと」 là hơn nữa. 「の」 thay cho “cái mặt nạ” khỏi phải nhắc lại.', '「もっと」 means “more”. 「の」 stands for the mask, so you need not repeat it.'] },
          { ja: 'もっと[安|やす]いのはいますか。', meaning: ['(sai động từ) Có cái nào rẻ hơn không?', '(wrong verb) Is there a cheaper one?'], fit: 1, why: ['「います」 dùng cho người và con vật. Mặt nạ là đồ vật nên dùng 「あります」.', '「います」 is for people and animals. A mask is a thing, so use 「あります」.'] },
          { ja: 'もっと[高|たか]いのはありますか。', meaning: ['Có cái nào đắt hơn không ạ?', 'Is there a more expensive one?'], fit: 0, why: ['「高い」 là đắt. Rẻ là 「安い」.', '「高い」 is expensive. Cheap is 「安い」.'] },
        ],
      },
      {
        say: { ja: 'この[小|ちい]さいのは[八百円|はっぴゃくえん]ですよ。', meaning: ['Cái nhỏ này 800 yên thôi.', 'This small one is 800 yen.'] }, manner: 'guide',
        ask: ['Lấy cái nhỏ đó.', 'Take the small one.'],
        choices: [
          { ja: 'じゃあ、それをください。', meaning: ['Vậy cho tôi cái đó.', 'Then I will take that one.'], fit: 2, why: ['「じゃあ」 cho thấy bạn vừa quyết định sau khi nghe giá.', '「じゃあ」 shows that you decided after hearing the price.'] },
          { ja: 'じゃあ、それが[好|す]きです。', meaning: ['Vậy tôi thích cái đó.', 'Then I like that one.'], fit: 1, why: ['Mới nói là thích, chưa nói mua. Thêm 「それをください」.', 'It says you like it, but not that you are buying it. Say 「それをください」.'] },
          { ja: 'じゃあ、それはいりません。', meaning: ['Vậy tôi không cần cái đó.', 'Then I do not need that one.'], fit: 0, why: ['「いりません」 là không cần. Bạn vừa từ chối mất rồi.', '「いりません」 means you do not need it. You have just turned it down.'] },
        ],
      },
    ],
    end: { ja: 'はい、どうぞ。ありがとうございます。', meaning: ['Của bạn đây. Cảm ơn bạn.', 'Here you are. Thank you.'] },
    keep: [['もっと[安|やす]いのはありますか', ['Có cái nào rẻ hơn không?', 'Is there a cheaper one?']], ['じゃあ、それをください', ['Vậy cho tôi cái đó', 'Then I will take that one']]],
    cards: { words: [['白い', 'しろい', 'trắng', 'white'], ['安い', 'やすい', 'rẻ', 'cheap'], ['小さい', 'ちいさい', 'nhỏ', 'small'], ['もっと', 'もっと', 'hơn nữa', 'more']], points: [['〜がある／〜がいる', 5], ['〜をください', 5]] },
  },
  {
    id: 'masks4', who: 'masks', level: 4,
    task: ['Đeo thử mặt nạ cáo', 'Try on a fox mask'],
    turns: [
      {
        say: { ja: 'いらっしゃい！[好|す]きなお[面|めん]があったら、[言|い]ってくださいね。', meaning: ['Mời vào! Thích cái nào thì cứ bảo tôi nhé.', 'Welcome! If you see one you like, just tell me.'] }, manner: 'hello',
        ask: ['Xin phép đeo thử mặt nạ cáo.', 'Ask if you may try on the fox mask.'],
        choices: [
          { ja: 'そのきつねのお[面|めん]をかぶってみてもいいですか。', meaning: ['Tôi đeo thử cái mặt nạ cáo đó được không?', 'May I try on that fox mask?'], fit: 2, why: ['「〜てみる」 là thử, 「〜てもいいですか」 là xin phép. Mặt nạ đi với 「かぶる」.', '「〜てみる」 is to try, and 「〜てもいいですか」 asks for permission. Masks take the verb 「かぶる」.'] },
          { ja: 'そのきつねのお[面|めん]をかぶってみたほうがいいですか。', meaning: ['Tôi có nên đeo thử cái mặt nạ cáo đó không?', 'Should I try on that fox mask?'], fit: 1, why: ['「〜たほうがいい」 là hỏi lời khuyên. Xin phép thì dùng 「〜てもいいですか」.', '「〜たほうがいい」 asks for advice. For permission, use 「〜てもいいですか」.'] },
          { ja: 'そのきつねのお[面|めん]をかぶったことがありますか。', meaning: ['Anh từng đeo cái mặt nạ cáo đó chưa?', 'Have you ever worn that fox mask?'], fit: 0, why: ['「〜たことがある」 hỏi kinh nghiệm đã qua của người nghe.', '「〜たことがある」 asks about the listener’s experience.'] },
        ],
      },
      {
        say: { ja: 'どうぞ。ひもが[短|みじか]かったら、[直|なお]しますよ。', meaning: ['Cứ tự nhiên. Dây mà ngắn thì tôi chỉnh cho.', 'Go ahead. If the string is short, I will fix it.'] },
        ask: ['Dây hơi ngắn. Nhờ anh ấy nới dài ra.', 'The string is a little short. Ask him to make it longer.'],
        choices: [
          { ja: 'ちょっと[短|みじか]いので、[長|なが]くしてもらえますか。', meaning: ['Hơi ngắn nên anh nới dài ra giúp tôi được không?', 'It is a little short, so could you make it longer?'], fit: 2, why: ['「長くする」 là làm cho dài ra, có người tác động vào.', '「長くする」 is to make something longer. Someone acts on it.'] },
          { ja: 'ちょっと[短|みじか]いので、[長|なが]くなってもらえますか。', meaning: ['Hơi ngắn nên anh dài ra giúp tôi được không?', 'It is a little short, so could you become longer?'], fit: 1, why: ['「長くなる」 là tự dài ra. Nhờ ai chỉnh thì dùng 「長くする」.', '「長くなる」 is to become longer by itself. To have it changed, use 「長くする」.'] },
          { ja: 'ちょっと[長|なが]いので、[短|みじか]くしてもらえますか。', meaning: ['Hơi dài nên anh làm ngắn lại giúp tôi được không?', 'It is a little long, so could you make it shorter?'], fit: 0, why: ['「長い」 và 「短い」 bị đổi chỗ. Dây đang ngắn mà.', '「長い」 and 「短い」 are swapped. The string is short.'] },
        ],
      },
      {
        say: { ja: 'これでどうですか。とてもいいですね。', meaning: ['Thế này được chưa? Trông hay lắm.', 'How is this? It looks very good.'] }, manner: 'serve',
        ask: ['Vừa rồi. Bạn mua và đeo đi luôn.', 'It fits. You buy it and wear it right away.'],
        choices: [
          { ja: 'ちょうどいいです。これを[買|か]って、かぶって[行|い]きます。', meaning: ['Vừa lắm. Tôi mua cái này rồi đeo đi luôn.', 'It is just right. I will buy it and wear it from here.'], fit: 2, why: ['「〜て行く」 là làm việc đó rồi đi tiếp trong trạng thái ấy.', '「〜て行く」 means you go on your way in that state.'] },
          { ja: 'ちょうどいいです。これを[買|か]って、かぶって[来|き]ます。', meaning: ['Vừa lắm. Tôi mua cái này, đeo rồi quay lại.', 'It is just right. I will buy it, wear it and come back.'], fit: 1, why: ['Ở đây 「かぶって来ます」 nghe như đeo rồi quay lại. Đi luôn thì dùng 「〜て行きます」.', 'Here 「かぶって来ます」 sounds as if you will come back with it on. To go on, use 「〜て行きます」.'] },
          { ja: 'ちょうどいいです。でも、[買|か]わないつもりです。', meaning: ['Vừa lắm. Nhưng tôi định không mua.', 'It is just right. But I do not intend to buy it.'], fit: 0, why: ['「〜ないつもり」 là định không làm. Bạn đang muốn mua mà.', '「〜ないつもり」 means you intend not to. You wanted to buy it.'] },
        ],
      },
    ],
    end: { ja: 'ありがとう！[楽|たの]しんで[行|い]ってくださいね。', meaning: ['Cảm ơn bạn! Chơi hội vui nhé.', 'Thank you! Enjoy the festival.'] },
    keep: [['〜てみてもいいですか', ['Tôi thử … được không?', 'May I try …?']], ['[長|なが]くしてもらえますか', ['Làm dài ra giúp tôi được không?', 'Could you make it longer?']]],
    cards: { words: [['短い', 'みじかい', 'ngắn', 'short'], ['長い', 'ながい', 'dài', 'long'], ['直す', 'なおす', 'sửa', 'to fix'], ['ちょうど', 'ちょうど', 'vừa đúng', 'just right']], points: [['〜てみる', 4], ['〜たら', 4], ['〜てもいい', 5]] },
  },
  {
    id: 'chef5', who: 'chef', level: 5,
    task: ['Gọi một bát ramen nước tương', 'Order a bowl of soy sauce ramen'],
    turns: [
      {
        say: { ja: 'いらっしゃい！[何人|なんにん]ですか。', meaning: ['Mời vào! Bạn đi mấy người?', 'Welcome! How many people?'] }, manner: 'hello',
        ask: ['Bạn đi một mình.', 'You are alone.'],
        choices: [
          { ja: '[一人|ひとり]です。', meaning: ['Một người ạ.', 'Just one.'], fit: 2, why: ['Đếm người: 一人 (ひとり), 二人 (ふたり), 三人 (さんにん).', 'Counting people: 一人 (ひとり), 二人 (ふたり), 三人 (さんにん).'] },
          { ja: '[一|ひと]つです。', meaning: ['Một cái ạ.', 'One thing.'], fit: 1, why: ['Ông chủ hiểu, nhưng 「一つ」 đếm đồ vật. Đếm người dùng 「一人」.', 'He understands, but 「一つ」 counts things. For people, use 「一人」.'] },
          { ja: '[一番|いちばん]です。', meaning: ['Tôi là số một.', 'I am number one.'], fit: 0, why: ['「一番」 là số một, hạng nhất. Một người là 「一人」.', '「一番」 means first or the best. One person is 「一人」.'] },
        ],
      },
      {
        say: { ja: 'はい、どうぞ。[何|なに]がいいですか。', meaning: ['Vâng, mời ngồi. Bạn dùng gì?', 'Please have a seat. What would you like?'] },
        ask: ['Gọi một bát ramen nước tương.', 'Order one soy sauce ramen.'],
        choices: [
          { ja: 'しょうゆラーメンを[一|ひと]つお[願|ねが]いします。', meaning: ['Cho tôi một bát ramen nước tương.', 'One soy sauce ramen, please.'], fit: 2, why: ['「〜を一つお願いします」 dùng được ở mọi quán ăn.', '「〜を一つお願いします」 works in every restaurant.'] },
          { ja: 'しょうゆラーメンが[一|ひと]つお[願|ねが]いします。', meaning: ['(sai trợ từ) Cho tôi một bát ramen nước tương.', '(wrong particle) One soy sauce ramen, please.'], fit: 1, why: ['Ông chủ hiểu, nhưng món mình gọi đi với 「を」.', 'He understands, but what you order takes 「を」.'] },
          { ja: 'しょうゆラーメンを[食|た]べてください。', meaning: ['Mời ăn ramen nước tương.', 'Please eat the soy sauce ramen.'], fit: 0, why: ['Bạn vừa mời ông chủ ăn mì. Gọi món thì nói 「お願いします」.', 'You have just told the cook to eat. To order, say 「お願いします」.'] },
        ],
      },
      {
        say: { ja: '[飲|の]み[物|もの]は？', meaning: ['Còn đồ uống?', 'Anything to drink?'] }, manner: 'serve',
        ask: ['Bạn chỉ cần nước lọc.', 'You only need water.'],
        choices: [
          { ja: '[水|みず]をください。', meaning: ['Cho tôi nước lọc.', 'Water, please.'], fit: 2, why: ['Ngắn, đúng mẫu xin đồ 「〜をください」.', 'Short, and the right pattern for asking: 「〜をください」.'] },
          { ja: '[水|みず]があります。', meaning: ['Có nước.', 'There is water.'], fit: 1, why: ['「あります」 chỉ nói là có nước. Muốn xin thì dùng 「ください」.', '「あります」 only says that there is water. To ask for it, use 「ください」.'] },
          { ja: '[水|みず]を[飲|の]みました。', meaning: ['Tôi đã uống nước.', 'I drank water.'], fit: 0, why: ['Đây là chuyện đã qua. Ông chủ sẽ không mang nước ra.', 'This is in the past. He will not bring you any.'] },
        ],
      },
    ],
    end: { ja: 'はい、ちょっと[待|ま]ってくださいね。', meaning: ['Vâng, bạn chờ một chút nhé.', 'Sure, just a moment.'] },
    keep: [['〜を[一|ひと]つお[願|ねが]いします', ['Cho tôi một …', 'One …, please']], ['[一人|ひとり]です', ['Một người', 'Just one person']]],
    cards: { words: [['一人', 'ひとり', 'một người', 'one person'], ['飲み物', 'のみもの', 'đồ uống', 'drink'], ['水', 'みず', 'nước', 'water'], ['待つ', 'まつ', 'chờ', 'to wait']], points: [['〜をください', 5], ['〜てください', 5]] },
  },
  {
    id: 'chef4', who: 'chef', level: 4,
    task: ['Gọi ramen theo ý mình', 'Order ramen the way you like it'],
    turns: [
      {
        say: { ja: 'いらっしゃい！[何|なに]にしますか。', meaning: ['Mời vào! Bạn dùng món gì?', 'Welcome! What will you have?'] }, manner: 'hello',
        ask: ['Gọi ramen nước tương, sợi mì hơi cứng.', 'Order soy sauce ramen with slightly firm noodles.'],
        choices: [
          { ja: 'しょうゆラーメンを、かためでお[願|ねが]いします。', meaning: ['Cho tôi ramen nước tương, sợi hơi cứng.', 'Soy sauce ramen, on the firm side, please.'], fit: 2, why: ['「〜め」 là “hơi…”. かため, やわらかめ hay gặp ở quán ramen.', '「〜め」 means “on the … side”. You will hear かため and やわらかめ in ramen shops.'] },
          { ja: 'しょうゆラーメンを、かたいでお[願|ねが]いします。', meaning: ['(sai dạng từ) Cho tôi ramen nước tương, cứng.', '(wrong form) Soy sauce ramen, hard, please.'], fit: 1, why: ['Đoán được, nhưng tính từ đuôi い không đi thẳng với 「で」. Nói 「かためで」.', 'He can guess, but an い-adjective cannot stand before 「で」. Say 「かためで」.'] },
          { ja: 'しょうゆラーメンになります。', meaning: ['Đây là ramen nước tương ạ.', 'Here is your soy sauce ramen.'], fit: 0, why: ['Đây là câu nhân viên nói khi bưng món ra, không phải câu của khách.', 'Staff say this when they bring the dish. Customers do not.'] },
        ],
      },
      {
        say: { ja: 'はいよ。[辛|から]いのは[大丈夫|だいじょうぶ]ですか。', meaning: ['Có ngay. Bạn ăn cay được không?', 'Coming up. Is spicy food all right?'] },
        ask: ['Bạn không ăn được cay.', 'You cannot eat spicy food.'],
        choices: [
          { ja: 'すみません、[辛|から]いものは[食|た]べられないんです。', meaning: ['Xin lỗi, tôi không ăn được đồ cay.', 'Sorry, I cannot eat spicy food.'], fit: 2, why: ['「食べられない」 là không thể ăn. 「んです」 giải thích lý do cho người nghe.', '「食べられない」 means you cannot eat it. 「んです」 explains the reason.'] },
          { ja: 'すみません、[辛|から]いものは[食|た]べないでください。', meaning: ['Xin lỗi, xin đừng ăn đồ cay.', 'Sorry, please do not eat spicy food.'], fit: 1, why: ['「〜ないでください」 là bảo người khác đừng làm. Nói về mình thì dùng 「食べられない」.', '「〜ないでください」 tells someone else not to. About yourself, say 「食べられない」.'] },
          { ja: 'すみません、[辛|から]いものしか[食|た]べないんです。', meaning: ['Xin lỗi, tôi chỉ ăn đồ cay thôi.', 'Sorry, I only eat spicy food.'], fit: 0, why: ['「しか〜ない」 là chỉ … mà thôi. Bát mì của bạn sẽ rất cay.', '「しか〜ない」 means “only”. Your ramen will be very hot.'] },
        ],
      },
      {
        say: { ja: 'じゃあ、[辛|から]くしないで[作|つく]りますね。[卵|たまご]を[入|い]れましょうか。', meaning: ['Vậy tôi nấu không cay nhé. Cho thêm trứng không?', 'Then I will make it without the heat. Shall I add an egg?'] },
        ask: ['Bạn muốn thêm trứng.', 'You want the egg.'],
        choices: [
          { ja: 'はい、お[願|ねが]いします。', meaning: ['Vâng, nhờ anh ạ.', 'Yes, please.'], fit: 2, why: ['「〜ましょうか」 là đề nghị làm giúp. Nhận lời thì nói 「お願いします」.', '「〜ましょうか」 offers to do something. Accept with 「お願いします」.'] },
          { ja: 'はい、[入|い]れましょう。', meaning: ['Vâng, chúng ta cùng cho vào.', 'Yes, let us add it.'], fit: 1, why: ['「〜ましょう」 là rủ cùng làm. Ông chủ nấu một mình nên bạn chỉ cần nhờ.', '「〜ましょう」 invites someone to do it together. He cooks alone, so just ask.'] },
          { ja: 'いいえ、[入|い]れなくてもいいです。', meaning: ['Không, không cần cho vào cũng được.', 'No, you need not add it.'], fit: 0, why: ['「〜なくてもいい」 là không cần làm. Bạn đang muốn có trứng mà.', '「〜なくてもいい」 means it is not necessary. You wanted the egg.'] },
        ],
      },
    ],
    end: { ja: 'はいよ！[熱|あつ]いから、[気|き]をつけてね。', meaning: ['Có ngay! Nóng đấy, cẩn thận nhé.', 'Here you go! It is hot, so be careful.'] },
    keep: [['〜をかためでお[願|ねが]いします', ['Cho tôi …, hơi cứng', '… on the firm side, please']], ['〜は[食|た]べられないんです', ['Tôi không ăn được …', 'I cannot eat …']]],
    cards: { words: [['作る', 'つくる', 'làm, nấu', 'to make'], ['辛い', 'からい', 'cay', 'spicy'], ['卵', 'たまご', 'trứng', 'egg'], ['入れる', 'いれる', 'cho vào', 'to put in']], points: [['〜しか〜ない', 4], ['〜んです／〜のです', 4], ['〜ましょうか', 5]] },
  },
  {
    id: 'friend5', who: 'friend', level: 5,
    task: ['Rủ Aoi xem pháo hoa', 'Invite Aoi to watch the fireworks'],
    turns: [
      {
        say: { ja: 'こんばんは。お[祭|まつ]りはにぎやかですね。', meaning: ['Chào buổi tối. Lễ hội đông vui nhỉ.', 'Good evening. The festival is lively, is it not?'] }, manner: 'hello',
        ask: ['Đồng ý rồi khen bộ yukata của Aoi.', 'Agree, then compliment Aoi’s yukata.'],
        choices: [
          { ja: 'そうですね。あおいさんの[浴衣|ゆかた]はきれいですね。', meaning: ['Đúng vậy. Bộ yukata của Aoi đẹp quá.', 'It is. Your yukata is beautiful, Aoi.'], fit: 2, why: ['「そうですね」 là đồng ý. 「ね」 cuối câu chia sẻ cảm nhận với người nghe.', '「そうですね」 agrees. The final 「ね」 shares your feeling.'] },
          { ja: 'そうですね。あおいさんの[浴衣|ゆかた]はきれいなですね。', meaning: ['(thừa な) Đúng vậy. Yukata của Aoi đẹp quá.', '(extra な) It is. Your yukata is beautiful, Aoi.'], fit: 1, why: ['「な」 chỉ đứng trước danh từ. Trước 「です」 thì bỏ đi: 「きれいです」.', '「な」 only comes before a noun. Before 「です」 it is dropped: 「きれいです」.'] },
          { ja: 'そうですね。あおいさんの[浴衣|ゆかた]はいくらですか。', meaning: ['Đúng vậy. Yukata của Aoi bao nhiêu tiền?', 'It is. How much is your yukata, Aoi?'], fit: 0, why: ['Hỏi giá đồ người ta đang mặc nghe khá tò mò. Lời khen là 「きれいですね」.', 'Asking what her clothes cost is rather nosy. The compliment is 「きれいですね」.'] },
        ],
      },
      {
        say: { ja: 'ありがとう。[八時|はちじ]から[花火|はなび]がありますよ。', meaning: ['Cảm ơn bạn. Tám giờ có pháo hoa đấy.', 'Thank you. There are fireworks from eight.'] },
        ask: ['Rủ Aoi cùng xem.', 'Invite Aoi to watch them together.'],
        choices: [
          { ja: '[一緒|いっしょ]に[見|み]ませんか。', meaning: ['Mình cùng xem nhé?', 'Would you like to watch them together?'], fit: 2, why: ['Rủ rê lịch sự thì dùng dạng phủ định 「〜ませんか」.', 'A polite invitation uses the negative 「〜ませんか」.'] },
          { ja: '[一緒|いっしょ]で[見|み]ませんか。', meaning: ['(sai trợ từ) Mình cùng xem nhé?', '(wrong particle) Would you like to watch them together?'], fit: 1, why: ['Aoi hiểu, nhưng “cùng nhau” là 「一緒に」, không phải 「一緒で」.', 'Aoi understands, but “together” is 「一緒に」, not 「一緒で」.'] },
          { ja: '[一緒|いっしょ]に[見|み]ました。', meaning: ['Mình đã cùng xem rồi.', 'We watched them together.'], fit: 0, why: ['「見ました」 là đã xem. Pháo hoa còn chưa bắt đầu.', '「見ました」 is in the past. The fireworks have not started.'] },
        ],
      },
      {
        say: { ja: 'いいですね！どこで[見|み]ましょうか。', meaning: ['Hay đấy! Mình xem ở đâu?', 'Good idea! Where shall we watch?'] },
        ask: ['Đề nghị xem trước đền.', 'Suggest the front of the shrine.'],
        choices: [
          { ja: '[神社|じんじゃ]の[前|まえ]で[見|み]ましょう。', meaning: ['Xem ở trước đền nhé.', 'Let us watch in front of the shrine.'], fit: 2, why: ['Nơi làm việc gì đó đi với 「で」. 「〜ましょう」 là cùng làm nhé.', 'The place of an action takes 「で」. 「〜ましょう」 means “let us”.'] },
          { ja: '[神社|じんじゃ]の[前|まえ]に[見|み]ましょう。', meaning: ['(sai trợ từ) Xem trước đền nhé.', '(wrong particle) Let us watch in front of the shrine.'], fit: 1, why: ['「に」 chỉ nơi có gì đó. Xem là hành động nên dùng 「で」.', '「に」 marks where something is. Watching is an action, so use 「で」.'] },
          { ja: '[神社|じんじゃ]の[前|まえ]で[見|み]ませんでした。', meaning: ['Mình đã không xem ở trước đền.', 'We did not watch in front of the shrine.'], fit: 0, why: ['「〜ませんでした」 là đã không làm. Đề nghị thì dùng 「〜ましょう」.', '「〜ませんでした」 is a past negative. To suggest, use 「〜ましょう」.'] },
        ],
      },
    ],
    end: { ja: 'はい！じゃあ、[行|い]きましょう。', meaning: ['Vâng! Vậy mình đi thôi.', 'Yes! Then let us go.'] },
    keep: [['[一緒|いっしょ]に[見|み]ませんか', ['Cùng xem nhé?', 'Would you like to watch together?']], ['〜で[見|み]ましょう', ['Xem ở … nhé', 'Let us watch at …']]],
    cards: { words: [['お祭り', 'おまつり', 'lễ hội', 'festival'], ['きれい', 'きれい', 'đẹp', 'beautiful'], ['神社', 'じんじゃ', 'đền Shinto', 'shrine'], ['見る', 'みる', 'xem', 'to watch']], points: [['〜ませんか', 5], ['〜ましょう', 5], ['〜ましょうか', 5]] },
  },
  {
    id: 'friend4', who: 'friend', level: 4,
    task: ['Xin lỗi Aoi vì tới muộn', 'Apologize to Aoi for being late'],
    turns: [
      {
        say: { ja: 'あ、[来|き]た[来|き]た！[遅|おそ]かったね。', meaning: ['A, tới rồi! Muộn thế.', 'Ah, there you are! You are late.'] }, manner: 'hello',
        ask: ['Bạn tới muộn vì tàu trễ. Nói kiểu bạn bè.', 'You are late because of the train. Speak as friends do.'],
        choices: [
          { ja: 'ごめん、[電車|でんしゃ]が[遅|おく]れちゃって。', meaning: ['Xin lỗi, tàu bị trễ mất.', 'Sorry, the train was late.'], fit: 2, why: ['「〜ちゃって」 là 「〜てしまって」 nói nhanh, tỏ ý tiếc. Bỏ lửng ở đây rất tự nhiên.', '「〜ちゃって」 is short for 「〜てしまって」 and shows regret. Stopping there is natural.'] },
          { ja: '[遅|おそ]くなって、すみませんでした。', meaning: ['Tôi xin lỗi vì đã tới muộn.', 'I am sorry that I was late.'], fit: 1, why: ['Câu rất đúng với thầy cô hay cấp trên. Nói với bạn thân thì nghe xa cách.', 'This is right for a teacher or a boss. To a close friend it sounds distant.'] },
          { ja: 'ごめん、[電車|でんしゃ]に[間|ま]に[合|あ]っちゃって。', meaning: ['Xin lỗi, tớ lỡ kịp tàu mất rồi.', 'Sorry, I ended up catching the train.'], fit: 0, why: ['「間に合う」 là kịp giờ. Đã kịp thì đâu cần xin lỗi.', '「間に合う」 is to be in time. Then there would be nothing to apologize for.'] },
        ],
      },
      {
        say: { ja: 'いいよ、いいよ。[何|なに]か[食|た]べる？', meaning: ['Không sao đâu. Ăn gì không?', 'That is all right. Do you want to eat something?'] },
        ask: ['Bạn vừa ăn xong.', 'You have just eaten.'],
        choices: [
          { ja: 'さっき[食|た]べたばかりだから、[大丈夫|だいじょうぶ]。', meaning: ['Tớ vừa ăn xong nên không cần đâu.', 'I just ate, so I am fine.'], fit: 2, why: ['「〜たばかり」 là vừa mới. 「だから」 nêu lý do kiểu thân mật.', '「〜たばかり」 means “just now”. 「だから」 gives a reason casually.'] },
          { ja: 'さっき[食|た]べたばかりなのに、[大丈夫|だいじょうぶ]。', meaning: ['Tớ vừa ăn xong thế mà không sao.', 'Although I just ate, I am fine.'], fit: 1, why: ['「のに」 là “thế mà”. Nêu lý do thì dùng 「だから」.', '「のに」 means “even though”. For a reason, use 「だから」.'] },
          { ja: 'まだ[何|なに]も[食|た]べてないから、[食|た]べたい。', meaning: ['Tớ chưa ăn gì nên muốn ăn.', 'I have not eaten anything yet, so I want to eat.'], fit: 0, why: ['Câu rất tự nhiên, nhưng bạn vừa mới ăn xong mà.', 'A natural sentence, but you have just eaten.'] },
        ],
      },
      {
        say: { ja: 'じゃあ、[花火|はなび]を[見|み]る[場所|ばしょ]を[探|さが]そうか。', meaning: ['Vậy mình tìm chỗ xem pháo hoa nhé?', 'Then shall we find a place to watch the fireworks?'] },
        ask: ['Chắc sẽ đông. Rủ đi sớm.', 'It will probably be crowded. Suggest going early.'],
        choices: [
          { ja: 'うん、[人|ひと]が[多|おお]いかもしれないから、[早|はや]く[行|い]こう。', meaning: ['Ừ, có khi đông người lắm, mình đi sớm đi.', 'Yeah, there may be a lot of people, so let us go early.'], fit: 2, why: ['「かもしれない」 là có thể. 「行こう」 là rủ kiểu bạn bè.', '「かもしれない」 means “may”. 「行こう」 is a casual “let us go”.'] },
          { ja: 'うん、[人|ひと]が[多|おお]いかもしれないから、[早|はや]く[行|い]け。', meaning: ['Ừ, có khi đông lắm, đi nhanh lên.', 'Yeah, there may be a lot of people, so go, quick.'], fit: 1, why: ['「行け」 là mệnh lệnh, nghe như đuổi bạn đi một mình. Rủ thì nói 「行こう」.', '「行け」 is a command, as if sending her alone. To invite, say 「行こう」.'] },
          { ja: 'うん、[人|ひと]が[多|おお]いはずがないから、ゆっくり[行|い]こう。', meaning: ['Ừ, không thể nào đông được, mình cứ từ từ.', 'Yeah, it cannot be crowded, so let us take our time.'], fit: 0, why: ['「はずがない」 là chắc chắn không. Ngược với điều bạn đang lo.', '「はずがない」 means it cannot be. That is the opposite of your worry.'] },
        ],
      },
    ],
    end: { ja: 'オッケー！[下駄|げた]だから、ゆっくり[歩|ある]いてね。', meaning: ['OK! Tớ đi guốc gỗ nên bước chậm thôi nhé.', 'Okay! I am in wooden sandals, so walk slowly.'] },
    keep: [['ごめん、〜ちゃって', ['Xin lỗi, lỡ … mất', 'Sorry, … (with regret)']], ['〜かもしれないから', ['vì có thể …', 'because it may …']]],
    cards: { words: [['遅れる', 'おくれる', 'trễ', 'to be late'], ['場所', 'ばしょ', 'chỗ', 'place'], ['探す', 'さがす', 'tìm', 'to look for'], ['多い', 'おおい', 'nhiều', 'many']], points: [['〜たばかり', 4], ['〜かもしれない', 4], ['〜てしまう／〜ちゃう', 4]] },
  },
  {
    id: 'patrol5', who: 'patrol', level: 5,
    task: ['Hỏi tìm chiếc ví bị mất', 'Ask about your lost wallet'],
    turns: [
      {
        say: { ja: 'こんばんは。どうしましたか。', meaning: ['Chào buổi tối. Có chuyện gì vậy?', 'Good evening. What is the matter?'] },
        ask: ['Bạn không thấy ví đâu.', 'You cannot find your wallet.'],
        choices: [
          { ja: 'すみません。[私|わたし]の[財布|さいふ]がありません。', meaning: ['Xin lỗi, tôi không thấy ví của mình đâu.', 'Excuse me. My wallet is gone.'], fit: 2, why: ['Đồ vật không còn đó thì nói 「ありません」. Đơn giản mà đủ ý.', 'When a thing is not there, say 「ありません」. Simple and complete.'] },
          { ja: 'すみません。[私|わたし]の[財布|さいふ]がいません。', meaning: ['(sai động từ) Xin lỗi, tôi không thấy ví của mình.', '(wrong verb) Excuse me. My wallet is gone.'], fit: 1, why: ['「いません」 dùng cho người và con vật. Cái ví dùng 「ありません」.', '「いません」 is for people and animals. A wallet takes 「ありません」.'] },
          { ja: 'すみません。[私|わたし]の[財布|さいふ]はいりません。', meaning: ['Xin lỗi, tôi không cần ví của mình.', 'Excuse me. I do not need my wallet.'], fit: 0, why: ['「いりません」 là không cần. Chỉ khác một âm mà nghĩa khác hẳn.', '「いりません」 means you do not need it. One sound changes everything.'] },
        ],
      },
      {
        say: { ja: 'どんな[財布|さいふ]ですか。', meaning: ['Ví trông thế nào?', 'What kind of wallet is it?'] },
        ask: ['Ví nhỏ, màu đen.', 'It is small and black.'],
        choices: [
          { ja: '[黒|くろ]くて[小|ちい]さい[財布|さいふ]です。', meaning: ['Cái ví nhỏ màu đen.', 'It is a small black wallet.'], fit: 2, why: ['Nối hai tính từ đuôi い bằng 「〜くて」.', 'Two い-adjectives are joined with 「〜くて」.'] },
          { ja: '[黒|くろ]いで[小|ちい]さい[財布|さいふ]です。', meaning: ['(sai cách nối) Cái ví đen và nhỏ.', '(wrong link) It is a black and small wallet.'], fit: 1, why: ['Chú ấy hiểu, nhưng 「い」 phải đổi thành 「くて」: 「黒くて小さい」.', 'He understands, but 「い」 must change to 「くて」: 「黒くて小さい」.'] },
          { ja: '[黒|くろ]くない[財布|さいふ]です。', meaning: ['Cái ví không phải màu đen.', 'It is a wallet that is not black.'], fit: 0, why: ['「くない」 là phủ định, ngược với điều bạn muốn nói.', '「くない」 is negative, the opposite of what you mean.'] },
        ],
      },
      {
        say: { ja: 'これですか。', meaning: ['Cái này phải không?', 'Is it this one?'] }, manner: 'serve',
        ask: ['Đúng là ví của bạn, chú ấy đang cầm.', 'It is yours, and he is holding it.'],
        choices: [
          { ja: 'はい、それです！ありがとうございます。', meaning: ['Vâng, đúng cái đó! Cảm ơn chú.', 'Yes, that is it! Thank you.'], fit: 2, why: ['Ví ở tay chú ấy nên bạn gọi là 「それ」.', 'The wallet is in his hand, so for you it is 「それ」.'] },
          { ja: 'はい、あれです！ありがとうございます。', meaning: ['Vâng, cái đằng kia! Cảm ơn chú.', 'Yes, the one over there! Thank you.'], fit: 1, why: ['「あれ」 chỉ vật xa cả hai người. Vật ở gần người nghe là 「それ」.', '「あれ」 is far from both of you. A thing near the listener is 「それ」.'] },
          { ja: 'いいえ、[違|ちが]います。ありがとうございます。', meaning: ['Không, không phải. Cảm ơn chú.', 'No, it is not. Thank you.'], fit: 0, why: ['Ví của bạn đó! 「違います」 là không phải.', 'That is your wallet! 「違います」 means it is not.'] },
        ],
      },
    ],
    end: { ja: 'よかったですね。[気|き]をつけてください。', meaning: ['May quá nhỉ. Bạn cẩn thận nhé.', 'That is good. Please take care.'] },
    keep: [['[私|わたし]の〜がありません', ['Tôi không thấy … của mình', 'My … is gone']], ['[黒|くろ]くて[小|ちい]さい〜', ['… nhỏ màu đen', 'a small black …']]],
    cards: { words: [['財布', 'さいふ', 'ví', 'wallet'], ['黒い', 'くろい', 'đen', 'black'], ['小さい', 'ちいさい', 'nhỏ', 'small'], ['どんな', 'どんな', 'như thế nào', 'what kind of']], points: [['〜がある／〜がいる', 5], ['〜くて／〜で', 5], ['これ／それ／あれ／どれ', 5]] },
  },
  {
    id: 'patrol4', who: 'patrol', level: 4,
    task: ['Báo đánh rơi ví', 'Report a lost wallet'],
    turns: [
      {
        say: { ja: 'こんばんは。[何|なに]かありましたか。', meaning: ['Chào buổi tối. Có chuyện gì không?', 'Good evening. Has something happened?'] },
        ask: ['Bạn vừa đánh rơi ví.', 'You have just lost your wallet.'],
        choices: [
          { ja: '[財布|さいふ]を[落|お]としてしまったんです。', meaning: ['Tôi lỡ đánh rơi ví rồi.', 'I am afraid I dropped my wallet.'], fit: 2, why: ['「〜てしまった」 cho thấy chuyện lỡ xảy ra và bạn đang tiếc.', '「〜てしまった」 shows that it happened by accident and that you regret it.'] },
          { ja: '[財布|さいふ]が[落|お]としてしまったんです。', meaning: ['(sai trợ từ) Tôi lỡ đánh rơi ví rồi.', '(wrong particle) I dropped my wallet.'], fit: 1, why: ['「落とす」 cần 「を」. Dùng 「が」 thì động từ là 「落ちる」.', '「落とす」 needs 「を」. With 「が」, the verb is 「落ちる」.'] },
          { ja: '[財布|さいふ]を[捨|す]ててしまったんです。', meaning: ['Tôi lỡ vứt ví mất rồi.', 'I am afraid I threw my wallet away.'], fit: 0, why: ['「捨てる」 là vứt bỏ. Đánh rơi là 「落とす」.', '「捨てる」 is to throw away. To drop is 「落とす」.'] },
        ],
      },
      {
        say: { ja: 'それは[大変|たいへん]ですね。[最後|さいご]に[使|つか]ったのはどこですか。', meaning: ['Gay nhỉ. Lần cuối bạn dùng ví là ở đâu?', 'That is a problem. Where did you last use it?'] },
        ask: ['Lúc mua mặt nạ, ở quầy đằng kia.', 'When you bought a mask, at the stall over there.'],
        choices: [
          { ja: 'お[面|めん]を[買|か]ったときに、あの[店|みせ]で[使|つか]いました。', meaning: ['Tôi dùng ở quầy kia, lúc mua mặt nạ.', 'I used it at that stall when I bought a mask.'], fit: 2, why: ['「〜たときに」 nêu thời điểm, 「で」 nêu nơi xảy ra.', '「〜たときに」 gives the moment, and 「で」 the place.'] },
          { ja: 'お[面|めん]を[買|か]ったときに、あの[店|みせ]に[使|つか]いました。', meaning: ['(sai trợ từ) Tôi dùng ở quầy kia, lúc mua mặt nạ.', '(wrong particle) I used it at that stall when I bought a mask.'], fit: 1, why: ['Nơi diễn ra hành động đi với 「で」, không phải 「に」.', 'The place of an action takes 「で」, not 「に」.'] },
          { ja: 'お[面|めん]を[買|か]ったら、あの[店|みせ]で[使|つか]うつもりです。', meaning: ['Mua mặt nạ xong, tôi định dùng ở quầy kia.', 'After I buy a mask, I intend to use it at that stall.'], fit: 0, why: ['「つもり」 là dự định sắp tới. Chú ấy hỏi chuyện đã qua.', '「つもり」 is a plan for later. He asked about the past.'] },
        ],
      },
      {
        say: { ja: '[分|わ]かりました。[店|みせ]の[人|ひと]に[聞|き]いてみます。', meaning: ['Tôi hiểu rồi. Để tôi hỏi thử người ở quầy.', 'I see. I will ask the people there.'] }, manner: 'serve',
        ask: ['Cảm ơn và nhờ báo nếu tìm thấy.', 'Thank him and ask him to tell you if it turns up.'],
        choices: [
          { ja: 'ありがとうございます。[見|み]つかったら、[教|おし]えてください。', meaning: ['Cảm ơn chú. Nếu tìm thấy thì báo tôi nhé.', 'Thank you. If you find it, let me know.'], fit: 2, why: ['「〜たら」 là nếu, khi đã xảy ra việc trước. 「財布が見つかる」 là ví được tìm thấy, 「財布を見つける」 là ai đó tìm thấy ví.', '「〜たら」 means “if” or “once”. 「財布が見つかる」 is “the wallet turns up”, 「財布を見つける」 is “someone finds it”.'] },
          { ja: 'ありがとうございます。[見|み]つかっても、[教|おし]えてください。', meaning: ['Cảm ơn chú. Dù có tìm thấy cũng báo tôi nhé.', 'Thank you. Even if you find it, let me know.'], fit: 1, why: ['「〜ても」 là dù … cũng. Ở đây chỉ cần “nếu”: 「見つかったら」.', '「〜ても」 means “even if”. Here you need “if”: 「見つかったら」.'] },
          { ja: 'ありがとうございます。[見|み]つかったら、[教|おし]えないでください。', meaning: ['Cảm ơn chú. Nếu tìm thấy thì đừng báo tôi.', 'Thank you. If you find it, do not tell me.'], fit: 0, why: ['「〜ないでください」 là xin đừng. Bạn đang mong tin mà.', '「〜ないでください」 means “please do not”. You are waiting for news.'] },
        ],
      },
    ],
    end: { ja: 'ありましたよ！お[面|めん]の[店|みせ]に[忘|わす]れていましたね。', meaning: ['Có đây rồi! Bạn để quên ở quầy mặt nạ đấy.', 'Here it is! You left it at the mask stall.'] },
    keep: [['〜を[落|お]としてしまったんです', ['Tôi lỡ đánh rơi …', 'I am afraid I dropped my …']], ['[見|み]つかったら、[教|おし]えてください', ['Tìm thấy thì báo tôi nhé', 'If you find it, let me know']]],
    cards: { words: [['落とす', 'おとす', 'đánh rơi', 'to drop'], ['店', 'みせ', 'cửa hàng, quầy', 'shop, stall'], ['使う', 'つかう', 'dùng', 'to use'], ['忘れる', 'わすれる', 'quên', 'to forget']], points: [['〜てしまう／〜ちゃう', 4], ['〜たら', 4], ['〜とき', 4]] },
  },
]
