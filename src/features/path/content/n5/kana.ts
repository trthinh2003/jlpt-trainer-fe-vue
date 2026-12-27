import { fill, reply, rows, type Content } from '../kit'

export default {
  vowels: {
    guide: ['Mỗi âm có hai cách viết. Chữ lớn là hiragana, chữ nhỏ là katakana. Bấm loa để nghe rồi đọc theo.',
      'Each sound is written in two ways. The large letter is hiragana, the small one is katakana. Tap the speaker and repeat.'],
    kana: rows('あ ア a, い イ i, う ウ u, え エ e, お オ o'),
    words: [
      ['家', 'いえ', 'nhà', 'house'],
      ['上', 'うえ', 'bên trên', 'above'],
      ['青い', 'あおい', 'xanh dương', 'blue'],
      ['会う', 'あう', 'gặp', 'to meet'],
    ],
    drills: [],
  },
  k: {
    guide: ['Ghép k với năm nguyên âm. Thêm hai chấm nhỏ ゛ ở góc phải thì k thành g: か là ka, が là ga.',
      'Put k in front of the five vowels. Two small strokes ゛ turn k into g: か is ka, が is ga.'],
    kana: rows('か カ ka, き キ ki, く ク ku, け ケ ke, こ コ ko, が ガ ga, ぎ ギ gi, ぐ グ gu, げ ゲ ge, ご ゴ go'),
    words: [
      ['駅', 'えき', 'nhà ga', 'station'],
      ['秋', 'あき', 'mùa thu', 'autumn'],
      ['池', 'いけ', 'cái ao', 'pond'],
      ['声', 'こえ', 'giọng nói', 'voice'],
      ['外国', 'がいこく', 'nước ngoài', 'foreign country'],
    ],
    drills: [
      fill('え＿', '', 'き|ぎ|く', 'えき · nhà ga', 'えき · station'),
      fill('が＿こく', '', 'い|え|お', 'がいこく · nước ngoài', 'がいこく · foreign country'),
    ],
  },
  s: {
    guide: ['Hai chữ đọc khác quy luật: し đọc là shi, không phải si. じ đọc là ji. Thêm ゛ thì s thành z.',
      'Two letters break the pattern: し is shi, not si, and じ is ji. With ゛, s becomes z.'],
    kana: rows('さ サ sa, し シ shi, す ス su, せ セ se, そ ソ so, ざ ザ za, じ ジ ji, ず ズ zu, ぜ ゼ ze, ぞ ゾ zo'),
    words: [
      ['傘', 'かさ', 'cái ô, cái dù', 'umbrella'],
      ['朝', 'あさ', 'buổi sáng', 'morning'],
      ['いす', 'いす', 'cái ghế', 'chair'],
      ['塩', 'しお', 'muối', 'salt'],
      ['風', 'かぜ', 'gió', 'wind'],
      ['家族', 'かぞく', 'gia đình', 'family'],
    ],
    drills: [
      fill('か＿', '', 'さ|ざ|き', 'かさ · cái ô', 'かさ · umbrella'),
      fill('か＿く', '', 'ぞ|そ|ず', 'かぞく · gia đình', 'かぞく · family'),
    ],
  },
  t: {
    guide: ['ち đọc là chi, つ đọc là tsu. Trong hàng có ゛, ぢ và づ đọc giống じ và ず nhưng rất ít gặp.',
      'ち is chi and つ is tsu. In the row with ゛, ぢ and づ sound like じ and ず, and are rare.'],
    kana: rows('た タ ta, ち チ chi, つ ツ tsu, て テ te, と ト to, だ ダ da, ぢ ヂ ji, づ ヅ zu, で デ de, ど ド do'),
    words: [
      ['靴', 'くつ', 'giày', 'shoes'],
      ['手', 'て', 'bàn tay', 'hand'],
      ['口', 'くち', 'miệng', 'mouth'],
      ['机', 'つくえ', 'cái bàn', 'desk'],
      ['時計', 'とけい', 'đồng hồ', 'clock, watch'],
      ['大学', 'だいがく', 'trường đại học', 'university'],
    ],
    drills: [
      fill('＿くえ', '', 'つ|う|て', 'つくえ · cái bàn', 'つくえ · desk'),
      fill('だいが＿', '', 'く|け|ぐ', 'だいがく · trường đại học', 'だいがく · university'),
    ],
  },
  nh: {
    guide: ['ふ đọc nhẹ giữa fu và hu. Hàng H có hai dạng: thêm ゛ thành b, thêm vòng tròn nhỏ ゜ thành p.',
      'ふ sits between fu and hu. The H row has two variants: ゛ makes it b, a small circle ゜ makes it p.'],
    kana: rows('な ナ na, に ニ ni, ぬ ヌ nu, ね ネ ne, の ノ no, は ハ ha, ひ ヒ hi, ふ フ fu, へ ヘ he, ほ ホ ho, ' +
      'ば バ ba, び ビ bi, ぶ ブ bu, べ ベ be, ぼ ボ bo, ぱ パ pa, ぴ ピ pi, ぷ プ pu, ぺ ペ pe, ぽ ポ po'),
    words: [
      ['猫', 'ねこ', 'con mèo', 'cat'],
      ['犬', 'いぬ', 'con chó', 'dog'],
      ['魚', 'さかな', 'con cá', 'fish'],
      ['花', 'はな', 'hoa', 'flower'],
      ['箱', 'はこ', 'cái hộp', 'box'],
      ['人', 'ひと', 'người', 'person'],
    ],
    drills: [
      fill('さか＿', '', 'な|た|は', 'さかな · con cá', 'さかな · fish'),
      fill('＿こ', '', 'ね|ぬ|の', 'ねこ · con mèo', 'ねこ · cat'),
    ],
  },
  mr: {
    guide: ['Hàng Y chỉ có ba chữ. を đọc là o và chỉ dùng làm trợ từ. ん là âm n đứng một mình ở cuối âm tiết.',
      'The Y row has only three letters. を sounds like o and is only used as a particle. ん is an n that stands alone at the end of a syllable.'],
    kana: rows('ま マ ma, み ミ mi, む ム mu, め メ me, も モ mo, や ヤ ya, -, ゆ ユ yu, -, よ ヨ yo, ' +
      'ら ラ ra, り リ ri, る ル ru, れ レ re, ろ ロ ro, わ ワ wa, -, を ヲ o, -, ん ン n'),
    words: [
      ['山', 'やま', 'núi', 'mountain'],
      ['雨', 'あめ', 'mưa', 'rain'],
      ['車', 'くるま', 'xe ô tô', 'car'],
      ['鳥', 'とり', 'con chim', 'bird'],
      ['本', 'ほん', 'quyển sách', 'book'],
      ['かばん', 'かばん', 'cặp, túi xách', 'bag'],
      ['友達', 'ともだち', 'bạn bè', 'friend'],
    ],
    drills: [
      fill('く＿ま', '', 'る|ろ|ら', 'くるま · xe ô tô', 'くるま · car'),
      fill('とも＿ち', '', 'だ|た|な', 'ともだち · bạn bè', 'ともだち · friend'),
    ],
  },
  blends: {
    guide: ['Chữ や, ゆ, よ viết nhỏ thì ghép với chữ trước thành một âm. っ nhỏ là ngắt một nhịp. Nguyên âm kéo dài thêm một nhịp, viết bằng う hoặc い. Đọc sai độ dài là thành từ khác.',
      'Small ゃ, ゅ, ょ merge with the letter before them. Small っ is a one-beat pause. A long vowel lasts one more beat and is written with う or い. The wrong length makes a different word.'],
    kana: rows('きゃ キャ kya, きゅ キュ kyu, きょ キョ kyo, しゃ シャ sha, しゅ シュ shu, しょ ショ sho, ' +
      'ちゃ チャ cha, ちゅ チュ chu, ちょ チョ cho, にゃ ニャ nya, にゅ ニュ nyu, にょ ニョ nyo, ' +
      'ひゃ ヒャ hya, ひゅ ヒュ hyu, ひょ ヒョ hyo, みゃ ミャ mya, みゅ ミュ myu, みょ ミョ myo, ' +
      'りゃ リャ rya, りゅ リュ ryu, りょ リョ ryo, ぎゃ ギャ gya, ぎゅ ギュ gyu, ぎょ ギョ gyo, ' +
      'じゃ ジャ ja, じゅ ジュ ju, じょ ジョ jo, びゃ ビャ bya, びゅ ビュ byu, びょ ビョ byo, ぴゃ ピャ pya, ぴゅ ピュ pyu, ぴょ ピョ pyo'),
    words: [
      ['お茶', 'おちゃ', 'trà', 'tea'],
      ['辞書', 'じしょ', 'từ điển', 'dictionary'],
      ['学校', 'がっこう', 'trường học', 'school'],
      ['切手', 'きって', 'con tem', 'postage stamp'],
      ['先生', 'せんせい', 'giáo viên', 'teacher'],
      ['お母さん', 'おかあさん', 'mẹ', 'mother'],
      ['病院', 'びょういん', 'bệnh viện', 'hospital'],
    ],
    drills: [
      fill('き＿て', '', 'っ|つ|う', 'きって · con tem. きて nghĩa là “hãy đến”.', 'きって · stamp. きて means “come”.'),
      fill('おか＿さん', '', 'あ|い|っ', 'おかあさん · mẹ', 'おかあさん · mother'),
      fill('がっこ＿', '', 'う|お|っ', 'がっこう · trường học', 'がっこう · school'),
      fill('お＿', '', 'ちゃ|ちや|しゃ', 'おちゃ · trà', 'おちゃ · tea'),
    ],
  },
  kataOne: {
    guide: ['Katakana dùng cho từ mượn, tên nước ngoài và món ăn nước ngoài. Dấu ー kéo dài nguyên âm đứng trước. Hãy so sánh từng chữ với hiragana đã học.',
      'Katakana is for loanwords, foreign names and foreign food. The mark ー lengthens the vowel before it. Compare each letter with the hiragana you know.'],
    kana: rows('ア あ a, イ い i, ウ う u, エ え e, オ お o, カ か ka, キ き ki, ク く ku, ケ け ke, コ こ ko, ' +
      'サ さ sa, シ し shi, ス す su, セ せ se, ソ そ so, タ た ta, チ ち chi, ツ つ tsu, テ て te, ト と to'),
    words: [
      ['コート', 'コート', 'áo khoác', 'coat'],
      ['タクシー', 'タクシー', 'taxi', 'taxi'],
      ['ギター', 'ギター', 'đàn ghi ta', 'guitar'],
      ['スカート', 'スカート', 'váy', 'skirt'],
      ['セーター', 'セーター', 'áo len', 'sweater'],
      ['テスト', 'テスト', 'bài kiểm tra', 'test'],
    ],
    drills: [
      fill('タク＿ー', '', 'シ|ツ|ソ', 'タクシー. シ có hai nét chấm nằm ngang, ツ có hai nét đứng.', 'タクシー. The short strokes of シ lie flat, those of ツ stand up.'),
      fill('コ＿ト', '', 'ー|う|オ', 'コート · áo khoác. Katakana kéo dài âm bằng ー.', 'コート · coat. Katakana lengthens a vowel with ー.'),
    ],
  },
  kataTwo: {
    guide: ['Nửa còn lại của katakana. Hai cặp dễ nhầm nhất: ソ (so) với ン (n), シ (shi) với ツ (tsu). Nhìn hướng của nét ngắn.',
      'The other half of katakana. The most confusing pairs are ソ (so) and ン (n), シ (shi) and ツ (tsu). Look at the direction of the short strokes.'],
    kana: rows('ナ な na, ニ に ni, ヌ ぬ nu, ネ ね ne, ノ の no, ハ は ha, ヒ ひ hi, フ ふ fu, ヘ へ he, ホ ほ ho, ' +
      'マ ま ma, ミ み mi, ム む mu, メ め me, モ も mo, ヤ や ya, -, ユ ゆ yu, -, ヨ よ yo, ' +
      'ラ ら ra, リ り ri, ル る ru, レ れ re, ロ ろ ro, ワ わ wa, -, ヲ を o, -, ン ん n'),
    words: [
      ['テレビ', 'テレビ', 'ti vi', 'television'],
      ['カメラ', 'カメラ', 'máy ảnh', 'camera'],
      ['コーヒー', 'コーヒー', 'cà phê', 'coffee'],
      ['パン', 'パン', 'bánh mì', 'bread'],
      ['バス', 'バス', 'xe buýt', 'bus'],
      ['ホテル', 'ホテル', 'khách sạn', 'hotel'],
      ['ノート', 'ノート', 'quyển vở', 'notebook'],
      ['レストラン', 'レストラン', 'nhà hàng', 'restaurant'],
    ],
    drills: [
      fill('パ＿', '', 'ン|ソ|ツ', 'パン · bánh mì', 'パン · bread'),
      fill('カ＿ラ', '', 'メ|ナ|ヌ', 'カメラ · máy ảnh', 'カメラ · camera'),
      fill('＿テル', '', 'ホ|ネ|ヒ', 'ホテル · khách sạn', 'ホテル · hotel'),
    ],
  },
  greetings: {
    guide: ['Những câu dùng được ngay hôm nay. Nhớ cả câu, chưa cần tách từng từ.',
      'Phrases you can use today. Learn each one whole for now.'],
    words: [
      ['おはよう', 'おはよう', 'chào buổi sáng', 'good morning'],
      ['こんにちは', 'こんにちは', 'xin chào (ban ngày)', 'hello'],
      ['こんばんは', 'こんばんは', 'chào buổi tối', 'good evening'],
      ['さようなら', 'さようなら', 'tạm biệt', 'goodbye'],
      ['ありがとう', 'ありがとう', 'cảm ơn', 'thank you'],
      ['すみません', 'すみません', 'xin lỗi, phiền bạn', 'excuse me, sorry'],
      ['ごめんなさい', 'ごめんなさい', 'xin lỗi', 'I am sorry'],
      ['お願いします', 'おねがいします', 'nhờ bạn', 'please'],
      ['いただきます', 'いただきます', 'lời nói trước khi ăn', 'said before eating'],
      ['ごちそうさま', 'ごちそうさま', 'lời nói sau khi ăn', 'said after eating'],
      ['はい', 'はい', 'vâng', 'yes'],
      ['いいえ', 'いいえ', 'không', 'no'],
      ['どうぞ', 'どうぞ', 'xin mời', 'please, go ahead'],
    ],
    drills: [
      reply('ありがとう。', 'どういたしまして。|いただきます。|こんばんは。', 'Không có gì.', 'You are welcome.'),
      reply('おはようございます。', 'おはようございます。|ごちそうさま。|さようなら。', 'Chào buổi sáng.', 'Good morning.'),
    ],
  },
} satisfies Record<string, Content>
