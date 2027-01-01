import type { Talk } from './kit'

export const platformTalks: Talk[] = [
  {
    id: 'tanaka5', who: 'tanaka', level: 5,
    task: ['Chào Tanaka buổi sáng', 'Say good morning to Tanaka'],
    turns: [
      {
        say: { ja: 'おはようございます。[今日|きょう]は[早|はや]いですね。', meaning: ['Chào buổi sáng. Hôm nay bạn đi sớm nhỉ.', 'Good morning. You are early today.'] }, manner: 'hello',
        ask: ['Chào lại và nói hôm nay có cuộc họp.', 'Greet him and say there is a meeting today.'],
        choices: [
          { ja: 'おはようございます。[今日|きょう]は[会議|かいぎ]がありますから。', meaning: ['Chào anh. Vì hôm nay có cuộc họp.', 'Good morning. There is a meeting today.'], fit: 2, why: ['「〜から」 cuối câu nêu lý do. Sự kiện như cuộc họp dùng 「あります」.', '「〜から」 at the end gives the reason. Events such as meetings take 「あります」.'] },
          { ja: 'おはようございます。[今日|きょう]は[会議|かいぎ]がいますから。', meaning: ['(sai động từ) Chào anh. Vì hôm nay có cuộc họp.', '(wrong verb) Good morning. There is a meeting today.'], fit: 1, why: ['Anh ấy hiểu, nhưng cuộc họp là sự kiện nên đi với 「あります」.', 'He understands, but a meeting is an event, so it takes 「あります」.'] },
          { ja: 'おやすみなさい。[今日|きょう]は[会議|かいぎ]がありますから。', meaning: ['Chúc ngủ ngon. Vì hôm nay có cuộc họp.', 'Good night. There is a meeting today.'], fit: 0, why: ['「おやすみなさい」 nói trước khi đi ngủ. Buổi sáng chào 「おはようございます」.', '「おやすみなさい」 is for bedtime. In the morning, say 「おはようございます」.'] },
        ],
      },
      {
        say: { ja: '[会議|かいぎ]は[何時|なんじ]からですか。', meaning: ['Họp từ mấy giờ?', 'What time does the meeting start?'] },
        ask: ['Từ mười giờ.', 'At ten.'],
        choices: [
          { ja: '[十時|じゅうじ]からです。', meaning: ['Từ 10 giờ.', 'From ten.'], fit: 2, why: ['Hỏi 「何時から」 thì đáp giờ kèm 「からです」.', 'The question is 「何時から」, so answer with the time and 「からです」.'] },
          { ja: '[十時|じゅうじ]がからです。', meaning: ['(thừa が) Từ 10 giờ.', '(extra が) From ten.'], fit: 1, why: ['Anh ấy đoán được, nhưng 「から」 đứng ngay sau giờ, không có 「が」.', 'He can guess, but 「から」 follows the time directly, without 「が」.'] },
          { ja: '[十時間|じゅうじかん]です。', meaning: ['Mười tiếng đồng hồ.', 'For ten hours.'], fit: 0, why: ['「十時間」 là độ dài mười tiếng. Lúc mười giờ là 「十時」.', '「十時間」 is a length of ten hours. Ten o’clock is 「十時」.'] },
        ],
      },
      {
        say: { ja: 'じゃあ、コーヒーを[飲|の]みませんか。', meaning: ['Vậy mình uống cà phê không?', 'Then how about a coffee?'] },
        ask: ['Bạn đồng ý vì vẫn còn thời gian.', 'You say yes, as there is still time.'],
        choices: [
          { ja: 'いいですね。まだ[時間|じかん]がありますから。', meaning: ['Hay đấy. Vẫn còn thời gian mà.', 'Good idea. There is still time.'], fit: 2, why: ['「まだ」 là vẫn còn.', '「まだ」 means “still”.'] },
          { ja: 'いいですね。もう[時間|じかん]がありますから。', meaning: ['Hay đấy. Đã có thời gian rồi.', 'Good idea. There is already time.'], fit: 1, why: ['「もう」 là đã, rồi. Nói vẫn còn thì dùng 「まだ」.', '「もう」 means “already”. For “still”, use 「まだ」.'] },
          { ja: 'すみません。もう[時間|じかん]がありません。', meaning: ['Xin lỗi. Hết giờ mất rồi.', 'Sorry. There is no time left.'], fit: 0, why: ['Câu rất tự nhiên nhưng là từ chối. Bạn vẫn còn thời gian mà.', 'A natural sentence, but it says no. You still have time.'] },
        ],
      },
    ],
    end: { ja: 'じゃあ、[行|い]きましょう。', meaning: ['Vậy mình đi thôi.', 'Then let us go.'] },
    keep: [['〜からです', ['Từ …', 'From …']], ['まだ[時間|じかん]があります', ['Vẫn còn thời gian', 'There is still time']]],
    cards: { words: [['早い', 'はやい', 'sớm', 'early'], ['時間', 'じかん', 'thời gian', 'time'], ['まだ', 'まだ', 'vẫn còn, chưa', 'still, not yet'], ['飲む', 'のむ', 'uống', 'to drink']], points: [['〜から（lý do）', 5], ['〜ませんか', 5]] },
  },
  {
    id: 'tanaka4', who: 'tanaka', level: 4,
    task: ['Chào về trước và hẹn việc ngày mai', 'Leave before Tanaka and plan for tomorrow'],
    turns: [
      {
        say: { ja: 'お[疲|つか]れさまです。もう[帰|かえ]るんですか。', meaning: ['Bạn vất vả rồi. Bạn về à?', 'Good work today. Are you going home already?'] }, manner: 'hello',
        ask: ['Việc xong rồi nên bạn xin phép về trước.', 'Your work is done, so you leave before him.'],
        choices: [
          { ja: 'はい、[仕事|しごと]が[終|お]わったので、お[先|さき]に[失礼|しつれい]します。', meaning: ['Vâng, xong việc rồi nên tôi xin phép về trước.', 'Yes, my work is done, so I will head home first.'], fit: 2, why: ['「お先に失礼します」 là câu chào khi về trước đồng nghiệp.', '「お先に失礼します」 is what you say when you leave before your colleagues.'] },
          { ja: 'はい、[仕事|しごと]が[終|お]わったので、もう[帰|かえ]るよ。', meaning: ['Ừ, xong việc rồi nên tôi về đây.', 'Yeah, my work is done, so I am off.'], fit: 1, why: ['Cách nói với bạn bè. Ở công ty nên chào 「お先に失礼します」.', 'This is how you talk to friends. At work, say 「お先に失礼します」.'] },
          { ja: 'はい、[仕事|しごと]がまだ[終|お]わっていないので、お[先|さき]に[失礼|しつれい]します。', meaning: ['Vâng, việc chưa xong nên tôi xin phép về trước.', 'Yes, my work is not done, so I will head home first.'], fit: 0, why: ['「まだ終わっていない」 là chưa xong. Lý do này không hợp để về.', '「まだ終わっていない」 means it is not finished yet. That is no reason to go home.'] },
        ],
      },
      {
        say: { ja: '[明日|あした]の[会議|かいぎ]は[十時|じゅうじ]からですよね。', meaning: ['Họp ngày mai từ 10 giờ đúng không?', 'Tomorrow’s meeting is at ten, right?'] },
        ask: ['Bạn nghĩ vậy, nhưng sẽ xem lại cho chắc.', 'You think so, but you will check again.'],
        choices: [
          { ja: 'そうだと[思|おも]いますが、もう[一度|いちど][見|み]てみます。', meaning: ['Tôi nghĩ là vậy, nhưng để tôi xem lại lần nữa.', 'I think so, but I will have another look.'], fit: 2, why: ['「〜てみます」 là làm thử xem sao. 「が」 nối hai ý một cách nhẹ nhàng.', '「〜てみます」 means to do something and see. 「が」 links the two ideas softly.'] },
          { ja: 'そうだと[思|おも]いますが、もう[一度|いちど][見|み]てしまいました。', meaning: ['Tôi nghĩ là vậy, nhưng tôi lỡ xem lại mất rồi.', 'I think so, but I ended up looking again.'], fit: 1, why: ['「〜てしまう」 là lỡ làm hoặc làm cho hết. Xem thử thì dùng 「〜てみます」.', '「〜てしまう」 means to do by accident or completely. To have a look, say 「〜てみます」.'] },
          { ja: 'そのはずがないと[思|おも]います。', meaning: ['Tôi nghĩ không thể nào như vậy.', 'I think that cannot be right.'], fit: 0, why: ['「はずがない」 là không thể nào. Bạn đang nghĩ là đúng mà.', '「はずがない」 means it cannot be. You think he is right.'] },
        ],
      },
      {
        say: { ja: 'じゃあ、お[茶|ちゃ]は[私|わたし]が[買|か]っておきますね。', meaning: ['Vậy tôi mua sẵn trà nhé.', 'Then I will get the tea beforehand.'] },
        ask: ['Cảm ơn và nhận phần photo tài liệu.', 'Thank him and offer to make the copies.'],
        choices: [
          { ja: 'ありがとうございます。コピーは[私|わたし]がしておきます。', meaning: ['Cảm ơn anh. Để tôi photo sẵn.', 'Thank you. I will make the copies beforehand.'], fit: 2, why: ['「〜ておく」 là làm sẵn cho việc sắp tới.', '「〜ておく」 is to do something in advance.'] },
          { ja: 'ありがとうございます。コピーは[私|わたし]がしてくれます。', meaning: ['(sai người làm) Cảm ơn anh. Tôi photo giúp tôi.', '(wrong doer) Thank you. I make the copies for me.'], fit: 1, why: ['「〜てくれる」 là người khác làm cho mình. Mình làm sẵn thì nói 「しておきます」.', '「〜てくれる」 is when someone else does it for you. For yourself, say 「しておきます」.'] },
          { ja: 'ありがとうございます。コピーはしなくてもいいです。', meaning: ['Cảm ơn anh. Không cần photo đâu.', 'Thank you. There is no need for copies.'], fit: 0, why: ['「〜なくてもいい」 là không cần làm. Bạn đang muốn nhận việc này.', '「〜なくてもいい」 means there is no need. You want to do this job.'] },
        ],
      },
    ],
    end: { ja: 'お[願|ねが]いします。じゃあ、また[明日|あした]。', meaning: ['Nhờ bạn nhé. Hẹn mai gặp.', 'Thank you. See you tomorrow.'] },
    keep: [['お[先|さき]に[失礼|しつれい]します', ['Tôi xin phép về trước', 'I will head home first']], ['〜ておきます', ['Tôi sẽ … sẵn', 'I will … beforehand']]],
    cards: { words: [['明日', 'あした', 'ngày mai', 'tomorrow'], ['仕事', 'しごと', 'công việc', 'work'], ['会議', 'かいぎ', 'cuộc họp', 'meeting'], ['帰る', 'かえる', 'về', 'to go home']], points: [['〜ておく', 4], ['〜てみる', 4], ['〜ので', 4]] },
  },
  {
    id: 'boss5', who: 'boss', level: 5,
    task: ['Nói với trưởng phòng là bạn đau đầu', 'Tell your manager that you have a headache'],
    turns: [
      {
        say: { ja: 'おはようございます。[元気|げんき]がありませんね。', meaning: ['Chào em. Trông em không được khỏe nhỉ.', 'Good morning. You do not look well.'] },
        ask: ['Bạn hơi đau đầu.', 'You have a slight headache.'],
        choices: [
          { ja: '[頭|あたま]が[少|すこ]し[痛|いた]いです。', meaning: ['Em hơi đau đầu ạ.', 'My head hurts a little.'], fit: 2, why: ['Chỗ đau đi với 「が」, rồi 「痛いです」.', 'The part that hurts takes 「が」, then 「痛いです」.'] },
          { ja: '[頭|あたま]を[少|すこ]し[痛|いた]いです。', meaning: ['(sai trợ từ) Em hơi đau đầu ạ.', '(wrong particle) My head hurts a little.'], fit: 1, why: ['Chị ấy hiểu, nhưng 「痛い」 đi với 「が」, không phải 「を」.', 'She understands, but 「痛い」 takes 「が」, not 「を」.'] },
          { ja: '[頭|あたま]がとてもいいです。', meaning: ['Em rất thông minh ạ.', 'I am very smart.'], fit: 0, why: ['「頭がいい」 là thông minh. Đau thì nói 「痛い」.', '「頭がいい」 means smart. For pain, say 「痛い」.'] },
        ],
      },
      {
        say: { ja: '[薬|くすり]はもう[飲|の]みましたか。', meaning: ['Em uống thuốc chưa?', 'Have you taken any medicine yet?'] }, manner: 'puzzled',
        ask: ['Bạn chưa uống.', 'You have not.'],
        choices: [
          { ja: 'いいえ、まだ[飲|の]んでいません。', meaning: ['Dạ chưa, em chưa uống.', 'No, I have not taken any yet.'], fit: 2, why: ['Việc chưa làm tới giờ: 「まだ＋〜ていません」.', 'Something not done so far: 「まだ + 〜ていません」.'] },
          { ja: 'いいえ、まだ[飲|の]みませんでした。', meaning: ['(sai thì) Dạ chưa, em đã không uống.', '(wrong tense) No, I did not take any yet.'], fit: 1, why: ['Muốn nói tới giờ vẫn chưa uống thì dùng 「まだ飲んでいません」.', 'To say you have not taken any so far, use 「まだ飲んでいません」.'] },
          { ja: 'はい、もう[飲|の]みました。', meaning: ['Vâng, em uống rồi.', 'Yes, I have already taken some.'], fit: 0, why: ['「もう〜ました」 là đã làm rồi. Bạn chưa uống mà.', '「もう〜ました」 says it is done. You have not taken any.'] },
        ],
      },
      {
        say: { ja: '[今日|きょう]は[早|はや]く[帰|かえ]ってもいいですよ。', meaning: ['Hôm nay em về sớm cũng được.', 'You may go home early today.'] }, manner: 'guide',
        ask: ['Cảm ơn. Bạn gửi thư xong rồi mới về.', 'Thank her. You will send a mail before you go.'],
        choices: [
          { ja: 'ありがとうございます。メールを[送|おく]ってから[帰|かえ]ります。', meaning: ['Cảm ơn chị. Em gửi mail xong rồi về.', 'Thank you. I will go home after I send a mail.'], fit: 2, why: ['「〜てから」 là làm xong việc trước rồi mới làm việc sau.', '「〜てから」 means one thing is done before the next.'] },
          { ja: 'ありがとうございます。メールを[送|おく]るから[帰|かえ]ります。', meaning: ['Cảm ơn chị. Vì em gửi mail nên em về.', 'Thank you. I will go home because I send a mail.'], fit: 1, why: ['Sau thể từ điển, 「から」 là vì. Nói xong rồi mới thì dùng 「送ってから」.', 'After the plain form, 「から」 means “because”. For “after”, say 「送ってから」.'] },
          { ja: 'ありがとうございます。[今日|きょう]は[帰|かえ]りません。', meaning: ['Cảm ơn chị. Hôm nay em không về.', 'Thank you. I will not go home today.'], fit: 0, why: ['「帰りません」 là không về. Chị ấy đang cho bạn về sớm.', '「帰りません」 means you will not go. She is letting you go early.'] },
        ],
      },
    ],
    end: { ja: 'わかりました。ゆっくり[休|やす]んでください。', meaning: ['Chị hiểu rồi. Em nghỉ ngơi nhé.', 'All right. Please get some rest.'] },
    keep: [['〜が[痛|いた]いです', ['Tôi đau …', 'My … hurts']], ['まだ〜ていません', ['Tôi chưa …', 'I have not … yet']]],
    cards: { words: [['頭', 'あたま', 'đầu', 'head'], ['痛い', 'いたい', 'đau', 'painful'], ['薬', 'くすり', 'thuốc', 'medicine'], ['休む', 'やすむ', 'nghỉ', 'to rest']], points: [['まだ〜ていない', 5], ['〜てから', 5], ['〜てもいい', 5]] },
  },
  {
    id: 'boss4', who: 'boss', level: 4,
    task: ['Xin lỗi trưởng phòng vì tàu trễ', 'Apologize to your manager for a late train'],
    turns: [
      {
        say: { ja: 'おはようございます。[何|なに]かありましたか。', meaning: ['Chào em. Có chuyện gì à?', 'Good morning. Did something happen?'] },
        ask: ['Bạn tới muộn vì tàu trễ. Nói với cấp trên.', 'You are late because of the train. Speak to your superior.'],
        choices: [
          { ja: '[遅|おそ]くなってすみません。[電車|でんしゃ]が[遅|おく]れてしまって…。', meaning: ['Em xin lỗi vì tới muộn. Tàu bị trễ mất ạ…', 'I am sorry I am late. The train was delayed…'], fit: 2, why: ['Xin lỗi trước, lý do sau. 「〜てしまって」 ở đây tỏ ý tiếc vì tàu trễ.', 'Apologize first, then give the reason. Here 「〜てしまって」 shows that you regret it.'] },
          { ja: 'ごめん、[電車|でんしゃ]が[遅|おく]れちゃって。', meaning: ['Xin lỗi nha, tàu trễ mất.', 'Sorry, the train was late.'], fit: 1, why: ['Câu này nói với bạn bè thì hay. Với cấp trên, dùng 「すみません」 và 「〜てしまって」.', 'Fine with friends. With a superior, use 「すみません」 and 「〜てしまって」.'] },
          { ja: '[早|はや]くなってすみません。[電車|でんしゃ]が[空|す]いていて…。', meaning: ['Em xin lỗi vì tới sớm. Tàu vắng quá ạ…', 'I am sorry I am early. The train was empty…'], fit: 0, why: ['「早い」 là sớm. Tới muộn là 「遅い」.', '「早い」 is early. Late is 「遅い」.'] },
        ],
      },
      {
        say: { ja: 'まだ[間|ま]に[合|あ]いますよ。お[土産|みやげ]は[持|も]ってきましたか。', meaning: ['Vẫn kịp mà. Em mang quà cho khách tới chưa?', 'We are still in time. Did you bring the gift for the customer?'] }, manner: 'agree',
        ask: ['Bạn có mang theo đây.', 'You have it with you.'],
        choices: [
          { ja: 'はい、[持|も]ってきました。', meaning: ['Vâng, em mang tới rồi ạ.', 'Yes, I brought it.'], fit: 2, why: ['「持ってくる」 là mang tới đây, 「持っていく」 là mang đi nơi khác.', '「持ってくる」 is to bring it here, 「持っていく」 is to take it elsewhere.'] },
          { ja: 'はい、[持|も]っていきました。', meaning: ['Vâng, em mang đi rồi ạ.', 'Yes, I took it there.'], fit: 1, why: ['「持っていく」 là mang đi nơi khác. Mang tới đây thì nói 「持ってきました」.', '「持っていく」 takes it away to another place. To here is 「持ってきました」.'] },
          { ja: 'いいえ、[持|も]って[帰|かえ]りました。', meaning: ['Không, em mang về nhà rồi ạ.', 'No, I took it back home.'], fit: 0, why: ['「持って帰る」 là mang về. Quà đang ở trong tay bạn.', '「持って帰る」 is to take it home. The gift is in your hand.'] },
        ],
      },
      {
        say: { ja: '[私|わたし]たちがお[客|きゃく]さんに[会|あ]うのは[何時|なんじ]でしたか。', meaning: ['Chị em mình gặp khách lúc mấy giờ nhỉ?', 'What time are we meeting the customer?'] }, manner: 'puzzled',
        ask: ['Hẹn gặp lúc ba giờ. Dùng lời khiêm nhường.', 'You are to meet at three. Use a humble form.'],
        choices: [
          { ja: '[三時|さんじ]にお[会|あ]いする[約束|やくそく]です。', meaning: ['Mình hẹn gặp lúc 3 giờ ạ.', 'We are to meet them at three.'], fit: 2, why: ['「お〜する」 hạ hành động của phía mình xuống, hợp khi nhắc tới khách.', '「お〜する」 humbles what your side does. It fits when you speak of a customer.'] },
          { ja: '[三時|さんじ]にお[会|あ]いになる[約束|やくそく]です。', meaning: ['(kính ngữ cho mình) Mình hẹn gặp lúc 3 giờ ạ.', '(honorific for yourself) We are to meet them at three.'], fit: 1, why: ['「お〜になる」 nâng người khác lên. Nói về phía mình thì dùng 「お会いする」.', '「お〜になる」 raises other people. For your own side, say 「お会いする」.'] },
          { ja: '[三時|さんじ]までお[待|ま]ちください。', meaning: ['Xin quý khách chờ tới 3 giờ.', 'Please wait until three.'], fit: 0, why: ['Đây là lời nói với khách, không phải câu trả lời cho trưởng phòng.', 'This is what you say to a customer. It does not answer your manager.'] },
        ],
      },
    ],
    end: { ja: 'では、[急|いそ]ぎましょう。[次|つぎ]の[電車|でんしゃ]に[乗|の]れば、[大丈夫|だいじょうぶ]です。', meaning: ['Vậy mình nhanh lên. Lên được chuyến sau là ổn.', 'Then let us hurry. If we take the next train, we will be fine.'] },
    keep: [['[遅|おそ]くなってすみません', ['Em xin lỗi vì tới muộn', 'I am sorry I am late']], ['お[会|あ]いする[約束|やくそく]です', ['Có hẹn gặp (khiêm nhường)', 'We are to meet them (humble)']]],
    cards: { words: [['遅れる', 'おくれる', 'trễ', 'to be late'], ['約束', 'やくそく', 'lời hẹn', 'appointment'], ['お土産', 'おみやげ', 'quà', 'gift'], ['急ぐ', 'いそぐ', 'vội', 'to hurry']], points: [['お〜する', 4], ['〜てくる', 4], ['〜てしまう／〜ちゃう', 4]] },
  },
  {
    id: 'guard5', who: 'guard', level: 5,
    task: ['Hỏi tàu có dừng ở ga Sakura không', 'Ask whether the train stops at Sakura'],
    turns: [
      {
        ask: ['Hỏi tàu này có dừng ở ga Sakura không.', 'Ask whether this train stops at Sakura Station.'],
        choices: [
          { ja: 'すみません。この[電車|でんしゃ]はさくら[駅|えき]に[止|と]まりますか。', meaning: ['Xin lỗi, tàu này có dừng ở ga Sakura không ạ?', 'Excuse me. Does this train stop at Sakura Station?'], fit: 2, why: ['「止まる」 là dừng lại. Ga mà tàu dừng đi với 「に」.', '「止まる」 is to stop. The station takes 「に」.'] },
          { ja: 'すみません。この[電車|でんしゃ]はさくら[駅|えき]を[止|と]まりますか。', meaning: ['(sai trợ từ) Xin lỗi, tàu này có dừng ở ga Sakura không ạ?', '(wrong particle) Excuse me. Does this train stop at Sakura Station?'], fit: 1, why: ['Chú ấy hiểu, nhưng nơi dừng đi với 「に」, không phải 「を」.', 'He understands, but the place takes 「に」, not 「を」.'] },
          { ja: 'すみません。この[電車|でんしゃ]はさくら[駅|えき]で[買|か]いますか。', meaning: ['Xin lỗi, tàu này mua ở ga Sakura ạ?', 'Excuse me. Do you buy this train at Sakura Station?'], fit: 0, why: ['「買います」 là mua. Dừng là 「止まります」.', '「買います」 is to buy. To stop is 「止まります」.'] },
        ],
      },
      {
        say: { ja: 'いいえ、[止|と]まりません。[次|つぎ]の[電車|でんしゃ]に[乗|の]ってください。', meaning: ['Không, tàu này không dừng. Bạn lên chuyến sau nhé.', 'No, it does not. Please take the next train.'] }, manner: 'guide',
        ask: ['Hỏi chuyến sau mấy giờ tới.', 'Ask when the next one comes.'],
        choices: [
          { ja: '[次|つぎ]の[電車|でんしゃ]は[何時|なんじ]に[来|き]ますか。', meaning: ['Chuyến sau mấy giờ tới ạ?', 'What time does the next train come?'], fit: 2, why: ['Giờ giấc đi với 「に」.', 'A clock time takes 「に」.'] },
          { ja: '[次|つぎ]の[電車|でんしゃ]は[何時|なんじ]を[来|き]ますか。', meaning: ['(sai trợ từ) Chuyến sau mấy giờ tới ạ?', '(wrong particle) What time does the next train come?'], fit: 1, why: ['Người nghe hiểu, nhưng giờ giấc đi với 「に」, không phải 「を」.', 'It is understood, but a clock time takes 「に」, not 「を」.'] },
          { ja: '[前|まえ]の[電車|でんしゃ]は[何時|なんじ]に[来|き]ましたか。', meaning: ['Chuyến trước mấy giờ tới ạ?', 'What time did the last train come?'], fit: 0, why: ['「前の」 là chuyến trước. Chuyến sau là 「次の」.', '「前の」 is the one before. The next one is 「次の」.'] },
        ],
      },
      {
        say: { ja: '[五分後|ごふんご]に[来|き]ます。', meaning: ['Năm phút nữa tới.', 'It comes in five minutes.'] }, manner: 'serve',
        ask: ['Cảm ơn, bạn sẽ chờ ở đây.', 'Say thanks. You will wait here.'],
        choices: [
          { ja: 'ありがとうございます。ここで[待|ま]ちます。', meaning: ['Cảm ơn chú. Tôi chờ ở đây.', 'Thank you. I will wait here.'], fit: 2, why: ['Chờ là hành động nên nơi chốn đi với 「で」.', 'Waiting is an action, so the place takes 「で」.'] },
          { ja: 'ありがとうございます。ここに[待|ま]ちます。', meaning: ['(sai trợ từ) Cảm ơn chú. Tôi chờ ở đây.', '(wrong particle) Thank you. I will wait here.'], fit: 1, why: ['Với 「待つ」, nơi chờ đi với 「で」.', 'With 「待つ」, the place where you wait takes 「で」.'] },
          { ja: 'ありがとうございます。ここで[待|ま]ってください。', meaning: ['Cảm ơn chú. Chú chờ ở đây nhé.', 'Thank you. Please wait here.'], fit: 0, why: ['「待ってください」 là bảo người khác chờ. Mình chờ thì nói 「待ちます」.', '「待ってください」 tells someone else to wait. For yourself, say 「待ちます」.'] },
        ],
      },
    ],
    end: { ja: 'はい。[気|き]をつけてください。', meaning: ['Vâng. Bạn cẩn thận nhé.', 'Yes. Please be careful.'] },
    keep: [['〜に[止|と]まりますか', ['Có dừng ở … không?', 'Does it stop at …?']], ['ここで[待|ま]ちます', ['Tôi chờ ở đây', 'I will wait here']]],
    cards: { words: [['止まる', 'とまる', 'dừng', 'to stop'], ['次', 'つぎ', 'tiếp theo', 'next'], ['来る', 'くる', 'đến', 'to come'], ['待つ', 'まつ', 'chờ', 'to wait']], points: [['この／その／あの／どの', 5], ['〜てください', 5]] },
  },
  {
    id: 'guard4', who: 'guard', level: 4,
    task: ['Xoay xở khi tàu ngừng chạy', 'Find another way when the trains stop'],
    turns: [
      {
        say: { ja: 'すみません。[今|いま]、[電車|でんしゃ]が[止|と]まっています。', meaning: ['Xin lỗi. Hiện tàu đang ngừng chạy.', 'I am sorry. The trains are not running at the moment.'] }, manner: 'serve',
        ask: ['Hỏi khi nào tàu chạy lại.', 'Ask when they will run again.'],
        choices: [
          { ja: 'いつごろ[動|うご]きますか。', meaning: ['Khoảng khi nào tàu chạy ạ?', 'About when will they run?'], fit: 2, why: ['「動く」 là tự chuyển động. 「ごろ」 hỏi thời điểm ước chừng.', '「動く」 is to move by itself. 「ごろ」 asks for a rough time.'] },
          { ja: 'いつごろ[動|うご]かしますか。', meaning: ['Khoảng khi nào chú cho tàu chạy?', 'About when will you move them?'], fit: 1, why: ['「動かす」 nhấn vào người cho tàu chạy. Hỏi tàu chạy khi nào thì dùng 「動く」.', '「動かす」 is about who moves the train. To ask when it runs, use 「動く」.'] },
          { ja: 'いつごろ[止|と]まりましたか。', meaning: ['Tàu dừng từ khi nào ạ?', 'About when did they stop?'], fit: 0, why: ['Câu này hỏi lúc tàu dừng, chưa phải lúc tàu chạy lại.', 'This asks when they stopped, not when they start again.'] },
        ],
      },
      {
        say: { ja: 'あと[一時間|いちじかん]ぐらいかかるかもしれません。', meaning: ['Có thể mất khoảng một tiếng nữa.', 'It may take about another hour.'] }, manner: 'puzzled',
        ask: ['Bạn sắp trễ họp. Hỏi có đi xe buýt tới ga Midori được không.', 'You are about to be late for a meeting. Ask whether you can get to Midori Station by bus.'],
        choices: [
          { ja: '[会議|かいぎ]に[遅|おく]れそうなんですが、みどり[駅|えき]までバスで[行|い]けますか。', meaning: ['Tôi sắp trễ họp mất, đi xe buýt tới ga Midori được không ạ?', 'I am going to be late for a meeting. Can I get to Midori Station by bus?'], fit: 2, why: ['「遅れそう」 là có vẻ sắp trễ. 「行ける」 là đi được.', '「遅れそう」 means it looks as if you will be late. 「行ける」 is “can go”.'] },
          { ja: '[会議|かいぎ]に[遅|おく]れるそうなんですが、みどり[駅|えき]までバスで[行|い]けますか。', meaning: ['Nghe nói tôi sẽ trễ họp, đi xe buýt tới ga Midori được không ạ?', 'I hear I will be late for a meeting. Can I get to Midori Station by bus?'], fit: 1, why: ['「遅れるそう」 là thuật lại điều nghe được. Tự đoán mình sắp trễ thì dùng 「遅れそう」.', '「遅れるそう」 passes on what you heard. For your own guess, say 「遅れそう」.'] },
          { ja: '[会議|かいぎ]が[終|お]わったんですが、みどり[駅|えき]までバスで[行|い]けますか。', meaning: ['Họp xong rồi, đi xe buýt tới ga Midori được không ạ?', 'The meeting is over. Can I get to Midori Station by bus?'], fit: 0, why: ['「終わった」 là đã xong. Cuộc họp của bạn còn chưa bắt đầu.', '「終わった」 means it is over. Your meeting has not started.'] },
        ],
      },
      {
        say: { ja: 'はい。バスは[東口|ひがしぐち]の[前|まえ]から[出|で]ます。', meaning: ['Được. Xe buýt chạy từ trước cửa Đông.', 'Yes. The buses leave from the east exit.'] }, manner: 'guide',
        ask: ['Hỏi cách tới cửa Đông.', 'Ask how to get to the east exit.'],
        choices: [
          { ja: '[東口|ひがしぐち]へはどう[行|い]けばいいですか。', meaning: ['Đi tới cửa Đông thế nào ạ?', 'How do I get to the east exit?'], fit: 2, why: ['「どう〜ばいいですか」 là hỏi nên làm thế nào.', '「どう〜ばいいですか」 asks what you should do.'] },
          { ja: '[東口|ひがしぐち]へはどう[行|い]けばよかったですか。', meaning: ['Đáng lẽ tôi phải tới cửa Đông thế nào ạ?', 'How should I have gone to the east exit?'], fit: 1, why: ['「〜ばよかったですか」 hỏi chuyện đã qua, lẽ ra nên đi thế nào. Hỏi để đi bây giờ thì dùng 「〜ばいいですか」.', '「〜ばよかったですか」 asks what you should have done. To ask the way now, use 「〜ばいいですか」.'] },
          { ja: '[東口|ひがしぐち]へは[行|い]かなくてもいいですか。', meaning: ['Tôi không tới cửa Đông cũng được chứ ạ?', 'Is it all right if I do not go to the east exit?'], fit: 0, why: ['「〜なくてもいい」 là không làm cũng được. Bạn cần tới đó mà.', '「〜なくてもいい」 means you need not. You have to go there.'] },
        ],
      },
    ],
    end: { ja: 'この[階段|かいだん]を[上|あ]がって、[右|みぎ]です。', meaning: ['Bạn lên cầu thang này rồi rẽ phải.', 'Go up these stairs and turn right.'] },
    keep: [['〜に[遅|おく]れそうなんですが…', ['Tôi sắp trễ … mất', 'I am going to be late for …']], ['どう[行|い]けばいいですか', ['Đi thế nào ạ?', 'How do I get there?']]],
    cards: { words: [['バス', 'バス', 'xe buýt', 'bus'], ['止まる', 'とまる', 'dừng', 'to stop'], ['階段', 'かいだん', 'cầu thang', 'stairs'], ['右', 'みぎ', 'bên phải', 'right']], points: [['〜そうだ（vẻ ngoài）', 4], ['〜ば', 4], ['〜かもしれない', 4]] },
  },
  {
    id: 'kiosk5', who: 'kiosk', level: 5,
    task: ['Mua trà lạnh và tờ báo', 'Buy cold tea and a newspaper'],
    turns: [
      {
        say: { ja: 'いらっしゃいませ。', meaning: ['Xin mời.', 'Welcome.'] }, manner: 'hello',
        ask: ['Bạn muốn mua trà lạnh.', 'You want to buy cold tea.'],
        choices: [
          { ja: '[冷|つめ]たいお[茶|ちゃ]をください。', meaning: ['Cho tôi trà lạnh.', 'A cold tea, please.'], fit: 2, why: ['Đồ vật, đồ uống lạnh thì dùng 「冷たい」.', 'Cold things and drinks are 「冷たい」.'] },
          { ja: '[寒|さむ]いお[茶|ちゃ]をください。', meaning: ['(sai từ) Cho tôi trà lạnh.', '(wrong word) A cold tea, please.'], fit: 1, why: ['Cô ấy đoán được, nhưng 「寒い」 nói về thời tiết. Đồ uống thì dùng 「冷たい」.', 'She can guess, but 「寒い」 is for the weather. Drinks are 「冷たい」.'] },
          { ja: '[熱|あつ]いお[茶|ちゃ]をください。', meaning: ['Cho tôi trà nóng.', 'A hot tea, please.'], fit: 0, why: ['「熱い」 là nóng. Bạn muốn trà lạnh.', '「熱い」 is hot. You want a cold one.'] },
        ],
      },
      {
        say: { ja: 'はい。ほかには？', meaning: ['Vâng. Còn gì nữa không ạ?', 'Sure. Anything else?'] }, manner: 'serve',
        ask: ['Lấy thêm tờ báo này.', 'You also want this newspaper.'],
        choices: [
          { ja: 'この[新聞|しんぶん]もください。', meaning: ['Cho tôi cả tờ báo này.', 'This newspaper, too, please.'], fit: 2, why: ['Mua thêm món nữa thì thay 「を」 bằng 「も」.', 'For one more item, 「も」 takes the place of 「を」.'] },
          { ja: 'この[新聞|しんぶん]をもください。', meaning: ['(thừa を) Cho tôi cả tờ báo này.', '(extra を) This newspaper, too, please.'], fit: 1, why: ['「をも」 là lối văn viết, nghe quá kiểu cách khi mua hàng. Chỉ cần 「も」.', '「をも」 belongs to written language and sounds too formal in a shop. 「も」 is enough.'] },
          { ja: 'この[新聞|しんぶん]はもう[読|よ]みました。', meaning: ['Báo này tôi đọc rồi.', 'I have already read this newspaper.'], fit: 0, why: ['Câu này kể là đã đọc, không phải hỏi mua.', 'This says you have read it. It does not ask to buy it.'] },
        ],
      },
      {
        say: { ja: '[三百五十円|さんびゃくごじゅうえん]です。', meaning: ['350 yên ạ.', '350 yen, please.'] },
        ask: ['Bạn chỉ có tờ mười nghìn yên. Hỏi có được không.', 'You only have a 10,000 yen note. Ask if that is all right.'],
        choices: [
          { ja: '[一万円|いちまんえん]でもいいですか。', meaning: ['Tôi đưa tờ 10.000 yên được không?', 'Is a 10,000 yen note all right?'], fit: 2, why: ['「〜でもいいですか」 hỏi xem dùng thứ đó có được không.', '「〜でもいいですか」 asks whether that will do.'] },
          { ja: '[一万円|いちまんえん]をいいですか。', meaning: ['(sai trợ từ) Tôi đưa tờ 10.000 yên được không?', '(wrong particle) Is a 10,000 yen note all right?'], fit: 1, why: ['Cô ấy đoán được, nhưng phải nói 「一万円でもいいですか」.', 'She can guess, but it has to be 「一万円でもいいですか」.'] },
          { ja: '[一万円|いちまんえん]もしますか。', meaning: ['Những 10.000 yên cơ à?', 'Is it as much as 10,000 yen?'], fit: 0, why: ['Câu này nghe như chê đắt. Giá chỉ 350 yên.', 'This sounds like a complaint about the price. It is only 350 yen.'] },
        ],
      },
    ],
    end: { ja: 'はい、[大丈夫|だいじょうぶ]ですよ。ありがとうございます。', meaning: ['Được ạ. Cảm ơn bạn.', 'Yes, that is fine. Thank you.'] },
    keep: [['〜もください', ['Cho tôi cả …', '…, too, please']], ['〜でもいいですか', ['… có được không?', 'Is … all right?']]],
    cards: { words: [['冷たい', 'つめたい', 'lạnh (đồ vật)', 'cold'], ['お茶', 'おちゃ', 'trà', 'tea'], ['新聞', 'しんぶん', 'báo', 'newspaper'], ['読む', 'よむ', 'đọc', 'to read']], points: [['〜も', 5], ['〜をください', 5]] },
  },
  {
    id: 'kiosk4', who: 'kiosk', level: 4,
    task: ['Chọn hộp cơm ăn trên tàu', 'Choose a boxed lunch for the train'],
    turns: [
      {
        say: { ja: 'いらっしゃいませ。お[弁当|べんとう]はいかがですか。', meaning: ['Xin mời. Bạn dùng cơm hộp không ạ?', 'Welcome. Would you like a boxed lunch?'] }, manner: 'hello',
        ask: ['Hỏi hộp nào dễ ăn trên tàu.', 'Ask which one is easy to eat on a train.'],
        choices: [
          { ja: '[電車|でんしゃ]の[中|なか]で[食|た]べやすいのはどれですか。', meaning: ['Hộp nào dễ ăn trên tàu ạ?', 'Which one is easy to eat on a train?'], fit: 2, why: ['「〜やすい」 là dễ làm. 「の」 thay cho hộp cơm.', '「〜やすい」 means easy to do. 「の」 stands for the lunch.'] },
          { ja: '[電車|でんしゃ]の[中|なか]で[食|た]べるやすいのはどれですか。', meaning: ['(sai dạng từ) Hộp nào dễ ăn trên tàu ạ?', '(wrong form) Which one is easy to eat on a train?'], fit: 1, why: ['Người nghe hiểu, nhưng 「やすい」 ghép với dạng bỏ 「ます」: 「食べます」 thành 「食べやすい」.', 'It is understood, but 「やすい」 follows the form without 「ます」: 「食べます」 becomes 「食べやすい」.'] },
          { ja: '[電車|でんしゃ]の[中|なか]で[食|た]べにくいのはどれですか。', meaning: ['Hộp nào khó ăn trên tàu ạ?', 'Which one is hard to eat on a train?'], fit: 0, why: ['「〜にくい」 là khó làm, ngược với 「〜やすい」.', '「〜にくい」 means hard to do, the opposite of 「〜やすい」.'] },
        ],
      },
      {
        say: { ja: 'これなら、[手|て]で[食|た]べられますよ。', meaning: ['Hộp này thì ăn bằng tay được ạ.', 'You can eat this one with your hands.'] }, manner: 'guide',
        ask: ['Bạn không ăn được trứng. Hỏi trong đó có trứng không.', 'You cannot eat eggs. Ask whether there is egg in it.'],
        choices: [
          { ja: '[卵|たまご]が[入|はい]っていますか。', meaning: ['Trong này có trứng không ạ?', 'Is there egg in it?'], fit: 2, why: ['「入っている」 tả tình trạng có sẵn bên trong.', '「入っている」 describes what is inside.'] },
          { ja: '[卵|たまご]が[入|い]れていますか。', meaning: ['(sai động từ) Trong này có trứng không ạ?', '(wrong verb) Is there egg in it?'], fit: 1, why: ['「入れる」 cần người làm và đi với 「を」. Có bên trong là 「入っている」.', '「入れる」 needs someone who does it and takes 「を」. To be inside is 「入っている」.'] },
          { ja: '[卵|たまご]を[入|い]れてもらえますか。', meaning: ['Cho thêm trứng giúp tôi được không?', 'Could you put an egg in?'], fit: 0, why: ['Câu này nhờ cho thêm trứng, ngược với điều bạn cần.', 'This asks for an egg, the opposite of what you need.'] },
        ],
      },
      {
        say: { ja: 'いいえ、[入|はい]っていません。', meaning: ['Không có ạ.', 'No, there is none.'] }, manner: 'agree',
        ask: ['Chọn hộp đó, hỏi có trả bằng thẻ được không.', 'Choose it and ask if you can pay by card.'],
        choices: [
          { ja: 'じゃあ、これにします。カードで[払|はら]えますか。', meaning: ['Vậy tôi lấy hộp này. Trả bằng thẻ được không ạ?', 'Then I will take this one. Can I pay by card?'], fit: 2, why: ['「〜にする」 là chọn. Phương tiện đi với 「で」.', '「〜にする」 is to decide on something. The means takes 「で」.'] },
          { ja: 'じゃあ、これになります。カードで[払|はら]えますか。', meaning: ['Vậy là thành hộp này. Trả bằng thẻ được không ạ?', 'Then it becomes this one. Can I pay by card?'], fit: 1, why: ['「〜になる」 là tự thành ra. Mình chọn thì nói 「これにします」.', '「〜になる」 is to become. When you choose, say 「これにします」.'] },
          { ja: 'じゃあ、これにします。カードを[忘|わす]れました。', meaning: ['Vậy tôi lấy hộp này. Tôi quên thẻ rồi.', 'Then I will take this one. I forgot my card.'], fit: 0, why: ['「忘れました」 là đã quên. Bạn cần hỏi trả bằng thẻ.', '「忘れました」 means you forgot it. You need to ask about paying.'] },
        ],
      },
    ],
    end: { ja: 'はい、[払|はら]えますよ。いってらっしゃい。', meaning: ['Được ạ. Bạn đi vui nhé.', 'Yes, you can. Have a good trip.'] },
    keep: [['〜やすいのはどれですか', ['Cái nào dễ …?', 'Which one is easy to …?']], ['カードで[払|はら]えますか', ['Trả bằng thẻ được không?', 'Can I pay by card?']]],
    cards: { words: [['お弁当', 'おべんとう', 'cơm hộp', 'boxed lunch'], ['卵', 'たまご', 'trứng', 'egg'], ['入る', 'はいる', 'vào, ở trong', 'to go in, to be in'], ['払う', 'はらう', 'trả tiền', 'to pay']], points: [['〜やすい／〜にくい', 4], ['〜える／〜られる（khả năng）', 4], ['〜にする（chọn）', 5]] },
  },
  {
    id: 'grandpa5', who: 'grandpa', level: 5,
    task: ['Nhường ghế cho ông cụ', 'Offer an elderly man your seat'],
    turns: [
      {
        say: { ja: 'ああ、[疲|つか]れました。', meaning: ['Ôi, mệt quá.', 'Oh, I am tired.'] },
        ask: ['Mời ông ngồi.', 'Offer him your seat.'],
        choices: [
          { ja: 'どうぞ、[座|すわ]ってください。', meaning: ['Mời ông ngồi ạ.', 'Please, have a seat.'], fit: 2, why: ['「どうぞ」 khi nhường, rồi 「〜てください」.', '「どうぞ」 offers something, followed by 「〜てください」.'] },
          { ja: 'どうぞ、[座|すわ]って。', meaning: ['Ngồi đi.', 'Here, sit.'], fit: 1, why: ['Ông hiểu, nhưng với người lớn tuổi nên nói đủ 「座ってください」.', 'He understands, but say the full 「座ってください」 to an older person.'] },
          { ja: 'どうぞ、[立|た]ってください。', meaning: ['Mời ông đứng ạ.', 'Please, stand up.'], fit: 0, why: ['「立つ」 là đứng. Ngồi là 「座る」.', '「立つ」 is to stand. To sit is 「座る」.'] },
        ],
      },
      {
        say: { ja: 'ありがとう。[学生|がくせい]さんですか。', meaning: ['Cảm ơn cháu. Cháu là học sinh à?', 'Thank you. Are you a student?'] }, manner: 'agree',
        ask: ['Không, bạn là nhân viên công ty.', 'No, you work for a company.'],
        choices: [
          { ja: 'いいえ、[会社員|かいしゃいん]です。', meaning: ['Dạ không, cháu là nhân viên công ty.', 'No, I am an office worker.'], fit: 2, why: ['Người đi làm ở công ty là 「会社員」.', 'Someone who works for a company is a 「会社員」.'] },
          { ja: 'いいえ、[会社|かいしゃ]です。', meaning: ['Dạ không, cháu là công ty.', 'No, I am a company.'], fit: 1, why: ['Ông đoán được, nhưng 「会社」 là công ty. Thêm 「員」 mới là người làm ở đó.', 'He can guess, but 「会社」 is the company. 「員」 makes it a person.'] },
          { ja: 'はい、[学生|がくせい]でした。', meaning: ['Vâng, cháu từng là học sinh.', 'Yes, I was a student.'], fit: 0, why: ['「でした」 là chuyện đã qua. Ông hỏi bây giờ bạn làm gì.', '「でした」 is the past. He asks what you are now.'] },
        ],
      },
      {
        say: { ja: 'どこまで[行|い]きますか。', meaning: ['Cháu đi tới đâu?', 'How far are you going?'] },
        ask: ['Bạn đi tới ga Midori.', 'You are going to Midori Station.'],
        choices: [
          { ja: 'みどり[駅|えき]まで[行|い]きます。', meaning: ['Cháu đi tới ga Midori ạ.', 'I am going as far as Midori Station.'], fit: 2, why: ['「まで」 là tới tận đâu, khớp với câu hỏi 「どこまで」.', '「まで」 is the end of the trip and matches 「どこまで」.'] },
          { ja: 'みどり[駅|えき]まで[来|き]ます。', meaning: ['Cháu tới ga Midori ở đây ạ.', 'I am coming as far as Midori Station.'], fit: 1, why: ['Bạn đang nói về nơi mình sẽ đi tới, nên dùng 「行く」.', 'You are talking about where you are heading, so use 「行く」.'] },
          { ja: 'みどり[駅|えき]から[来|き]ました。', meaning: ['Cháu từ ga Midori tới ạ.', 'I came from Midori Station.'], fit: 0, why: ['「から」 là điểm bắt đầu. Ông hỏi nơi bạn sẽ tới.', '「から」 is where you started. He asks where you are going.'] },
        ],
      },
    ],
    end: { ja: '[私|わたし]もです。[一緒|いっしょ]に[行|い]きましょう。', meaning: ['Ông cũng vậy. Mình đi cùng nhé.', 'Me, too. Let us go together.'] },
    keep: [['どうぞ、[座|すわ]ってください', ['Mời ngồi ạ', 'Please, have a seat']], ['〜まで[行|い]きます', ['Tôi đi tới …', 'I am going as far as …']]],
    cards: { words: [['座る', 'すわる', 'ngồi', 'to sit'], ['会社員', 'かいしゃいん', 'nhân viên công ty', 'office worker'], ['疲れる', 'つかれる', 'mệt', 'to get tired'], ['駅', 'えき', 'nhà ga', 'station']], points: [['〜てください', 5], ['〜まで', 5]] },
  },
  {
    id: 'grandpa4', who: 'grandpa', level: 4,
    task: ['Xách hành lý giúp ông cụ', 'Help an elderly man with his bag'],
    turns: [
      {
        say: { ja: 'この[荷物|にもつ]、[重|おも]くてね…。', meaning: ['Hành lý này nặng quá…', 'This bag is so heavy…'] },
        ask: ['Đề nghị xách giúp, nói cho lịch sự.', 'Offer to carry it, politely.'],
        choices: [
          { ja: 'よかったら、お[持|も]ちしましょうか。', meaning: ['Nếu được, để cháu xách giúp ạ?', 'Shall I carry it for you?'], fit: 2, why: ['「お〜する」 là khiêm nhường, 「〜ましょうか」 là đề nghị giúp.', '「お〜する」 is humble, and 「〜ましょうか」 offers help.'] },
          { ja: 'よかったら、[持|も]ってあげましょうか。', meaning: ['Nếu muốn, cháu xách cho ông nhé?', 'Shall I do you the favor of carrying it?'], fit: 1, why: ['Người lớn tuổi nghe 「〜てあげる」 dễ thấy như bị ban ơn. Nên dùng 「お持ちします」.', 'To an older person, 「〜てあげる」 can sound like a favor from above. 「お持ちします」 is better.'] },
          { ja: 'よかったら、[持|も]ってもらえますか。', meaning: ['Nếu được, ông xách giúp cháu nhé?', 'Could you carry it for me?'], fit: 0, why: ['「〜てもらえますか」 là nhờ người khác. Ông mới là người cần giúp.', '「〜てもらえますか」 asks someone else to do it. He is the one who needs help.'] },
        ],
      },
      {
        say: { ja: 'ありがとう。[孫|まご]に[会|あ]いに[行|い]くんだよ。', meaning: ['Cảm ơn cháu. Ông đi thăm cháu nội đấy.', 'Thank you. I am on my way to see my grandchild.'] }, manner: 'agree',
        ask: ['Hỏi cháu của ông mấy tuổi.', 'Ask how old the grandchild is.'],
        choices: [
          { ja: 'お[孫|まご]さんはおいくつですか。', meaning: ['Cháu của ông mấy tuổi rồi ạ?', 'How old is your grandchild?'], fit: 2, why: ['Cháu của người khác gọi lịch sự là 「お孫さん」. 「おいくつ」 hỏi tuổi lịch sự.', 'Someone else’s grandchild is politely 「お孫さん」. 「おいくつ」 asks an age politely.'] },
          { ja: '[孫|まご]は[何歳|なんさい]？', meaning: ['Cháu mấy tuổi?', 'How old is the grandchild?'], fit: 1, why: ['Ông hiểu, nhưng với người lớn tuổi mới gặp thì quá cộc.', 'He understands, but it is too blunt for an older person you have just met.'] },
          { ja: 'お[孫|まご]さんはおいくらですか。', meaning: ['Cháu của ông bao nhiêu tiền ạ?', 'How much is your grandchild?'], fit: 0, why: ['「いくら」 hỏi giá tiền. Hỏi tuổi là 「いくつ」.', '「いくら」 asks a price. For age, say 「いくつ」.'] },
        ],
      },
      {
        say: { ja: '[六歳|ろくさい]だよ。[今年|ことし]、[小学生|しょうがくせい]になったんだ。', meaning: ['Sáu tuổi. Năm nay nó vào tiểu học rồi.', 'Six. The little one started school this year.'] },
        ask: ['Nói chắc ông mong gặp cháu lắm.', 'Say that he must be looking forward to it.'],
        choices: [
          { ja: '[会|あ]うのが[楽|たの]しみですね。', meaning: ['Ông mong gặp cháu lắm nhỉ.', 'You must be looking forward to it.'], fit: 2, why: ['「楽しみ」 là háo hức chờ điều sắp tới. 「の」 biến 「会う」 thành danh từ.', '「楽しみ」 is looking forward to something. 「の」 turns 「会う」 into a noun.'] },
          { ja: '[会|あ]うのが[楽|たの]しかったですね。', meaning: ['Gặp cháu vui quá nhỉ.', 'Meeting was fun, was it not?'], fit: 1, why: ['「楽しかった」 là vui khi chuyện đã qua. Ông còn đang trên đường đi.', '「楽しかった」 looks back on fun. He is still on his way.'] },
          { ja: '[会|あ]えなくて[残念|ざんねん]ですね。', meaning: ['Tiếc là ông không gặp được nhỉ.', 'What a pity that you cannot meet.'], fit: 0, why: ['「会えなくて残念」 là tiếc vì không gặp được. Ông sắp gặp cháu mà.', '「会えなくて残念」 is regret that you cannot meet. He is about to.'] },
        ],
      },
    ],
    end: { ja: 'うん。あ、[電車|でんしゃ]が[来|き]たよ。ありがとう。', meaning: ['Ừ. A, tàu tới rồi. Cảm ơn cháu.', 'Yes. Ah, here is the train. Thank you.'] },
    keep: [['お[持|も]ちしましょうか', ['Để tôi xách giúp nhé?', 'Shall I carry it for you?']], ['〜のが[楽|たの]しみです', ['Tôi mong được …', 'I look forward to …']]],
    cards: { words: [['荷物', 'にもつ', 'hành lý', 'luggage'], ['重い', 'おもい', 'nặng', 'heavy'], ['会う', 'あう', 'gặp', 'to meet'], ['楽しみ', 'たのしみ', 'điều mong chờ', 'something to look forward to']], points: [['お〜する', 4], ['〜ましょうか', 5], ['〜の／〜こと（danh từ hóa）', 4]] },
  },
]
