import { about, fill, hear, meaning, order, quick, reading, similar, usage, writing, type Content } from '../kit'

export default {
  eventDesk: {
    guide: [
      'Bạn trực ở quầy của ngày hội đổi sách. Buổi này giúp bạn từ chối khéo khi không thể nhận lời, và điều chỉnh cách hỗ trợ theo nhu cầu của từng khách.',
      'You are on duty at the book swap desk. Learn to turn down a request politely and to adjust your help to what each visitor needs.',
    ],
    words: [
      ['窓口', 'まどぐち', 'quầy tiếp khách', 'service desk, counter'],
      ['要望', 'ようぼう', 'nguyện vọng, yêu cầu', 'request, wish'],
      ['対応', 'たいおう', 'sự xử lý, cách đáp ứng', 'handling, response'],
      ['引き受ける', 'ひきうける', 'nhận làm, nhận lời', 'to take on, to accept', '引き受けます'],
      ['事情', 'じじょう', 'hoàn cảnh, lý do riêng', 'circumstances'],
      ['担当者', 'たんとうしゃ', 'người phụ trách', 'person in charge'],
    ],
    kanji: [
      ['換', 'HOÁN', 'カン・かえる', 'trao đổi', 'exchange', '交換券', 'こうかんけん'],
      ['応', 'ỨNG', 'オウ・こたえる', 'đáp lại', 'to respond', '対応', 'たいおう'],
      ['担', 'ĐẢM', 'タン・かつぐ・になう', 'gánh vác', 'to bear, to carry', '担当者', 'たんとうしゃ'],
    ],
    points: [
      {
        pattern: '〜かねます',
        card: '〜かねる',
        note: [
          'Ghép vào động từ đã bỏ ます để nói rằng mình không thể làm, thường vì quy định hoặc vị trí của mình không cho phép. Cách nói này mềm hơn できません nên hay gặp ở quầy dịch vụ. Không dùng khi chỉ thiếu khả năng, chẳng hạn không biết bơi. Đừng nhầm với かねません, vốn nói về một kết quả xấu có thể xảy ra.',
          'Attach it to a verb without ます to say you are not able to do something, usually because of the rules or your position. It sounds softer than できません, so it is common at service desks. It does not describe a missing skill, such as not knowing how to swim. Do not confuse it with かねません, which warns that something bad could happen.',
        ],
        table: [
          ['Dạng ます|ます form', 'Khi từ chối|When declining'],
          ['引き受けます', '引き受けかねます'],
          ['お答えします', 'お答えしかねます'],
          ['対応いたします', '対応いたしかねます'],
        ],
        examples: [
          ['申し訳ございませんが、お電話ではお答えしかねます。', 'もうしわけございませんが、おでんわではおこたえしかねます。', 'Rất xin lỗi, chúng tôi không thể trả lời qua điện thoại.', 'We are very sorry, but we are unable to answer that by phone.'],
          ['書き込みの多い本は、お引き受けしかねます。', 'かきこみのおおいほんは、おひきうけしかねます。', 'Chúng tôi không thể nhận những cuốn sách bị viết vào nhiều.', 'We are unable to accept books with a lot of writing in them.'],
          ['私一人では決めかねますので、担当者に聞いてまいります。', 'わたしひとりではきめかねますので、たんとうしゃにきいてまいります。', 'Một mình tôi không thể quyết định được, nên tôi sẽ đi hỏi người phụ trách.', 'I cannot decide this on my own, so I will go and ask the person in charge.'],
        ],
      },
      {
        pattern: '〜に応じて',
        card: '〜に応じて',
        note: [
          'Đi sau danh từ chỉ điều có thể thay đổi, như số lượng, mức độ hay sở thích, để nói rằng cách làm cũng thay đổi cho phù hợp. Với 要望 hay 希望, nó còn mang nghĩa đáp lại mong muốn ấy. Khi đứng trước danh từ, dùng に応じた.',
          'It follows a noun for something that varies, such as a number, a level or an interest, and says that the action changes to match. With 要望 or 希望 it can also mean acting in response to that wish. Before a noun, use に応じた.',
        ],
        examples: [
          ['持ってきた本の数に応じて、交換券をお渡しします。', 'もってきたほんのかずにおうじて、こうかんけんをおわたしします。', 'Chúng tôi phát phiếu đổi theo số sách bạn mang đến.', 'We hand out swap tickets according to the number of books you bring.'],
          ['来場者の要望に応じて、絵本の棚を増やしました。', 'らいじょうしゃのようぼうにおうじて、えほんのたなをふやしました。', 'Theo nguyện vọng của khách đến dự, chúng tôi đã thêm kệ sách tranh.', 'In response to requests from visitors, we added more picture book shelves.'],
          ['お子さんの興味に応じた本をご紹介します。', 'おこさんのきょうみにおうじたほんをごしょうかいします。', 'Chúng tôi giới thiệu những cuốn sách hợp với sở thích của con bạn.', 'We recommend books that match the interests of your child.'],
        ],
      },
    ],
    drills: [
      fill('恐れ入りますが、一度交換した本の返品はお受けし＿。', 'おそれいりますが、いちどこうかんしたほんのへんぴんはおうけし＿。', 'かねます|かねません|がちです|たがります', 'Rất tiếc, chúng tôi không thể nhận lại sách đã đổi.', 'We are sorry, but we are unable to take back a book once it has been swapped.'),
      hear(
        'こちらの窓口では、本の値段に関するご質問にはお答えしかねます。',
        ['Quầy này không thể trả lời câu hỏi về giá sách', 'This desk is unable to answer questions about book prices'],
        ['Quầy này chỉ trả lời câu hỏi về giá sách', 'This desk only answers questions about book prices'],
        ['Quầy này sẽ gọi lại để báo giá sách', 'This desk will call back with book prices'],
      ),
      fill('交換券の枚数＿、選べる本の数が変わります。', 'こうかんけんのまいすう＿、えらべるほんのかずがかわります。', 'に応じて|を問わず|に限り|に反して', 'Số sách được chọn thay đổi theo số phiếu đổi.', 'The number of books you can choose changes with the number of swap tickets.'),
      quick('この本、表紙が汚れているんですが、交換に出せますか。', '恐れ入りますが、汚れのある本はお引き受けしかねます。|はい、汚さないように気をつけて読みました。|いいえ、交換券はまだもらっていません。', 'Khách hỏi về một cuốn sách có bìa bị bẩn.', 'A visitor asks about a book with a stained cover.'),
      order('お持ちになった|本の数に|応じた枚数の|交換券を|お渡しします', 'Chúng tôi sẽ đưa số phiếu đổi tương ứng với số sách bạn mang đến.', 'We will give you as many swap tickets as the number of books you brought calls for.'),
      usage('要望', '利用者の要望を受けて、図書館は閉館時間を一時間遅らせた。|道に迷ったので、交番で駅までの要望を教えてもらった。|彼は要望が速いので、リレーの選手に選ばれた。|昨夜から要望が続き、熱もなかなか下がらない。', 'Chọn câu dùng từ này với nghĩa điều người ta mong được đáp ứng.', 'Choose the sentence where the word means something people hope will be granted.'),
      reading('ご質問は、二階の【窓口】でお受けします。', 'まどぐち|まどくち|まとぐち|そうこう', 'Chúng tôi nhận câu hỏi tại quầy ở tầng hai.', 'We take questions at the desk on the second floor.'),
    ],
  },
  eventNotice: {
    guide: [
      'Ngày hội đổi sách vừa có thông báo đổi lịch. Hãy đọc kỹ từng mốc thời gian để biết việc nào phải xong trước hạn và việc nào chỉ bắt đầu từ một ngày nhất định.',
      'The book swap has just announced a new schedule. Read each date closely to see what must be done by a deadline and what only starts from a certain day.',
    ],
    words: [
      ['日程', 'にってい', 'lịch trình', 'schedule'],
      ['変更', 'へんこう', 'sự thay đổi', 'change'],
      ['開催', 'かいさい', 'sự tổ chức', 'holding an event'],
      ['締め切り', 'しめきり', 'hạn chót', 'deadline'],
      ['当日', 'とうじつ', 'đúng ngày diễn ra', 'the day of the event'],
      ['問い合わせる', 'といあわせる', 'liên hệ để hỏi', 'to inquire', '問い合わせます'],
    ],
    kanji: [
      ['翌', 'DỰC', 'ヨク', 'kế tiếp', 'following', '翌週', 'よくしゅう'],
      ['催', 'THÔI', 'サイ・もよおす', 'tổ chức', 'to hold an event', '開催', 'かいさい'],
      ['締', 'ĐẾ', 'テイ・しめる・しまる', 'siết lại, chốt lại', 'to tighten, to close', '締め切り', 'しめきり'],
    ],
    points: [
      {
        pattern: '〜までに', card: '〜までに', cardLevel: 4,
        note: [
          'Đặt sau mốc thời gian để nêu hạn chót. Việc cần làm phải xong đúng vào mốc đó hoặc sớm hơn. Nếu chỉ có まで mà không có に, câu nói về một việc kéo dài liên tục đến mốc ấy.',
          'Place it after a point in time to give a deadline. The action has to be finished at that point or earlier. With まで alone, without に, the sentence describes something that continues up to that point.',
        ],
        examples: [
          ['参加を希望する方は、金曜日までにお申し込みください。', 'さんかをきぼうするかたは、きんようびまでにおもうしこみください。', 'Ai muốn tham gia xin đăng ký chậm nhất là thứ Sáu.', 'If you would like to take part, please sign up by Friday.'],
          ['受付は三時まで開いていますが、本は二時までにお持ちください。', 'うけつけはさんじまであいていますが、ほんはにじまでにおもちください。', 'Quầy tiếp nhận mở đến ba giờ, nhưng xin mang sách đến trước hoặc đúng hai giờ.', 'The reception desk is open until three, but please bring your books by two.'],
        ],
      },
      {
        pattern: '〜以降', card: '〜以降',
        note: [
          'Đặt ngay sau giờ, ngày hoặc tháng để nói từ mốc đó trở đi. Mốc được nêu cũng nằm trong khoảng này, nên 二十日以降 gồm cả ngày hai mươi. Đây là cách nói gọn, hay gặp trong thông báo.',
          'Place it right after a time, date or month to mean from that point onward. The point itself is included, so 二十日以降 covers the twentieth as well. It is a compact expression often seen in notices.',
        ],
        table: [
          ['Cách nói|Expression', 'Ý nghĩa|Meaning'],
          ['二十日まで', 'kéo dài đến hết ngày 20|continuing through the 20th'],
          ['二十日までに', 'xong vào ngày 20 hoặc sớm hơn|done on or before the 20th'],
          ['二十日以降', 'từ ngày 20 trở đi|from the 20th onward'],
        ],
        examples: [
          ['五時以降は、裏の入口をご利用ください。', 'ごじいこうは、うらのいりぐちをごりようください。', 'Từ năm giờ trở đi, xin dùng lối vào phía sau.', 'From five onward, please use the back entrance.'],
          ['十一月以降の日程は、まだ決まっていません。', 'じゅういちがついこうのにっていは、まだきまっていません。', 'Lịch từ tháng mười một trở đi vẫn chưa được quyết định.', 'The schedule from November onward has not been decided yet.'],
        ],
      },
    ],
    passage: [
      ['本の交換会の日程変更についてお知らせします。', 'ほんのこうかんかいのにっていへんこうについておしらせします。', 'Chúng tôi xin thông báo về việc đổi lịch ngày hội đổi sách.', 'This is a notice about a change to the book swap schedule.'],
      ['十月十二日に開催する予定でしたが、会場の工事のため、十月二十六日に変更いたします。', 'じゅうがつじゅうににちにかいさいするよていでしたが、かいじょうのこうじのため、じゅうがつにじゅうろくにちにへんこういたします。', 'Ngày hội dự kiến tổ chức vào 12 tháng 10, nhưng do hội trường đang thi công nên được chuyển sang 26 tháng 10.', 'It was planned for October 12, but because of construction work at the venue it has been moved to October 26.'],
      ['交換に出す本は、十月二十日までに一階の窓口へお持ちください。', 'こうかんにだすほんは、じゅうがつはつかまでにいっかいのまどぐちへおもちください。', 'Sách muốn đem đổi xin mang đến quầy tầng một chậm nhất là ngày 20 tháng 10.', 'Please bring the books you want to swap to the first floor desk by October 20.'],
      ['二十一日以降は、本をお預かりできませんので、ご注意ください。', 'にじゅういちにちいこうは、ほんをおあずかりできませんので、ごちゅういください。', 'Xin lưu ý rằng từ ngày 21 trở đi chúng tôi không thể nhận sách nữa.', 'Please note that we cannot take in books from the 21st onward.'],
      ['すでにお渡しした交換券は、交換会当日、そのままお使いいただけます。', 'すでにおわたししたこうかんけんは、こうかんかいとうじつ、そのままおつかいいただけます。', 'Phiếu đổi đã phát vẫn dùng được như bình thường vào đúng ngày tổ chức.', 'Swap tickets already handed out can be used as they are on the day of the event.'],
      ['参加できなくなった方は、前日までにお電話でご連絡ください。', 'さんかできなくなったかたは、ぜんじつまでにおでんわでごれんらくください。', 'Ai không thể tham gia nữa xin gọi điện báo chậm nhất là một ngày trước đó.', 'If you can no longer attend, please call us by the day before.'],
    ],
    drills: [
      fill('会場の準備があるので、開会の一時間前＿集まってください。', 'かいじょうのじゅんびがあるので、かいかいのいちじかんまえ＿あつまってください。', 'までに|まで|以来|次第', 'Vì còn phải chuẩn bị hội trường, xin có mặt chậm nhất là một giờ trước khi khai mạc.', 'We have to set up the venue, so please gather at least one hour before the opening.'),
      hear(
        '雨の場合は、開催日を翌週の土曜日に変更します。',
        ['Nếu trời mưa, ngày tổ chức sẽ chuyển sang thứ Bảy tuần sau đó', 'If it rains, the event will move to Saturday of the following week'],
        ['Nếu trời mưa, sự kiện sẽ bị hủy hẳn', 'If it rains, the event will be called off altogether'],
        ['Dù trời mưa, sự kiện vẫn diễn ra đúng ngày', 'Even if it rains, the event will go ahead on the planned day'],
      ),
      fill('この窓口は五時まで開いています。五時＿は、二階の受付をご利用ください。', 'このまどぐちはごじまであいています。ごじ＿は、にかいのうけつけをごりようください。', '以降|以前|以内|以来', 'Quầy này mở đến năm giờ. Từ năm giờ trở đi, xin đến quầy tiếp nhận ở tầng hai.', 'This desk is open until five. From five onward, please use the reception desk on the second floor.'),
      quick('参加の申し込みは、いつまで受け付けていますか。', '今週の金曜日が締め切りです。|昨日、申し込んだばかりです。|お電話でも申し込めます。', 'Có người hỏi về thời hạn đăng ký.', 'Someone asks how long sign-up stays open.'),
      writing('次の交換会の【かいさい】日が決まりました。', '開催|会催|開際|開最', 'Ngày tổ chức buổi đổi sách tiếp theo đã được quyết định.', 'The date of the next book swap has been decided.'),
      about(
        ['Vì sao ngày hội không diễn ra vào ngày dự kiến ban đầu?', 'Why is the event not being held on the original date?'],
        ['Vì hội trường đang có công trình thi công', 'Because construction work is being done at the venue'],
        ['Vì số sách mang đến còn quá ít', 'Because too few books have been brought in'],
        ['Vì nhiều người báo không tham gia được', 'Because many people said they could not attend'],
      ),
      about(
        ['Một người đã có phiếu đổi và muốn nộp thêm sách. Người đó nên làm gì?', 'Someone already has a swap ticket and wants to hand in more books. What should they do?'],
        ['Mang sách đến quầy chậm nhất là ngày 20 và giữ phiếu để dùng ngày 26', 'Take the books to the desk by the 20th and keep the ticket for the 26th'],
        ['Giữ phiếu và mang sách đến cùng lúc vào ngày 26', 'Keep the ticket and bring the books along on the 26th'],
        ['Đổi lấy phiếu mới rồi mang sách đến từ ngày 21', 'Get a new ticket and bring the books from the 21st onward'],
      ),
    ],
  },
  eventReview: {
    guide: [
      'Thư viện thị trấn bên cạnh cũng vừa tổ chức ngày hội đổi sách. Hãy đọc ghi chép của một tình nguyện viên trực quầy, rồi dùng lại những gì bạn đã học trong cả chặng.',
      'The library in the next town has just held a book swap too. Read the notes of a volunteer who worked at the desk, then put everything from this part of the path to use again.',
    ],
    passage: [
      ['先週の日曜日、隣町の図書館で本の交換会が開かれ、私は窓口を手伝いました。', 'せんしゅうのにちようび、となりまちのとしょかんでほんのこうかんかいがひらかれ、わたしはまどぐちをてつだいました。', 'Chủ nhật tuần trước, thư viện thị trấn bên cạnh mở ngày hội đổi sách và tôi đến phụ việc ở quầy.', 'Last Sunday the library in the next town held a book swap, and I helped at the desk.'],
      ['年齢を問わず参加できる催しなので、朝から親子連れやお年寄りが並んでいました。', 'ねんれいをとわずさんかできるもよおしなので、あさからおやこづれやおとしよりがならんでいました。', 'Vì ai cũng tham gia được, không kể tuổi tác, nên từ sáng đã có các gia đình và người lớn tuổi xếp hàng.', 'People of any age could take part, so families and older visitors were lining up from the morning.'],
      ['昼過ぎ、ある男性が古い辞書を出し、交換してほしいと言いました。', 'ひるすぎ、あるだんせいがふるいじしょをだし、こうかんしてほしいといいました。', 'Quá trưa, một người đàn ông đưa ra cuốn từ điển cũ và nói muốn đổi.', 'Just after noon, a man took out an old dictionary and said he wanted to swap it.'],
      ['ページが何枚も外れかけていたので、私は「この状態ではお引き受けしかねます」と答えました。', 'ページがなんまいもはずれかけていたので、わたしは「このじょうたいではおひきうけしかねます」とこたえました。', 'Nhiều trang đã sắp rời ra, nên tôi trả lời rằng với tình trạng này chúng tôi không thể nhận.', 'Many of the pages were coming loose, so I answered that we were unable to accept it in that condition.'],
      ['ところが、担当の森さんは辞書を丁寧に見た上で、男性に話を聞きました。', 'ところが、たんとうのもりさんはじしょをていねいにみたうえで、だんせいにはなしをききました。', 'Thế nhưng Mori, người phụ trách, xem kỹ cuốn từ điển rồi mới hỏi chuyện người đàn ông.', 'Mori, who was in charge, however, looked the dictionary over carefully and then asked the man about it.'],
      ['亡くなった奥さんが使っていた物で、捨てるのはつらいが、誰かの役に立てばと思って持ってきたそうです。', 'なくなったおくさんがつかっていたもので、すてるのはつらいが、だれかのやくにたてばとおもってもってきたそうです。', 'Đó là món đồ người vợ đã mất của ông từng dùng. Ông không nỡ vứt đi, nên mang đến với hy vọng nó có ích cho ai đó.', 'It had belonged to his late wife. He could not bear to throw it away, so he had brought it hoping it might be useful to someone.'],
      ['森さんは交換の棚には並べず、昔の辞書を紹介する展示に使わせてほしいと頼みました。', 'もりさんはこうかんのたなにはならべず、むかしのじしょをしょうかいするてんじにつかわせてほしいとたのみました。', 'Mori không xếp nó lên kệ trao đổi mà xin được dùng cho góc trưng bày giới thiệu từ điển xưa.', 'Mori did not put it on the swap shelf, but asked if it could be used in a display about old dictionaries.'],
      ['男性は何度もうなずき、交換券は受け取らずに帰っていきました。', 'だんせいはなんどもうなずき、こうかんけんはうけとらずにかえっていきました。', 'Người đàn ông gật đầu mấy lần rồi ra về mà không nhận phiếu đổi.', 'The man nodded again and again, and went home without taking a swap ticket.'],
      ['規則を守るからといって、必ず断ることになるとは限らないのだと、私は初めて気づきました。', 'きそくをまもるからといって、かならずことわることになるとはかぎらないのだと、わたしははじめてきづきました。', 'Lần đầu tiên tôi nhận ra rằng giữ đúng quy định không nhất thiết có nghĩa là phải từ chối.', 'I realized for the first time that keeping to the rules does not always have to mean saying no.'],
    ],
    drills: [
      about(
        ['Vì sao lúc đầu người kể không nhận cuốn từ điển?', 'Why did the writer turn the dictionary down at first?'],
        ['Vì nhiều trang sắp rời ra', 'Because many pages were coming loose'],
        ['Vì đã hết giờ nhận sách', 'Because the time for handing in books had passed'],
        ['Vì ngày hội không nhận từ điển', 'Because the event did not accept dictionaries'],
      ),
      about(
        ['Có thể suy ra người đàn ông mong điều gì nhất?', 'What can we infer the man wanted most?'],
        ['Món đồ của vợ được dùng vào việc có ích', 'For something his wife had owned to be put to good use'],
        ['Có được một cuốn từ điển mới hơn', 'To get a newer dictionary'],
        ['Nhờ thư viện sửa lại cuốn từ điển để mang về', 'To have the library repair the dictionary so he could take it home'],
      ),
      about(
        ['Người kể học được điều gì từ cách làm của Mori?', 'What did the writer learn from the way Mori handled it?'],
        ['Vẫn có thể giữ quy định mà tìm cách khác để đáp lại mong muốn của khách', 'You can keep to the rules and still find another way to meet a wish'],
        ['Nên bỏ qua quy định khi khách có hoàn cảnh riêng', 'Rules should be set aside when a visitor has a personal reason'],
        ['Nên từ chối ngay để khách khỏi phải chờ', 'It is best to refuse at once so visitors do not have to wait'],
      ),
      fill('人気のある本でも、誰にとっても面白い＿。', 'にんきのあるほんでも、だれにとってもおもしろい＿。', 'とは限りません|に決まっています|おそれがあります|次第です', 'Dù là sách được yêu thích, chưa chắc ai đọc cũng thấy hay.', 'Even a popular book will not necessarily be interesting to everyone.'),
      hear(
        '交換券をお持ちの方に限り、十時から入場できます。',
        ['Chỉ người có phiếu đổi mới được vào từ mười giờ', 'Only people with a swap ticket can enter from ten'],
        ['Ai cũng được vào từ mười giờ, dù có phiếu đổi hay không', 'Anyone can enter from ten, with or without a swap ticket'],
        ['Người có phiếu đổi phải vào trước mười giờ', 'People with a swap ticket must enter before ten'],
      ),
      fill('会場の準備が終わり＿、受付を始めます。', 'かいじょうのじゅんびがおわり＿、うけつけをはじめます。', '次第|上で|以降|までに', 'Ngay khi chuẩn bị xong hội trường, chúng tôi sẽ bắt đầu tiếp nhận.', 'We will open reception as soon as the venue is ready.'),
      order('注意書きを|よく読んだ|上で|お名前を|お書きください', 'Xin đọc kỹ phần lưu ý rồi hãy ghi tên.', 'Please read the notes carefully before writing your name.'),
      meaning(
        '本が嫌いなわけではありませんが、読む時間がなかなか取れません。',
        'ほんがきらいなわけではありませんが、よむじかんがなかなかとれません。',
        ['Không phải tôi ghét sách, chỉ là mãi không thu xếp được thời gian đọc', 'It is not that I dislike books, I just can hardly find time to read'],
        ['Tôi ghét sách nên không muốn dành thời gian để đọc', 'I dislike books, so I do not want to spend time reading'],
        ['Tôi không ghét sách nên ngày nào cũng dành thời gian đọc', 'I do not dislike books, so I make time to read every day'],
      ),
      fill('説明が足りないと、お客様の誤解を招き＿。', 'せつめいがたりないと、おきゃくさまのごかいをまねき＿。', 'かねません|かねます|きれません|たがりません', 'Nếu giải thích không đủ, rất có thể khách sẽ hiểu lầm.', 'If the explanation falls short, it could well lead visitors to misunderstand.'),
      quick('この本、明日持ってきても交換できますか。', '恐れ入りますが、受付は今日までですので、明日以降はお引き受けしかねます。|はい、昨日お持ちになった本は、もう棚に並べました。|いいえ、その本は明日も読むつもりです。', 'Khách muốn mang sách đến vào ngày mai.', 'A visitor would like to bring a book tomorrow.'),
      similar('【本の数に応じて】、お渡しする券の枚数が変わります。', '本が何冊あるかによって|本が何冊あっても同じように|本を数え終わるとすぐに|本を一冊も数えないで', 'Số phiếu được phát thay đổi theo số sách.', 'The number of tickets handed out changes with the number of books.'),
      hear(
        '大雨のおそれがあるため、三時以降の受付は行いません。',
        ['Có thể mưa lớn nên từ ba giờ trở đi sẽ không tiếp nhận nữa', 'Heavy rain is possible, so there will be no reception from three onward'],
        ['Có thể mưa lớn nên đến ba giờ mới bắt đầu tiếp nhận', 'Heavy rain is possible, so reception will not start until three'],
        ['Mưa lớn đã tạnh nên từ ba giờ sẽ tiếp nhận lại', 'The heavy rain has stopped, so reception will start again from three'],
      ),
    ],
  },
} satisfies Record<string, Content>
