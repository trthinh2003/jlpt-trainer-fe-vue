import { about, fill, hear, order, quick, reading, similar, writing, type Content } from '../kit'

export default {
  mockWords: {
    guide: ['Phần từ vựng của đề N5 thật dài 20 phút. Bốn dạng: đọc kanji, chọn cách viết, điền từ theo ngữ cảnh, chọn câu gần nghĩa.',
      'The vocabulary part of the real N5 lasts 20 minutes. Four types: reading kanji, choosing the spelling, filling in from context, and similar sentences.'],
    drills: [
      reading('友達は【来週】国へ帰ります。', 'らいしゅう|せんしゅう|こんしゅう', 'Tuần sau bạn tôi về nước.', 'My friend is going home next week.'),
      reading('この【魚】は安いです。', 'さかな|とり|にく', 'Cá này rẻ.', 'This fish is cheap.'),
      reading('学校の【外】で待ってください。', 'そと|なか|まえ', 'Hãy đợi bên ngoài trường.', 'Please wait outside the school.'),
      writing('その言葉をもう一度【いって】ください。', '言って|行って|話って', 'Hãy nói lại từ đó một lần nữa.', 'Please say that word once more.'),
      writing('【でんしゃ】で会社へ行きます。', '電車|雷車|電話', 'Tôi đi làm bằng tàu điện.', 'I go to work by train.'),
      fill('寒いですから、窓を＿ください。', 'さむいですから、まどを＿ください。', '閉めて|開けて|消して', 'Trời lạnh nên hãy đóng cửa sổ.', 'It is cold, so please close the window.'),
      fill('昨日はとても＿から、早く寝ました。', 'きのうはとても＿から、はやくねました。', '疲れました|習いました|晴れました', 'Hôm qua rất mệt nên tôi ngủ sớm.', 'I was very tired yesterday, so I went to bed early.'),
      fill('部屋が＿ですから、電気をつけましょう。', 'へやが＿ですから、でんきをつけましょう。', '暗い|明るい|甘い', 'Phòng tối nên bật đèn lên nhé.', 'The room is dark, so let’s turn on the light.'),
      similar('兄は銀行に勤めています。', '兄は銀行で働いています。|兄は銀行へ行っています。|兄は銀行を探しています。', 'Anh tôi làm ở ngân hàng.', 'My older brother works at a bank.'),
      similar('この本は易しくないです。', 'この本は難しいです。|この本は安くないです。|この本は新しいです。', 'Quyển sách này không dễ.', 'This book is not easy.'),
    ],
  },
  mockGrammar: {
    guide: ['Phần ngữ pháp và đọc hiểu của đề N5 thật dài 40 phút. Ở câu sắp xếp, hãy tìm trợ từ trước rồi ghép danh từ vào.',
      'The grammar and reading part of the real N5 lasts 40 minutes. In ordering questions, find the particles first and then attach the nouns.'],
    passage: [
      ['日本へ来て、一年になりました。', 'にほんへきて、いちねんになりました。', 'Tôi đến Nhật được một năm rồi.', 'It has been a year since I came to Japan.'],
      ['初めは日本語が全然分かりませんでしたから、大変でした。', 'はじめはにほんごがぜんぜんわかりませんでしたから、たいへんでした。', 'Lúc đầu tôi hoàn toàn không hiểu tiếng Nhật nên rất vất vả.', 'At first I did not understand Japanese at all, so it was hard.'],
      ['でも、隣の部屋の田中さんが親切に教えてくれました。', 'でも、となりのへやのたなかさんがしんせつにおしえてくれました。', 'Nhưng Tanaka ở phòng bên đã tận tình dạy tôi.', 'But Tanaka from the next room kindly taught me.'],
      ['今は友達と日本語で話すことができます。', 'いまはともだちとにほんごではなすことができます。', 'Bây giờ tôi nói chuyện được với bạn bằng tiếng Nhật.', 'Now I can talk with my friends in Japanese.'],
      ['来月、田中さんの誕生日があります。', 'らいげつ、たなかさんのたんじょうびがあります。', 'Tháng sau là sinh nhật của Tanaka.', 'Tanaka’s birthday is next month.'],
      ['私は国の料理を作ってあげたいです。', 'わたしはくにのりょうりをつくってあげたいです。', 'Tôi muốn nấu món ăn nước mình cho Tanaka.', 'I want to cook a dish from my country for them.'],
    ],
    drills: [
      fill('朝御飯は何＿食べませんでした。', 'あさごはんはなに＿たべませんでした。', 'も|か|が', 'Bữa sáng tôi không ăn gì.', 'I ate nothing for breakfast.'),
      fill('ここから駅まで＿十分です。', 'ここからえきまで＿じゅっぷんです。', '歩いて|歩いた|歩く', 'Từ đây đi bộ đến ga mất 10 phút.', 'It is ten minutes on foot from here to the station.'),
      fill('漢字は難しい＿、おもしろいです。', 'かんじはむずかしい＿、おもしろいです。', 'ですが|だが|でした', 'Chữ Hán khó nhưng thú vị.', 'Kanji are difficult but interesting.'),
      fill('まだ宿題を＿。', 'まだしゅくだいを＿。', 'していません|しました|します', 'Tôi vẫn chưa làm bài tập.', 'I have not done my homework yet.'),
      fill('この部屋に＿ください。先生が話しています。', 'このへやに＿ください。せんせいがはなしています。', '入らないで|入りて|入らなくて', 'Đừng vào phòng này. Thầy đang nói chuyện.', 'Please do not enter this room. The teacher is talking.'),
      order('私は|日本|の|歌|を|歌うことが|できます', 'Tôi hát được bài hát Nhật.', 'I can sing Japanese songs.'),
      order('昨日|買った|本|は|とても|おもしろかったです', 'Quyển sách tôi mua hôm qua rất hay.', 'The book I bought yesterday was very interesting.'),
      about(['Vì sao lúc đầu người viết vất vả?', 'Why was it hard at first?'], ['Không hiểu tiếng Nhật', 'They did not understand Japanese'], ['Phòng quá nhỏ', 'The room was too small'], ['Không có tiền', 'They had no money']),
      about(['Ai dạy tiếng Nhật cho người viết?', 'Who taught the writer Japanese?'], ['Người ở phòng bên', 'The person next door'], ['Giáo viên ở trường', 'A teacher at school'], ['Bạn cùng nước', 'A friend from the same country']),
      about(['Người viết muốn làm gì vào sinh nhật Tanaka?', 'What does the writer want to do for Tanaka’s birthday?'], ['Nấu món ăn nước mình', 'Cook a dish from their country'], ['Dạy tiếng nước mình', 'Teach their language'], ['Tặng quyển sách', 'Give a book']),
    ],
  },
  mockListening: {
    guide: ['Phần nghe của đề N5 thật dài 30 phút và chỉ phát một lần. Hãy đọc lựa chọn trước, rồi mới bấm nghe.',
      'The listening part of the real N5 lasts 30 minutes and plays once. Read the choices first, then press play.'],
    drills: [
      hear('会議は三時半に始まります。', ['Cuộc họp bắt đầu lúc 3 giờ 30.', 'The meeting starts at 3:30.'], ['Cuộc họp bắt đầu lúc 3 giờ.', 'The meeting starts at 3:00.'], ['Cuộc họp kết thúc lúc 3 giờ 30.', 'The meeting ends at 3:30.']),
      hear('次の角を左に曲がってください。', ['Rẽ trái ở góc tới.', 'Turn left at the next corner.'], ['Rẽ phải ở góc tới.', 'Turn right at the next corner.'], ['Đi thẳng qua góc tới.', 'Go straight past the next corner.']),
      hear('バスで行きたかったですが、電車で行きました。', ['Đã đi bằng tàu điện.', 'They went by train.'], ['Đã đi bằng xe buýt.', 'They went by bus.'], ['Không đi nữa.', 'They did not go.']),
      hear('明日は休みですから、来なくてもいいですよ。', ['Mai nghỉ, không cần đến.', 'Tomorrow is off, so no need to come.'], ['Mai phải đến.', 'You must come tomorrow.'], ['Mai đến sớm nhé.', 'Come early tomorrow.']),
      hear('卵を二つと牛乳を一本買ってきてください。', ['Hai quả trứng và một chai sữa', 'Two eggs and one bottle of milk'], ['Một quả trứng và hai chai sữa', 'One egg and two bottles of milk'], ['Hai quả trứng và hai chai sữa', 'Two eggs and two bottles of milk']),
      quick('すみません、今何時ですか。', '七時十五分です。|七時に起きます。|十五分かかります。', '7 giờ 15 phút.', 'It is 7:15.'),
      quick('ただいま。', 'お帰りなさい。|行ってらっしゃい。|ごめんください。', 'Bạn về rồi à.', 'Welcome home.'),
      quick('コーヒー、もう一杯いかがですか。', 'いいえ、けっこうです。|いいえ、一杯です。|はい、いかがです。', 'Thôi, tôi đủ rồi.', 'No, thank you.'),
      quick('この本、借りてもいい？', 'うん、いいよ。|うん、借りた。|ううん、本だよ。', 'Ừ, được.', 'Sure.'),
    ],
  },
} satisfies Record<string, Content>
