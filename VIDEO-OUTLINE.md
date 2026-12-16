# Demo dự thi · 2 phút 48 giây

[Bản dựng MP4](Orbit-Stipend.mp4) · [Phụ đề tiếng Anh](Orbit-Stipend.en.srt) · [Giao dịch video](evidence/video-testnet.json)

Bản ngày 16/12 ghép 24 ảnh chụp giao diện và cửa sổ Varial thật, mỗi cảnh 7 giây, không có âm thanh. Phụ đề đã nằm trong hình. Chỉ cần file SRT nếu muốn nhập lời dẫn vào công cụ dựng.

| Mốc | Nội dung |
|---|---|
| 0:00–0:14 | Nêu bài toán và kết nối ví giữ quỹ |
| 0:14–0:28 | Tạo khoản đầu với hạn 06:31 UTC |
| 0:28–0:56 | Tạo khoản thứ hai, xem điều kiện và gửi giao dịch |
| 0:56–1:31 | Đổi tài khoản, nhận trước hạn, mở bằng chứng |
| 1:31–1:59 | Quay lại khoản đầu, ký thu hồi sau hạn |
| 1:59–2:13 | Đối soát 20 XLM trên dashboard, lọc theo trạng thái và giới thiệu CSV |
| 2:13–2:41 | Nhập CSV, ký một lần cho hai người, tải biên nhận và xem kết quả [lô 17,5 XLM](evidence/batch-testnet.json) |
| 2:41–2:48 | Hướng dẫn tái hiện từ repo |

## Kịch bản dự phòng nếu quay lại liên tục

Dự kiến dùng lời dẫn hoặc caption tiếng Anh để giám khảo theo dõi. Chuẩn bị hai ví Freighter testnet đã có XLM, link tra cứu của khoản sẽ hết hạn và các tab tra giao dịch. Dùng địa chỉ ví demo và dữ liệu giả lập cho bối cảnh workshop, với giao dịch thật trên Stellar testnet.

| Thời lượng | Màn hình | Lời dẫn gợi ý |
|---|---|---|
| **0:00–0:20** | Mở app và chỉ hai vai trò. | “A workshop organizer has approved travel stipends. They want attendees to collect by a deadline and recover any unclaimed funds afterward.” |
| **0:20–0:55** | Trong vai giữ quỹ, nhập ví nhận, `10 XLM` và hạn. Ký trong Freighter. Sau khi xác nhận, hiện Testnet, hash tạo và link tra cứu. | “The organizer locks 10 testnet XLM for this attendee. Stellar sets who can claim the funds on each side of the deadline.” |
| **0:55–1:30** | Mở cùng link ở ví người nhận, ký nhận, tải lại trang. Hiện `Claimed` và hash nhận. | “The attendee opens the same link and signs the claim. The receipt can be checked from another browser.” |
| **1:30–2:05** | Chuyển sang một khoản khác đã tới hạn lúc quay. Cho thấy hạn, trạng thái chưa nhận và ví giữ quỹ ký thu hồi. Hiện `Reclaimed` và hash thu hồi. | “This second stipend expired without being claimed. The organizer signs a transaction to recover the unused funds.” |
| **2:05–2:35** | Mở Explorer hoặc Horizon testnet. Đối chiếu balance ID, hash và ví thực hiện. Kết ở repo và mục `How to run`. | “The repository includes both transaction trails and instructions to reproduce the flow with fresh testnet accounts.” |

Nếu cắt thời gian chờ ledger, chèn caption cho biết đoạn chờ đã được rút gọn. Giữ cảnh xác nhận giao dịch và trạng thái sau khi tải lại. Khoản nhận và khoản thu hồi phải có balance ID riêng. Không quay màn hình chứa khóa ví hoặc cụm từ khôi phục. Ngay trước khi đăng, kiểm tra rằng repo và video mở được khi đăng xuất, rồi đối chiếu hash xuất hiện trong video với bảng bằng chứng nộp bài.


## Chuẩn bị bản quay trên máy

Chạy `npm run dev`, mở app và dùng hai tài khoản Freighter riêng trên Testnet. Đầu tiên tạo khoản B với hạn cách khoảng 2 phút. Sau đó tạo khoản A có hạn dài hơn để nhận trước. Khi quay đến khoản B, bấm **Refresh** sau khi ledger đóng qua hạn rồi chọn **Reclaim as organizer**. Nút **Copy receipt link** sao chép đường dẫn của máy đang chạy app. Dùng cửa sổ khác trên cùng máy để kiểm tra. Hai link **Claimed** và **Reclaimed** có sẵn dùng để đối soát lịch sử, cả hai khoản đã kết thúc. Nếu dùng giao dịch mới trong video, lưu thêm hash của chính lần quay vào bảng bằng chứng.