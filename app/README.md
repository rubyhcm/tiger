# Bé học tiếng Anh vui vẻ

Ứng dụng Vue 3 giúp bé học hơn 700 từ vựng được chia theo chủ đề, luyện phát âm, ôn từ chưa đúng và theo dõi thành tích. Tiến độ được lưu cục bộ trên trình duyệt.

## Chạy ứng dụng

Chạy các lệnh sau từ thư mục gốc của dự án (`tiger/`):

```sh
npm ci
npm run dev
```

Các lệnh `npm test` và `npm run build` cũng chạy được từ thư mục gốc. Nếu đang đứng trong `app/`, có thể chạy script tương ứng trực tiếp tại đó.
Không sao chép thư mục `node_modules` giữa các máy hoặc hệ điều hành; thư mục này bị Git bỏ qua. Sau khi lấy mã nguồn trên máy mới, chạy `npm ci` ở thư mục gốc để cài lại dependency đúng theo lockfile và tạo lại quyền thực thi cho Vite.

Chạy kiểm tra và tạo bản production:

```sh
npm test
npm run build
```

## Nhận diện giọng nói và phản hồi AI

Để gửi bản ghi âm đến OpenRouter, tạo `app/.env.local` với nội dung:

```env
VITE_OPENROUTER_API_KEY=your_openrouter_api_key
```

Khởi động lại Vite sau khi thay đổi biến môi trường. Không commit `.env.local`; tệp `.local` được gitignore. Nếu chưa cấu hình API, bé vẫn có thể luyện bằng cách người lớn nhập lại từ bé vừa nói; phản hồi cơ bản hoạt động không cần API.
Các hoạt động chat chỉ dùng bộ định tuyến miễn phí `openrouter/free` hoặc model miễn phí có hậu tố `:free`; nhận dạng giọng nói cũng chỉ chọn model `:free`.

**Lưu ý bảo mật:** đây là MVP chạy hoàn toàn trong trình duyệt. Khóa có tiền tố `VITE_` được gửi tới client và có thể bị người dùng khác xem nếu triển khai công khai. Chỉ dùng khóa cá nhân khi chạy cục bộ; không dùng khóa có quyền truy cập rộng hoặc đưa ứng dụng lên mạng công khai trước khi chuyển API call qua backend bảo mật.

## Tính năng hiện có

- Mỗi từ có biểu tượng riêng theo nghĩa, kèm phát âm bằng Web Speech API.
- Trò chơi nghe từ tiếng Anh rồi chọn hình tương ứng; chạm vào từng hình để nghe nghĩa tiếng Việt, và xem nghĩa đáp án sau khi trả lời.
- Trò chơi ghép cặp cho bé nối bốn từ ngẫu nhiên với bốn hình minh họa tương ứng; chạm vào từ hoặc hình để nghe nghĩa tiếng Việt.
- Truyện tranh song ngữ có lời đọc tiếng Anh, các trang minh họa và câu hỏi tương tác cuối truyện.
- Trò chơi nghe câu tiếng Anh rồi sắp xếp các thẻ từ theo đúng thứ tự.
- Bé nói câu tiếng Việt, AI dịch sang tiếng Anh và đọc câu mẫu chậm để bé nói theo.
- Bé hỏi nghĩa một từ bằng tiếng Việt, bằng giọng nói hoặc nhập câu, rồi nghe từ tiếng Anh được phát âm. Từ đã có trong danh sách học được tra trực tiếp; các từ khác dùng AI.
- Góc học AI gồm gia sư hỏi đáp, lượt ôn từ cá nhân hóa, hội thoại nhập vai song ngữ, bộ 5 câu đố từ vựng theo chủ đề, truyện tương tác và câu luyện nói được AI tạo mới để hạn chế lặp lại.
- Khi bé nói sai trong phần luyện phát âm, có thể yêu cầu AI giải thích từ mẫu và gợi ý thử lại.
- Lọc từ luyện nói theo nhóm chủ đề hoặc xem toàn bộ từ.
- Danh sách ôn tập được nhóm theo chủ đề.
- Tự đọc điểm phát âm trên thang 10 sau khi chấm; lời nhận xét vẫn hiển thị bằng chữ.
- Màn hình luyện nói có thể chuyển từ trước/sau hoặc chọn trực tiếp từ trong danh sách.
- Ghi âm tối đa 10 giây và nghe lại bản ghi.
- Có thể nghe lại bản ghi trước khi kiểm tra và trên màn hình kết quả sau khi chấm.
- Tùy chọn nhận diện qua OpenRouter; điểm phát âm được điều chỉnh khích lệ, câu đúng tuyệt đối đạt 10/10 và từ 8/10 được tính là đúng.
- Tự đưa từ cần luyện vào danh sách ôn; gỡ sau hai lần đúng liên tiếp.
- Điểm, tiến độ, huy hiệu và lịch sử lưu trong LocalStorage.
- Xuất dữ liệu học thành tệp JSON tại trang thành tích.

Các hoạt động AI chỉ gọi model khi bé gửi câu hỏi, tạo lượt ôn, hội thoại, bộ câu đố, truyện hoặc yêu cầu góp ý/dịch. Danh sách từ ôn tập và truyện theo cùng chủ đề được lưu trong bộ nhớ của phiên để tránh gọi lặp; câu hỏi tự do, câu trả lời hội thoại, câu cần dịch và lời nói của bé không được lưu vào bộ nhớ cache này. Lượt ôn chỉ gửi danh sách từ cùng số lần luyện/sai, không gửi tên hay lịch sử đầy đủ. Nếu model dùng hết token cho phần suy luận, ứng dụng tự thử lại một lần với giới hạn cao hơn và không hiển thị nội dung suy luận. Nếu gửi bản ghi âm để luyện câu hoặc dịch câu tiếng Việt, âm thanh được chuyển đến dịch vụ nhận dạng OpenRouter; ứng dụng không lưu bản ghi. Không nhập thông tin cá nhân của trẻ vào gia sư AI hoặc hội thoại nhập vai.

## Lưu trữ

Dữ liệu nằm trong LocalStorage trên thiết bị hiện tại. Xóa dữ liệu trang web hoặc đổi trình duyệt sẽ làm mất tiến độ. Không có đồng bộ nhiều thiết bị ở phiên bản MVP.
