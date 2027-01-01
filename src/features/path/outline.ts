export type Pair = [vi: string, en: string]
export type PathLevel = 'n5' | 'n4' | 'n3' | 'n2'
/** One character on the seal. N5 and N4 also name the matching lessons in Minna no Nihongo and Genki. */
export interface Unit {
  id: string
  seal: string
  title: Pair
  minna?: string
  genki?: string
  lessons: LessonLink[]
}
export interface LessonLink {
  id: string
  title: Pair
}

const guestLessons: Record<PathLevel, string[]> = { n5: ['vowels', 'k', 'intro'], n4: ['explain'], n3: ['while'], n2: ['bookChoice'] }
/** What can be tried without an account. */
export const isOpenToGuests = (level: PathLevel, id: string) => guestLessons[level].includes(id)

const link = (id: string, vi: string, en: string): LessonLink => ({ id, title: [vi, en] })

export const outlines: Record<PathLevel, Unit[]> = {
  n5: [
    { id: 'kana', seal: 'あ', title: ['Bảng chữ', 'The kana'], lessons: [
      link('vowels', 'Năm nguyên âm', 'Five vowels'),
      link('k', 'Hàng K và G', 'The K and G rows'),
      link('s', 'Hàng S và Z', 'The S and Z rows'),
      link('t', 'Hàng T và D', 'The T and D rows'),
      link('nh', 'Hàng N, H, B, P', 'The N, H, B and P rows'),
      link('mr', 'Hàng M, Y, R, W và ん', 'The M, Y, R and W rows, and ん'),
      link('blends', 'Âm ghép, っ và âm dài', 'Blends, っ and long vowels'),
      link('kataOne', 'Katakana: ア đến ト', 'Katakana: ア to ト'),
      link('kataTwo', 'Katakana: ナ đến ン', 'Katakana: ナ to ン'),
      link('greetings', 'Chào hỏi mỗi ngày', 'Everyday greetings'),
    ] },
    { id: 'meet', seal: '友', title: ['Làm quen', 'Getting to know you'], minna: '1–3', genki: '1–2', lessons: [
      link('intro', 'Tự giới thiệu', 'Introducing yourself'),
      link('things', 'Đây là cái gì?', 'What is this?'),
      link('places', 'Ở đâu? Bao nhiêu tiền?', 'Where is it? How much?'),
      link('family', 'Gia đình và mọi người', 'Family and people'),
      link('meetReview', 'Ôn chặng', 'Checkpoint'),
    ] },
    { id: 'routine', seal: '時', title: ['Một ngày', 'A day'], minna: '4–7', genki: '1, 3, 4', lessons: [
      link('clock', 'Giờ giấc và thói quen', 'Time and habits'),
      link('going', 'Đi đâu, bằng gì, với ai', 'Where, how and with whom'),
      link('doing', 'Ăn, uống, xem, rủ bạn', 'Eating, watching, inviting'),
      link('giving', 'Cho, nhận, mượn', 'Giving, receiving, borrowing'),
      link('calendar', 'Thứ, ngày, tháng', 'Days and dates'),
      link('routineReview', 'Ôn chặng', 'Checkpoint'),
    ] },
    { id: 'describe', seal: '花', title: ['Tả và đếm', 'Describing and counting'], minna: '8–11', genki: '4, 5, 7', lessons: [
      link('adjectives', 'To, nhỏ, đẹp, yên tĩnh', 'Big, small, beautiful, quiet'),
      link('likes', 'Thích gì, giỏi gì, vì sao', 'Likes, skills and reasons'),
      link('existence', 'Có gì, ở đâu', 'What is where'),
      link('counting', 'Bao nhiêu, bao lâu', 'How many, how long'),
      link('food', 'Món ăn và bàn ăn', 'Food and the table'),
      link('describeReview', 'Ôn chặng', 'Checkpoint'),
    ] },
    { id: 'compare', seal: '山', title: ['So sánh và mong muốn', 'Comparing and wishing'], minna: '12–13', genki: '5, 10, 11', lessons: [
      link('past', 'Hôm qua thế nào? Cái nào hơn?', 'How was it? Which is better?'),
      link('wishes', 'Muốn gì, đi để làm gì', 'What you want, why you go'),
      link('colors', 'Màu sắc và cặp trái nghĩa', 'Colors and opposites'),
      link('compareReview', 'Ôn chặng', 'Checkpoint'),
    ] },
    { id: 'te', seal: '手', title: ['Thể て', 'The て-form'], minna: '14–16', genki: '6–7', lessons: [
      link('request', 'Nhờ vả, đang làm', 'Requests and actions in progress'),
      link('permission', 'Được phép, bị cấm', 'Allowed and forbidden'),
      link('joining', 'Nối việc, tả người', 'Joining actions, describing people'),
      link('home', 'Trong nhà', 'Around the house'),
      link('teReview', 'Ôn chặng', 'Checkpoint'),
    ] },
    { id: 'forms', seal: '道', title: ['Thể ない, từ điển, た', 'The ない, dictionary and た forms'], minna: '17–19', genki: '8–12', lessons: [
      link('must', 'Đừng làm, phải làm', 'Must and must not'),
      link('able', 'Khả năng, sở thích, trước khi', 'Abilities, hobbies, before'),
      link('experience', 'Đã từng, lúc này lúc khác', 'Experiences and changes'),
      link('town', 'Trong thành phố', 'Around town'),
      link('formsReview', 'Ôn chặng', 'Checkpoint'),
    ] },
    { id: 'complex', seal: '話', title: ['Thể thường và câu ghép', 'Plain style and longer sentences'], minna: '20–25', genki: '8, 9, 14, 16–18', lessons: [
      link('plain', 'Nói chuyện với bạn bè', 'Talking with friends'),
      link('opinions', 'Tôi nghĩ, người ta nói', 'I think, they said'),
      link('relative', 'Người đội mũ, món mẹ nấu', 'The one in the hat'),
      link('whenever', 'Khi, hễ, chỉ đường', 'When, whenever, directions'),
      link('favors', 'Giúp nhau', 'Doing favors'),
      link('conditions', 'Nếu và dù', 'If and even if'),
      link('body', 'Cơ thể, quần áo, lớp học', 'Body, clothes, classroom'),
      link('complexReview', 'Ôn chặng', 'Checkpoint'),
    ] },
    { id: 'mock', seal: '合', title: ['Thi thử N5', 'N5 mock test'], lessons: [
      link('mockWords', 'Từ vựng', 'Vocabulary'),
      link('mockGrammar', 'Ngữ pháp và đọc hiểu', 'Grammar and reading'),
      link('mockListening', 'Nghe hiểu', 'Listening'),
    ] },
  ],
  n4: [
    { id: 'ability', seal: '力', title: ['Khả năng và thói quen', 'Abilities and habits'], minna: '26–28', genki: '12, 13, 16, 18', lessons: [
      link('explain', 'Có chuyện gì vậy?', 'What is the matter?'),
      link('potential', 'Làm được, thấy được', 'Can do, can see'),
      link('habits', 'Thói quen và lý do', 'Habits and reasons'),
      link('campus', 'Trường học và công ty', 'School and work'),
      link('abilityReview', 'Ôn chặng', 'Checkpoint'),
    ] },
    { id: 'ready', seal: '旅', title: ['Chuẩn bị và dự định', 'Preparations and plans'], minna: '29–31', genki: '10, 15, 18, 21, 23', lessons: [
      link('finished', 'Lỡ mất, làm xong', 'Finished, or done by mistake'),
      link('prepare', 'Làm sẵn, để sẵn', 'Getting things ready'),
      link('plans', 'Dự định', 'Plans'),
      link('travel', 'Đi du lịch', 'Travel'),
      link('readyReview', 'Ôn chặng', 'Checkpoint'),
    ] },
    { id: 'advice', seal: '心', title: ['Lời khuyên và chỉ dẫn', 'Advice and instructions'], minna: '32–34', genki: '12, 14, 20, 22', lessons: [
      link('should', 'Nên làm, có lẽ là', 'Should and might'),
      link('orders', 'Mệnh lệnh, biển báo', 'Commands and signs'),
      link('manner', 'Làm theo, làm mà không', 'As shown, or without'),
      link('weather', 'Mùa và thời tiết', 'Seasons and weather'),
      link('adviceReview', 'Ôn chặng', 'Checkpoint'),
    ] },
    { id: 'change', seal: '春', title: ['Điều kiện và thay đổi', 'Conditions and changes'], minna: '35–36', genki: '13, 18, 22', lessons: [
      link('condition', 'Nếu là chuyện đó thì', 'If that is the case'),
      link('effort', 'Tập cho được', 'Building a skill'),
      link('family', 'Gia đình', 'Family'),
      link('changeReview', 'Ôn chặng', 'Checkpoint'),
    ] },
    { id: 'passive', seal: '町', title: ['Bị động và câu hỏi lồng', 'The passive and indirect questions'], minna: '37–40', genki: '12, 13, 20, 21', lessons: [
      link('done', 'Bị, được', 'Things done to you'),
      link('nominal', 'Biến câu thành danh từ', 'Turning clauses into nouns'),
      link('cause', 'Vì chuyện đó mà', 'Because of that'),
      link('unsure', 'Không biết có … hay không', 'Whether or not'),
      link('culture', 'Văn hóa và xã hội', 'Culture and society'),
      link('passiveReview', 'Ôn chặng', 'Checkpoint'),
    ] },
    { id: 'favor', seal: '贈', title: ['Cho nhận và nhận xét', 'Favors and impressions'], minna: '41–44', genki: '12, 13, 16, 20, 21', lessons: [
      link('respect', 'Nhận từ người trên', 'Favors from seniors'),
      link('purpose', 'Để làm gì', 'What it is for'),
      link('looks', 'Trông có vẻ', 'How it looks'),
      link('excess', 'Quá mức, dễ và khó', 'Too much, easy and hard'),
      link('shopping', 'Mua sắm', 'Shopping'),
      link('favorReview', 'Ôn chặng', 'Checkpoint'),
    ] },
    { id: 'judge', seal: '声', title: ['Phán đoán và nghe kể', 'Judging and hearsay'], minna: '45–47', genki: '17, 19, 21, 22', lessons: [
      link('cases', 'Trường hợp, vậy mà', 'In case, and even though'),
      link('moments', 'Vừa mới, sắp sửa', 'Just now, about to'),
      link('hearsay', 'Nghe nói, hình như', 'I heard, it seems'),
      link('feelings', 'Cảm xúc của người khác', 'How others feel'),
      link('judgeReview', 'Ôn chặng', 'Checkpoint'),
    ] },
    { id: 'polite', seal: '敬', title: ['Sai khiến và kính ngữ', 'The causative and polite language'], minna: '48–50', genki: '19, 20, 22, 23', lessons: [
      link('causative', 'Bắt làm, cho làm', 'Making and letting'),
      link('honor', 'Tôn kính', 'Respectful language'),
      link('humble', 'Khiêm nhường', 'Humble language'),
      link('office', 'Văn phòng và điện thoại', 'Office and phone'),
      link('politeReview', 'Ôn chặng', 'Checkpoint'),
    ] },
    { id: 'mock', seal: '合', title: ['Thi thử N4', 'N4 mock test'], lessons: [
      link('n4Words', 'Từ vựng', 'Vocabulary'),
      link('n4Grammar', 'Ngữ pháp và đọc hiểu', 'Grammar and reading'),
      link('n4Listening', 'Nghe hiểu', 'Listening'),
    ] },
  ],
  n3: [
    { id: 'moment', seal: '間', title: ['Thời điểm', 'Moments in time'], lessons: [
      link('while', 'Tranh thủ, đang dở', 'While it lasts'),
      link('instant', 'Vừa mới thì', 'The moment it happened'),
      link('almost', 'Suýt nữa, đang định', 'Nearly and about to'),
      link('every', 'Mỗi lần, cứ mỗi', 'Every time'),
      link('since', 'Từ sau khi, nhân tiện', 'Only after, and while at it'),
      link('momentReview', 'Ôn chặng', 'Checkpoint'),
    ] },
    { id: 'degree', seal: '度', title: ['Thay đổi và mức độ', 'Change and degree'], lessons: [
      link('change', 'Càng ngày càng', 'Changing together'),
      link('more', 'Càng … càng, đến mức', 'The more, the more'),
      link('extent', 'Không gì bằng', 'Nothing compares'),
      link('finish', 'Làm hết, làm lại, làm cho nhau', 'Finish, redo, each other'),
      link('hard', 'Không chịu nổi', 'Unbearably so'),
      link('degreeReview', 'Ôn chặng', 'Checkpoint'),
    ] },
    { id: 'contrast', seal: '比', title: ['So sánh và đối chiếu', 'Comparing'], lessons: [
      link('versus', 'Đối với, trái lại', 'Toward and whereas'),
      link('instead', 'Thay cho, đúng hơn là', 'Instead and rather'),
      link('expect', 'So với mong đợi', 'Against expectations'),
      link('also', 'Không chỉ mà còn', 'Not only but also'),
      link('despite', 'Vậy mà, đâu phải cứ', 'And yet'),
      link('contrastReview', 'Ôn chặng', 'Checkpoint'),
    ] },
    { id: 'reason', seal: '因', title: ['Nguyên nhân và nguồn tin', 'Causes and sources'], lessons: [
      link('thanks', 'Nhờ có, tại vì', 'Thanks to, because of'),
      link('excuse', 'Phân bua', 'Explaining yourself'),
      link('depends', 'Tùy theo, đúng như', 'Depending on, as shown'),
      link('source', 'Theo tin cho biết', 'According to'),
      link('rumor', 'Nghe bảo, ấy nhỉ', 'I hear, what was it'),
      link('reasonReview', 'Ôn chặng', 'Checkpoint'),
    ] },
    { id: 'viewpoint', seal: '観', title: ['Chủ đề và góc nhìn', 'Topics and viewpoints'], lessons: [
      link('topic', 'Về, liên quan đến', 'About and regarding'),
      link('role', 'Với tư cách, đối với', 'As, and to someone'),
      link('emphasis', 'Chính, ngay cả, đến cả', 'Emphasis'),
      link('trait', 'Đúng chất, có vẻ', 'True to type, and -ish'),
      link('fit', 'Hợp với, dành cho', 'Suited to, made for'),
      link('viewpointReview', 'Ôn chặng', 'Checkpoint'),
    ] },
    { id: 'suppose', seal: '仮', title: ['Giả định và điều kiện', 'Suppositions'], lessons: [
      link('if', 'Giả sử, cho dù', 'Supposing'),
      link('onlyif', 'Chỉ cần', 'If only'),
      link('evenif', 'Có … cũng, trong trường hợp', 'Even if, in case of'),
      link('discovery', 'Thì ra, cầu mong', 'Finding out and wishing'),
      link('state', 'Để nguyên, mà không', 'As it is, without'),
      link('supposeReview', 'Ôn chặng', 'Checkpoint'),
    ] },
    { id: 'judgment', seal: '判', title: ['Phán đoán', 'Judgments'], lessons: [
      link('sure', 'Hẳn là, chắc chắn', 'Must be'),
      link('conclude', 'Hèn gì, không hẳn', 'No wonder, not exactly'),
      link('impossible', 'Làm gì có chuyện', 'No way'),
      link('partly', 'Không phải là không', 'Not impossible'),
      link('asif', 'Cứ như là', 'As if'),
      link('judgmentReview', 'Ôn chặng', 'Checkpoint'),
    ] },
    { id: 'rule', seal: '則', title: ['Quy tắc và lời khuyên', 'Rules and advice'], lessons: [
      link('ought', 'Nên làm', 'Ought to'),
      link('noneed', 'Không cần, chỉ còn cách', 'No need, no choice'),
      link('custom', 'Lệ tự đặt, quy định', 'Habits and rules'),
      link('cannot', 'Không thể nào làm vậy', 'Cannot do that'),
      link('instruct', 'Chỉ dẫn, dặn dò', 'Instructions'),
      link('ruleReview', 'Ôn chặng', 'Checkpoint'),
    ] },
    { id: 'society', seal: '世', title: ['Khuynh hướng và xã hội', 'Tendencies and society'], lessons: [
      link('tendency', 'Hay bị, hơi bị', 'Tends to, a touch of'),
      link('mess', 'Đầy, suốt ngày', 'Covered in, nothing but'),
      link('nostalgia', 'Ngày xưa', 'The old days'),
      link('news', 'Tin chính trị', 'Political news'),
      link('economy', 'Kinh tế', 'The economy'),
      link('notices', 'Đọc thông báo', 'Reading notices'),
      link('societyReview', 'Ôn chặng', 'Checkpoint'),
    ] },
    { id: 'mock', seal: '合', title: ['Thi thử N3', 'N3 mock test'], lessons: [
      link('n3Words', 'Từ vựng', 'Vocabulary'),
      link('n3Grammar', 'Ngữ pháp', 'Grammar'),
      link('n3Reading', 'Đọc hiểu', 'Reading'),
      link('n3Listening', 'Nghe hiểu', 'Listening'),
    ] },
  ],
  n2: [
    { id: 'exchange', seal: '換', title: ['Ngày hội đổi sách', 'The book swap'], lessons: [
      link('bookChoice', 'Sách mới có chắc tốt hơn?', 'Are new books always better?'),
      link('entryRules', 'Ai được tham gia?', 'Who can take part?'),
      link('application', 'Đăng ký và xác nhận', 'Applying and confirming'),
      link('risks', 'Cảnh báo rủi ro', 'Warnings and risks'),
      link('eventDesk', 'Tại quầy tiếp đón', 'At the reception desk'),
      link('eventNotice', 'Đọc thông báo đổi lịch', 'Reading a schedule change'),
      link('eventReview', 'Ôn chặng', 'Checkpoint'),
    ] },
  ],
}

export const pathLevels = Object.keys(outlines) as PathLevel[]
export const lessonLinks = (level: PathLevel) => outlines[level].flatMap(unit => unit.lessons)
