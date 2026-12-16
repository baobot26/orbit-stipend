# Checklist nộp BUIDL

Mốc nộp nội bộ là **22/12/2026 20:00 UTC+7**. Hạn chính thức hiện là **30/12/2026 03:00 UTC+7**. Dùng countdown trên DoraHacks để kiểm tra thay đổi. [Trang sự kiện](https://dorahacks.io/hackathon/stellar-hacks-full-orbit) · [Thể lệ chính thức](https://dorahacks.io/hackathon/stellar-hacks-full-orbit/rules)

[Nội dung BUIDL tiếng Anh](SUBMISSION.md) · [Lô CSV](evidence/batch-testnet.json) · [Bốn giao dịch đơn trong video](evidence/video-testnet.json) · [Phụ đề](Orbit-Stipend.en.srt)

## Điều kiện nộp bài

- [x] DoraHacks hiển thị tài khoản đã đăng ký sự kiện ngày 16/12/2026.
- [ ] Kiểm tra thông tin cá nhân và điều kiện tại mục 3. Chỉ chọn `I Agree & Continue` sau khi đọc và đồng ý với thể lệ. Kiểm tra tên nhóm solo, giới hạn ký tự và định dạng link trong biểu mẫu.
- [x] Kiểm tra trang BUIDL khi đăng xuất. Có mô tả, repo, video, lô CSV và hash giao dịch Horizon. Thông tin liên hệ riêng không hiện trên trang.
- [x] Công khai repo GitHub, GitLab hoặc Bitbucket, gồm đầy đủ mã nguồn và giấy phép. Kiểm tra repo mở được khi đăng xuất.
- [x] README nêu người dùng, vấn đề và tính năng hoàn thành. Ghi rõ bất kỳ phần nào đang dở hoặc dùng dữ liệu mô phỏng.
- [x] README có mục `How to run`, phiên bản công cụ, lệnh cài, một lệnh khởi động demo, cách tạo ví testnet và biến cấu hình công khai nếu có. Chạy lại từ clone sạch.
- [x] Chạy luồng trên Stellar testnet thật. Điều kiện on-chain của BTC là **contract ID hoặc transaction hash**. Orbit Stipend dùng các hash tạo, nhận và thu hồi để giám khảo xác minh.
- [ ] Rà lịch sử commit và artifact của phần dự thi. Chỉ đưa vào phần chấm những gì thực hiện trong cửa sổ nhận bài. Kiểm tra quyền sử dụng mã và tài nguyên bên thứ ba. Giữ khóa ví, seed phrase và file chứa bí mật ngoài repo, video và bản ghi.
- [x] DoraHacks xác nhận đã nhận Orbit Stipend ở Default Track, trạng thái Under review. [Quản lý bài dự thi](https://dorahacks.io/hackathon/stellar-hacks-full-orbit/build). Danh sách bài thi được BTC đặt riêng tư.

Nguồn yêu cầu nộp bài và cách BTC kiểm tra. [Chi tiết sự kiện](https://dorahacks.io/hackathon/stellar-hacks-full-orbit/detail) · [Thể lệ chính thức, mục 4–5](https://dorahacks.io/hackathon/stellar-hacks-full-orbit/rules)

## Tài liệu đi kèm

- [x] Thêm link demo web nếu có, ưu tiên link tra cứu mẫu mở được công khai. Kiểm tra link trong cửa sổ ẩn danh. README có đường dẫn chạy local để giám khảo tái hiện.
- [x] Thêm link video quay sẵn 2–3 phút theo [dàn ý video](VIDEO-OUTLINE.md). Mở link khi đăng xuất để kiểm tra quyền xem. Video là phần bổ sung tự chọn theo thể lệ.
- [x] Lưu JSON công khai từ Horizon cho các giao dịch mẫu, kèm ngày chạy UTC và các hash có thể nhấp. Trước khi nộp, kiểm tra hash còn tra được. Nếu testnet đã reset, chạy lại kịch bản trong thời gian nhận bài và cập nhật link cùng bằng chứng. [Thông tin về Stellar testnet](https://developers.stellar.org/docs/networks)
- [ ] Nếu được thông báo có giải, hoàn tất xác minh danh tính qua Didit, địa chỉ Stellar do mình kiểm soát và giấy tờ được BTC yêu cầu trong 14 ngày kể từ thông báo. [Thể lệ chính thức, mục 7](https://dorahacks.io/hackathon/stellar-hacks-full-orbit/rules)

## Thông tin để điền khi nộp

| Mục | Giá trị |
|---|---|
| Repo công khai | [baobot26/orbit-stipend](https://github.com/baobot26/orbit-stipend) |
| Commit mã đã kiểm tra | [8bdd898](https://github.com/baobot26/orbit-stipend/commit/8bdd898e8ccddcf7c40cb6950017f0c263fc2a8d) · [Deploy thành công](https://github.com/baobot26/orbit-stipend/actions/runs/49745858023) ngày 16/12. Ghi SHA cuối khi nộp. |
| Link `How to run` | [README](README.md#how-to-run) |
| Demo web nếu có | [GitHub Pages](https://baobot26.github.io/orbit-stipend/) |
| Video demo | [Xem video 2:48](https://baobot26.github.io/orbit-stipend/demo.html) |
| BUIDL trên DoraHacks | [Orbit Stipend #54925](https://dorahacks.io/build/54925) · Đang chờ xét duyệt |

Ưu tiên [lô CSV trong video từ 02:13](https://baobot26.github.io/orbit-stipend/#batch/c5f2db410ed692575606155df888ebc61e4112267768669711fa85fecd5a07b0). Một giao dịch tạo 17,5 XLM, người nhận lấy 10 XLM và chủ quỹ thu hồi 7,5 XLM. [Dashboard mặc định](https://baobot26.github.io/orbit-stipend/#dashboard) dùng ví khác với hai khoản riêng tổng 20 XLM. Đã đối chiếu cả ba giao dịch của lô CSV với Horizon ngày 16/12/2026.

Bảng dưới đây ghi lần thử CLI ngày 14/12. Khi nộp video, dùng các hash ngày 16/12 trong [bằng chứng video](evidence/video-testnet.json). Bằng chứng chi tiết cần có mạng `Stellar Testnet`, số XLM, địa chỉ ví công khai, hạn UTC, thời điểm đóng ledger của từng giao dịch, và số ledger. Kiểm tra hash qua `https://horizon-testnet.stellar.org/transactions/<hash>` hoặc explorer testnet.

| Trường hợp | Balance ID | Hash tạo | Hash kết thúc |
|---|---|---|---|
| Người nhận lấy khoản trước hạn | [0000000079759bbc9590fc54bcccb8cdf4f59d3027c99959e477e600ca726ac4a1531a37](https://horizon-testnet.stellar.org/claimable_balances/0000000079759bbc9590fc54bcccb8cdf4f59d3027c99959e477e600ca726ac4a1531a37/operations) | [d0bb21ae434a…](https://horizon-testnet.stellar.org/transactions/d0bb21ae434af1b6b023469849b00083cced48fd8ee32c6486db6735403f7a7a) | [58bb458ff075…](https://horizon-testnet.stellar.org/transactions/58bb458ff07548cdaef41852dff50a8cc423ea50ccc6f4b2aec08519130cc4fd) |
| Người giữ quỹ thu hồi sau hạn | [0000000026f94715df4fe1bda538dd8a3f7c886e39b2898cd91e5e996a4917253e2f2216](https://horizon-testnet.stellar.org/claimable_balances/0000000026f94715df4fe1bda538dd8a3f7c886e39b2898cd91e5e996a4917253e2f2216/operations) | [f21b537de198…](https://horizon-testnet.stellar.org/transactions/f21b537de198f772197cd961f3e13133b6de78da411347c4774794049bf4dc2b) | [bf83e70fccf5…](https://horizon-testnet.stellar.org/transactions/bf83e70fccf5580ad9ee1c56ac156d6d6301d986a2366ad255f8dd6def1ee8b9) |

[Bằng chứng và ba giao dịch bị từ chối](evidence/README.md)
