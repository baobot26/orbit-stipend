# Checklist nộp BUIDL

Mốc nộp nội bộ là **22/12/2026 20:00 UTC+7**. Hạn chính thức hiện là **30/12/2026 03:00 UTC+7**. Dùng countdown trên DoraHacks để kiểm tra thay đổi. [Trang sự kiện](https://dorahacks.io/hackathon/stellar-hacks-full-orbit) · [Thể lệ chính thức](https://dorahacks.io/hackathon/stellar-hacks-full-orbit/rules)

## Điều kiện nộp bài

- [ ] Đăng ký solo trên DoraHacks và rà điều kiện tham gia tại mục 3 của thể lệ. Mở form Submit Build cho đúng sự kiện.
- [ ] Công khai repo GitHub, GitLab hoặc Bitbucket, gồm đầy đủ mã nguồn và giấy phép. Kiểm tra repo mở được khi đăng xuất.
- [ ] README nêu người dùng, vấn đề và tính năng hoàn thành. Ghi rõ bất kỳ phần nào đang dở hoặc dùng dữ liệu mô phỏng.
- [ ] README có mục `How to run`, phiên bản công cụ, lệnh cài, một lệnh khởi động demo, cách tạo ví testnet và biến cấu hình công khai nếu có. Chạy lại từ clone sạch.
- [ ] Chạy luồng trên Stellar testnet thật. Điều kiện on-chain của BTC là **contract ID hoặc transaction hash**. Orbit Stipend dùng các hash tạo, nhận và thu hồi để giám khảo xác minh.
- [ ] Rà lịch sử commit và artifact của phần dự thi. Chỉ đưa vào phần chấm những gì thực hiện trong cửa sổ nhận bài. Kiểm tra quyền sử dụng mã và tài nguyên bên thứ ba. Giữ khóa ví, seed phrase và file chứa bí mật ngoài repo, video và bản ghi.
- [ ] Nộp BUIDL trước hạn và mở lại hồ sơ để xác nhận repo, mô tả và bằng chứng hiển thị đúng. Lưu URL BUIDL và commit SHA đã kiểm chứng.

Nguồn yêu cầu nộp bài và cách BTC kiểm tra. [Chi tiết sự kiện](https://dorahacks.io/hackathon/stellar-hacks-full-orbit/detail) · [Thể lệ chính thức, mục 4–5](https://dorahacks.io/hackathon/stellar-hacks-full-orbit/rules)

## Tài liệu đi kèm

- [ ] Thêm link demo web nếu có, ưu tiên link tra cứu mẫu mở được công khai. Kiểm tra link trong cửa sổ ẩn danh. README có đường dẫn chạy local để giám khảo tái hiện.
- [ ] Thêm link video quay sẵn 2–3 phút theo [dàn ý video](VIDEO-OUTLINE.md). Mở link khi đăng xuất để kiểm tra quyền xem. Video là phần bổ sung tự chọn theo thể lệ.
- [ ] Lưu JSON công khai từ Horizon cho các giao dịch mẫu, kèm ngày chạy UTC và các hash có thể nhấp. Trước khi nộp, kiểm tra hash còn tra được. Nếu testnet đã reset, chạy lại kịch bản trong thời gian nhận bài và cập nhật link cùng bằng chứng. [Thông tin về Stellar testnet](https://developers.stellar.org/docs/networks)
- [ ] Nếu được thông báo có giải, hoàn tất xác minh danh tính qua Didit, địa chỉ Stellar do mình kiểm soát và giấy tờ được BTC yêu cầu trong 14 ngày kể từ thông báo. [Thể lệ chính thức, mục 7](https://dorahacks.io/hackathon/stellar-hacks-full-orbit/rules)

## Thông tin để điền khi nộp

| Mục | Giá trị |
|---|---|
| Repo công khai | Chờ triển khai |
| Commit SHA đã kiểm tra | Chờ triển khai |
| Link `How to run` | Chờ repo công khai |
| Demo web nếu có | Chờ triển khai |
| Video demo | Chờ quay |
| BUIDL trên DoraHacks | Chờ nộp |

Điền một hàng cho mỗi khoản với URL giao dịch. Bằng chứng chi tiết cần có mạng `Stellar Testnet`, số XLM, địa chỉ ví công khai, hạn UTC, thời điểm đóng ledger của từng giao dịch, và số ledger. Kiểm tra hash qua `https://horizon-testnet.stellar.org/transactions/<hash>` hoặc explorer testnet.

| Trường hợp | Balance ID | Hash tạo | Hash kết thúc |
|---|---|---|---|
| Người nhận lấy khoản trước hạn | Chờ giao dịch | Chờ giao dịch | Chờ hash nhận |
| Người giữ quỹ thu hồi sau hạn | Chờ giao dịch | Chờ giao dịch | Chờ hash thu hồi |
| Ng??i nh?n l?y kho?n tr??c h?n | [0000000079759bbc9590fc54bcccb8cdf4f59d3027c99959e477e600ca726ac4a1531a37](https://horizon-testnet.stellar.org/claimable_balances/0000000079759bbc9590fc54bcccb8cdf4f59d3027c99959e477e600ca726ac4a1531a37/operations) | [d0bb21ae434a?](https://horizon-testnet.stellar.org/transactions/d0bb21ae434af1b6b023469849b00083cced48fd8ee32c6486db6735403f7a7a) | [58bb458ff075?](https://horizon-testnet.stellar.org/transactions/58bb458ff07548cdaef41852dff50a8cc423ea50ccc6f4b2aec08519130cc4fd) |
| Ng??i gi? qu? thu h?i sau h?n | [0000000026f94715df4fe1bda538dd8a3f7c886e39b2898cd91e5e996a4917253e2f2216](https://horizon-testnet.stellar.org/claimable_balances/0000000026f94715df4fe1bda538dd8a3f7c886e39b2898cd91e5e996a4917253e2f2216/operations) | [f21b537de198?](https://horizon-testnet.stellar.org/transactions/f21b537de198f772197cd961f3e13133b6de78da411347c4774794049bf4dc2b) | [bf83e70fccf5?](https://horizon-testnet.stellar.org/transactions/bf83e70fccf5580ad9ee1c56ac156d6d6301d986a2366ad255f8dd6def1ee8b9) |

[B?ng ch?ng v? ba giao d?ch b? t? ch?i](evidence/README.md)
