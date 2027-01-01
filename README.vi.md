# JLPT Trainer Frontend

[English](README.md) | [日本語](README.ja.md) | **Tiếng Việt**

Frontend Vue 3 (Composition API), TypeScript và Vite cho JLPT Trainer. Ứng dụng kết nối với [backend ASP.NET Core](https://github.com/trthinh2003/jlpt-trainer-api/blob/main/README.vi.md).

| Kho từ vựng | Kho ngữ pháp | Lộ trình N5 |
| :---: | :---: | :---: |
| [![Kho từ vựng](docs/screenshots/vi/vocabulary.jpg)](docs/screenshots/vi/vocabulary.jpg) | [![Kho ngữ pháp](docs/screenshots/vi/grammar.jpg)](docs/screenshots/vi/grammar.jpg) | [![Lộ trình N5](docs/screenshots/vi/path-n5.jpg)](docs/screenshots/vi/path-n5.jpg) |
| **Ngữ pháp trong bài N4** | **Lộ trình N3** | **Lộ trình N2** |
| [![Ngữ pháp trong bài N4](docs/screenshots/vi/path-n4.jpg)](docs/screenshots/vi/path-n4.jpg) | [![Lộ trình N3](docs/screenshots/vi/path-n3.jpg)](docs/screenshots/vi/path-n3.jpg) | [![Lộ trình N2](docs/screenshots/vi/path-n2.jpg)](docs/screenshots/vi/path-n2.jpg) |

Ảnh dùng dữ liệu mẫu. Chọn ảnh để xem kích thước đầy đủ.

Chưa có tài khoản vẫn xem được từ vựng, kanji, ngữ pháp, làm quiz đầu vào, học thử những buổi đầu của từng lộ trình và nói thử một cuộc hội thoại. Các phần khác mở sau khi đăng nhập, kết quả học thử được chuyển vào tài khoản.

## Ngôn ngữ

Bấm hình địa cầu trên thanh điều hướng hoặc ở trang đăng nhập để chọn tiếng Việt hoặc tiếng Anh. Lần đầu mở, ứng dụng chọn ngôn ngữ hỗ trợ đầu tiên trong danh sách của trình duyệt. Trình duyệt sẽ nhớ lựa chọn của bạn. Mục **Nghĩa thẻ** cho phép dùng ngôn ngữ giao diện, chọn riêng tiếng Việt, tiếng Anh hoặc xem song ngữ.

Từ điển đi kèm phủ từ vựng, kanji, ngữ pháp và câu ví dụ của kho học liệu, chỉ tải khi bạn xem nghĩa tiếng Anh. Mục bạn tự thêm hoặc sửa giữ nguyên văn cho tới khi có trong từ điển. Hai đáp án dịch giống nhau thì hiện kèm nghĩa gốc để phân biệt. Nếu có đáp án chưa dịch được, toàn bộ lựa chọn của câu đó hiện theo bản gốc. Tìm kiếm và chỉnh sửa vẫn dùng dữ liệu gốc trong kho.

Khi thêm nội dung giao diện, thêm khóa tiếng Việt và bản tiếng Anh vào [en.json](src/shared/i18n/en.json), gọi `tr` ở nơi hiển thị. Mỗi mục trong [glossary.json](src/shared/i18n/glossary.json) gồm chữ Nhật, nghĩa gốc và nghĩa tiếng Anh. Bản dịch câu ví dụ nằm ở [examples.en.json](src/shared/i18n/examples.en.json). Kiểm tra đổi ngôn ngữ và chấm điểm bằng `npm test` và `npx playwright test e2e/language.spec.ts`.

## Lộ trình từ N5 đến N2

Mở **Lộ trình** để học N5 (`/n5`), N4 (`/n4`) hoặc N3 (`/n3`). N5 có 52 buổi: bảng chữ, bảy chặng theo thứ tự bài 1–25 của Minna no Nihongo, rồi thi thử theo dạng câu của JLPT. N4 có 44 buổi: tám chặng theo bài 26–50, rồi thi thử. N3 có 59 buổi: chín chặng xếp mẫu ngữ pháp theo nhóm ý nghĩa như nguyên nhân, giả định, rồi thi thử. Mỗi buổi có từ mới, kanji kèm khung tập viết, ngữ pháp có ví dụ, và khoảng 10 đến 20 câu luyện: chọn nghĩa, nghe, điền trợ từ, sắp xếp câu, đọc đoạn văn. Ba lộ trình có đủ kanji và mẫu ngữ pháp N5–N3 trong kho, cùng khoảng 1.500 từ. Câu ví dụ do dự án tự viết.

N2 (`/n2`) mở đầu với chặng **Ngày hội đổi sách** gồm sáu buổi học và một buổi ôn có bài đọc riêng. Dự án tự soạn nội dung và giải thích bằng tiếng Việt và tiếng Anh. Người học có thể bắt đầu ngay. Để lưu đủ thẻ ôn mới, người quản lý kho cần nhập ba tệp Excel N2. Câu chưa có bản thu sẽ dùng giọng tiếng Nhật của thiết bị nếu có.

Học buổi nào trước cũng được. Câu sai được thử lại và hiện lại ở cuối buổi. Tiến độ lưu vào tài khoản, nên đăng nhập ở máy khác sẽ mở đúng buổi đang học. Mất mạng vẫn học tiếp được, có mạng lại trình duyệt sẽ tự gửi tiến độ. Thẻ chỉ vào bộ ôn khi bạn bấm thêm từng thẻ hoặc thêm cả bài.

Danh sách buổi nằm ở [outline.ts](src/features/path/outline.ts), nội dung song ngữ ở [content](src/features/path/content), chữ của giao diện ở [path.en.json](src/shared/i18n/path.en.json). Trong bài luyện, đáp án đúng viết đầu tiên, [questions.ts](src/features/path/questions.ts) sẽ trộn lại. `npm test` kiểm tra cách đọc, bản dịch và đáp án trùng.

## Kotoba Battle

Đăng nhập rồi chọn **Trò chơi** trên thanh menu.

- **Đấu đơn** — Vào `/battle`, chọn **Mẫu** để chơi thử hoặc chọn N5, N4, N3 để lấy từ trong kho. Cứ ba câu đúng liên tiếp sẽ có một đòn mạnh. Bạn có thể đấu bằng thẻ đến hạn và thêm từ sai vào bộ ôn sau trận.
- **Đấu bạn bè** — Hai tài khoản vào `/battle/friends`, chia sẻ mã phòng sáu ký tự rồi cùng bấm **Sẵn sàng**. Mỗi người trả lời theo tốc độ riêng.
- **Khỉ leo cây và Lễ hội đèn lồng** — Ở `/battle/climb`, mỗi câu đúng đưa Saru lên một cành. Ở `/battle/lanterns`, bạn chạy tới chiếc đèn mang nghĩa đúng.
- **Thời gian** — Mặc định chơi tới khi có người ngã. Muốn đua với đồng hồ thì chọn 1, 2, 3 hoặc 5 phút ở mục **Thời gian** trước khi bắt đầu. Ở phòng đấu bạn bè, lựa chọn của chủ phòng áp dụng cho cả hai.
- **Đua xe từ vựng** — Ở `/battle/race`, bốn làn đường mang bốn nghĩa. Lái vào làn đúng trước khi qua cổng để tăng tốc, sai làn thì xe trượt bánh. Chưa chọn làn thì cả đường đua chờ bạn. Có bốn đường đua, ba đối thủ và góc nhìn từ ghế lái.
- **Vườn từ vựng** — Vào `/battle/garden` để trồng sáu bông hoa, không tính giờ. Thẻ đến hạn ra trước, từ sai quay lại sau hai từ khác, chạm vào hoa để xem cách đọc, nghĩa và câu ví dụ. Lịch ôn giữ nguyên.
- **Quán đêm yêu quái** — Ở `/battle/yatai`, tám vị khách trong truyện dân gian Nhật gọi món bằng tiếng Nhật. Bạn nghe rồi bày đúng món, đúng số lượng. Bày sai thì khách nói cần đổi gì, sai lần hai mới hiện cách đọc và nghĩa. Câu gọi món theo mẫu câu N5, N4 hoặc N3. Không có bản thu và máy cũng không có giọng đọc tiếng Nhật thì khách viết giấy.
- **Ảnh kết quả** — Sau mỗi lượt, **Tạo ảnh kết quả** vẽ một ảnh có nhân vật, điểm và các từ vừa nhớ. Ảnh được tạo ngay trong trình duyệt, tải về hoặc chia sẻ được.
- **Âm thanh** — Mỗi trò chơi có nhạc nền và tiếng động riêng, bật tắt bằng hai nút ở góc trên. Nhạc do dự án tự soạn, mọi tiếng được tổng hợp trong trình duyệt nên không có file âm thanh nào trong repo. Bản nhạc nằm ở [tunes.ts](src/shared/audio/tunes.ts), tiếng động ở [cues.ts](src/shared/audio/cues.ts).
- **Toàn màn hình** — Nút ở góc trên bên phải phóng to sân đấu và ẩn thanh trình duyệt. Chế độ này được giữ khi bạn chuyển giữa các trò chơi. Trên iPhone, thanh trình duyệt vẫn hiện.
- **Tùy chỉnh** — Chọn một trong mười hai nhân vật, phối đồ và thử đòn. Saru có bốn bộ trang phục riêng. Trình duyệt lưu lựa chọn riêng cho từng nhân vật. Các kiểu đòn dùng chung luật tính điểm.

## Hội thoại

Mở **Luyện tập** rồi chọn **Hội thoại** (`/kaiwa`). Ai cũng nói thử được với nhân viên cửa hàng, những người còn lại cần đăng nhập. Bạn đưa nhân vật của mình đi dạo trong một cảnh và nói chuyện với người ở đó. Mỗi cuộc nói chuyện có một việc cần làm, như mua hai nắm cơm hay hỏi đường.

- **Cảnh** — **Phố trước ga** vào ban ngày có nhân viên cửa hàng, chủ tiệm hoa, bạn cùng lớp, bà cụ, cảnh sát khu phố và nhân viên nhà ga. **Đêm lễ hội** có cô bán dango, anh bán mặt nạ, chủ quán ramen, cô bạn mặc yukata và cảnh sát trực lễ hội. **Sân ga** vào giờ đi làm có đồng nghiệp, trưởng phòng, người bán ở quầy, nhân viên trực sân ga và ông cụ đi thăm cháu. **Đường lên chùa** mùa lá đỏ có cô bán trà, khách đi chụp ảnh, cậu bé lạc mẹ, ông quét vườn và nhà sư.
- **Cấp độ** — Mỗi người có một cuộc nói chuyện N5 và một cuộc N4. Bạn chọn cấp hoặc **Trộn**. Lúc đầu, cấp đi theo lộ trình bạn đang học.
- **Di chuyển** — `W` `A` `S` `D` hoặc phím mũi tên để chạy, giữ `Shift` để chạy nhanh, bấm `C` để đổi sang đi bộ, di chuột để xoay góc nhìn và lăn chuột để lại gần hay lùi xa. Lại gần ai thì bấm `E` để nói chuyện. Trên điện thoại, ngón cái trái đặt đâu thì cần điều khiển hiện ở đó: đẩy nhẹ là đi, đẩy hết là chạy. Vuốt chỗ khác để nhìn quanh, chụm hai ngón để phóng to.
- **Bản đồ mini** — cho thấy con phố từ trên cao, hướng bạn đang nhìn và ai còn đang chờ bạn.
- **Trả lời** — Nghe trước, rồi chọn câu tự nhiên nhất trong ba câu bằng chuột hoặc phím `1` đến `3`. Câu hơi thô hay lệch ý vẫn được đáp lại vui vẻ, kèm lời giải thích ngắn.
- **Bản 2D** — **Bản 2D nhẹ máy** có đủ các cuộc nói chuyện mà không cần đi lại. Máy không vẽ được cảnh 3D sẽ tự chuyển sang bản này. Cuộc nói chuyện đã xong lưu vào tài khoản, được tính là ngày học, và thêm được từ trong đó vào bộ ôn.

Nội dung nằm ở thư mục [talks](src/features/kaiwa/talks), mỗi cảnh một file. Mỗi lượt có đúng một câu tự nhiên, `npm test` kiểm tra điều này và cách đọc.

## Giọng đọc

Nút loa, các vị khách ở quán đêm và người bạn gặp trong Hội thoại phát bản thu làm bằng [VOICEVOX](https://voicevox.hiroshiba.jp/). Bài học xen kẽ hai giọng nữ và một giọng nam của VOICEVOX Nemo, mỗi nhân vật có một giọng riêng. Trong hội thoại, câu đáp của bạn được đọc bằng giọng nữ hoặc nam theo nhân vật bạn chọn. Câu chưa có bản thu được đọc bằng giọng tiếng Nhật trên máy.

Bản thu không nằm trong repo này. Chúng ở thư mục `voice/`, khi chạy local Vite tự phục vụ thư mục đó. Trên máy chủ, đưa thư mục này ra địa chỉ `/voice`. Cách thu:

1. Tải ONNX Runtime, từ điển Open JTalk và các giọng ghi trong [record.py](scripts/voice/record.py) từ [VOICEVOX CORE](https://github.com/VOICEVOX/voicevox_core) vào một thư mục, đọc điều khoản đi kèm. Cài gói Python của VOICEVOX CORE và `lameenc`.
2. Gom các câu rồi thu. `library.json` không bắt buộc, dùng để thêm từ và câu ví dụ trong kho. Dừng giữa chừng thì lần sau thu tiếp phần còn lại. Khoảng 17.500 đoạn mất chừng năm giờ trên laptop.

   ```powershell
   node scripts/voice/lines.mjs lines.json library.json
   python scripts/voice/record.py lines.json C:\voicevox voice
   ```

## Ghi công và giấy phép

JLPT Trainer được dựng trên công sức của nhiều người. [Ghi công](public/THIRD-PARTY-NOTICES.md) nêu nguồn và giấy phép của giọng đọc, dữ liệu học, nét chữ, phông chữ, hình ảnh, thư viện và công cụ. App hiện các ghi công này ở `/credits`. Trước khi thêm dữ liệu, giọng, hình hoặc thư viện mới, xem giấy phép có cho dùng như vậy không rồi ghi vào file đó.

Khi triển khai, giữ `THIRD-PARTY-NOTICES.md`, `dependency-licenses.md` và `tatoeba-sentences.tsv` trong `dist/`.

## Chạy local

Yêu cầu Node.js 20.19+ hoặc 22.12+ và .NET SDK phù hợp với dự án API.

1. Từ thư mục frontend, mở một terminal cho API. Thiết lập PostgreSQL, JWT và áp migration, sau đó chạy profile HTTPS ở cổng `7017`. Lệnh `cd` bên dưới giả định backend ở `Project3/backend` và repo Vue ở `Project3/frontend/jlpt-trainer-fe-vue`. [Hướng dẫn chạy backend](https://github.com/trthinh2003/jlpt-trainer-api/blob/main/README.vi.md#chạy-local).

   ```powershell
   cd ..\..\backend
   dotnet run --project src\JlptTrainer.Api --launch-profile https
   ```

2. Ở thư mục frontend:

   ```powershell
   npm ci
   npm run dev
   ```

Mở `http://localhost:5173`. Vite proxy các request `/api` tới `https://localhost:7017`, nên không cần sửa CORS trong API khi phát triển local.

## Lệnh

- `npm run dev`: chạy development server.
- `npm run typecheck`: kiểm tra TypeScript và Vue SFC.
- `npm test` chạy test hồi quy cho logic và HTTP client.
- `npm run lint` chạy ESLint.
- `npm run api:types` ghi lại `src/shared/api/schema.ts` theo backend đang chạy. Chạy lệnh này khi API đổi, sau đó `npm run typecheck` chỉ ra chỗ cần sửa.
- `npm run test:e2e` chạy các luồng chính trên Microsoft Edge với API giả lập.
- `npm run build`: kiểm tra kiểu và tạo `dist/`.
- `npm run preview`: xem bản build local.

## Cấu trúc `src`

```text
src/
  app/              App và router
  features/
    auth/            API, phiên đăng nhập, trang đăng nhập/đăng ký
    vocab/           API, kiểu dữ liệu, trang quản lý từ vựng
    catalog/         Duyệt Kanji, Ngữ pháp và import Excel dùng chung
    review/          API thẻ ôn và trang ôn các thẻ đến hạn
    dashboard/       Tiến độ, lịch ôn và điểm bài luyện
    mock-test/       Bài luyện có giờ, lịch sử và xem lại đáp án
  shared/
    api/             HTTP client và xử lý lỗi chung
    types/           Kiểu dữ liệu dùng chung, enum backend
  styles/            CSS toàn ứng dụng
```

Các feature khác có thể bổ sung theo cùng mẫu `features/<tên>/api`, `pages`, `types.ts`.

## Ôn tập

Đăng nhập, chọn **Thêm vào bộ ôn** ở một mục từ vựng, Kanji hoặc ngữ pháp rồi mở **Luyện tập**. Bấm **Hiện đáp án** hoặc phím Space để lật thẻ, sau đó chọn mức nhớ bằng nút trên màn hình hoặc phím 1 đến 4. Bấm Z hoặc **Hoàn tác lượt chấm** để sửa lượt chấm gần nhất. Mỗi lượt có tối đa 20 thẻ đến hạn, thanh tiến độ và tổng kết số thẻ đã lưu theo từng mức cùng số thẻ đã bỏ qua. Server tính lịch ôn tiếp theo.

Trang từ vựng lấy quyền quản lý kho qua `GET /api/auth/me`. Nút **Thêm từ** và **Xóa** dành cho tài khoản quản lý kho. [Cấp quyền quản lý kho](https://github.com/trthinh2003/jlpt-trainer-api/blob/main/README.vi.md#quản-lý-kho-học-liệu).

Trong kho Từ vựng, Kanji hoặc Ngữ pháp, bấm **Chọn nhiều** để chọn tối đa 20 mục cùng loại qua nhiều trang. Khi thêm vào bộ ôn, màn hình báo số mục đã thêm, đã có trong bộ ôn hoặc không còn trong kho. Ô **Mỗi trang** đặt số mục hiện trên một trang (5, 10, 15 hoặc 20) cho cả ba kho và **Bộ ôn cá nhân**. Trình duyệt giữ lựa chọn này.

Trong **Luyện tập**, chọn **Loại thẻ** hoặc **Cấp JLPT** rồi bấm **Tải thẻ đến hạn** để bắt đầu lượt theo bộ lọc. Hai bộ lọc mặc định là **Tất cả**.

Mở **Luyện tập → Bộ ôn cá nhân** để tìm thẻ đã lưu và xem lịch ôn tiếp theo. Có thể lọc theo loại thẻ, cấp JLPT hoặc trạng thái đến hạn. **Gỡ thẻ** bỏ thẻ khỏi bộ ôn và giữ lịch sử đã ôn. Nếu máy chủ gửi được email, chọn giờ ở **Nhắc ôn qua email** để được nhắc vào ngày có thẻ đến hạn.

Ảnh minh họa từ vựng xuất hiện sau khi lật thẻ. Khi ảnh tải lỗi, chọn **Tải lại ảnh** hoặc tiếp tục chấm thẻ. Quản lý kho có thể tải hoặc gỡ ảnh trong phần sửa từ.

Mở **Bài học video** từ thanh điều hướng kho, chọn cấp JLPT và bấm xem để phát hoặc tua MP4. Quản lý kho dùng **Đăng video** để xuất bản và **Gỡ bài** để gỡ khỏi danh sách. **Ẩn bài** giấu một bài video hoặc audio khỏi người học, **Hiện bài** cho họ xem lại.

Mở **Học qua audio** để nghe, đọc lời Nhật theo thời gian phát hoặc bấm vào câu để tua. Khi nghe xong, các từ được chọn cho bài nghe hiện lần lượt và có thể thêm vào bộ ôn. Quản lý kho bấm **Lời tiếng Anh** ở từng bài để dịch từng câu hoặc nạp file `.lrc`. Người xem nghĩa tiếng Anh sẽ thấy lời này dưới câu Nhật.

Mở **Kanji → Vẽ Kanji** và viết một chữ bằng chuột hoặc cảm ứng. Gợi ý tự hiện khi bạn dừng vẽ. Chọn một chữ để mở học liệu trong kho. Trình duyệt so nét với 658 mẫu của N5–N3 và chặng đầu N2. [Ghi công KanjiVG](src/features/kanji-drawing/data/NOTICE.md)

Chọn **Luyện viết** trên thẻ Kanji. Đặt bút ở chấm xanh và đi theo nét tô đậm. Trình duyệt kiểm tra sau mỗi lần nhấc bút. Bạn có thể thử lại nét hiện tại, lùi một nét hoặc viết lại cả chữ.

Trong **Luyện tập**, chọn **Viết từ trí nhớ** trên thẻ Kanji để xem nghĩa và viết trên ô trống. Bấm **Hiện gợi ý** để xem mẫu nét. Chế độ áp dụng cho các thẻ Kanji tiếp theo trong lượt ôn đến khi bạn đóng. Lật thẻ để luyện theo mẫu hoặc tự chấm mức độ ghi nhớ.

## Nhập học liệu từ Excel

Tài khoản quản lý kho mở **Nhập Excel** tại trang **Từ vựng**, **Kanji** hoặc **Ngữ pháp**. Tải mẫu của nhóm đã chọn, điền trang tính đầu và chọn file `.xlsx` tối đa 5 MB. Bấm **Xem trước** để kiểm tra số dòng sẵn sàng, dòng trùng và lỗi theo số dòng Excel. Bấm **Xác nhận nhập** để ghi các dòng mới hợp lệ và xem số dòng thực tế đã nhập. Người học có thể duyệt và thêm mục vào bộ ôn cá nhân.

## Đổi mật khẩu

Chọn **Đổi mật khẩu** trong menu tài khoản. Nhập mật khẩu hiện tại, mật khẩu mới và xác nhận. Sau khi lưu, đăng nhập lại bằng mật khẩu mới. Các phiên cũ sẽ bị từ chối ở lần gọi API tiếp theo.

Nếu chưa đăng nhập, chọn **Quên mật khẩu?** trên trang đăng nhập. Backend gửi link tới email đã đăng ký khi Gmail SMTP đã được cấu hình. [Cấu hình Gmail và migration](https://github.com/trthinh2003/jlpt-trainer-api/blob/main/README.vi.md#quên-mật-khẩu-qua-gmail).

## Cấu hình API

Mở **Luyện tập → Bài luyện** để chọn từ vựng, Kanji hoặc ngữ pháp và cấp JLPT, làm bài trong 15 phút, xem lại câu sai hoặc bỏ trống và tải PDF kết quả. Cập nhật migration backend để dùng bài luyện và nút **Thêm vào bộ ôn** trên các đề được cấp mới.

Mở **Tiến độ** trên thanh menu để xem lịch ôn trong 84 ngày theo giờ Việt Nam, mức độ ghi nhớ theo loại thẻ và điểm bài luyện gần đây. Áp dụng migration `AddReviewEvents` ở backend trước.

Ứng dụng luôn gọi API ở `/api` trên cùng tên miền, nên khi triển khai cần reverse proxy cho `/api`. Giữ token và secret ngoài các biến Vite.

Phiên đăng nhập nằm trong cookie `HttpOnly` mà ứng dụng không đọc được. localStorage chỉ giữ tên, email và mã tài khoản ở khóa `jlpt_user`, mã này được gửi kèm mỗi request trong header `X-Account-Id`. Khi API trả 401 ở một request cần xác thực, ứng dụng xóa phiên và chuyển về trang đăng nhập.
