# Kế hoạch build 7 ngày

Ngày 1 là **15/12/2026** theo giờ Việt Nam. Có thể bắt đầu luồng testnet ngay sau khi countdown mở lúc **23:00 ngày 14/12**. Lịch dưới đây dùng giờ Việt Nam. [Lịch chính thức](https://dorahacks.io/hackathon/stellar-hacks-full-orbit)

| Ngày | Việc cần làm | Bằng chứng cuối ngày |
|---|---|---|
| **1 · 15/12** | Kiểm tra countdown, khởi tạo repo dự thi và lock toolchain. Viết luồng terminal nhỏ bằng Stellar SDK. Tạo hai ví testnet tạm, cấp XLM qua Friendbot, tạo khoản rồi nhận trước hạn. | Giao dịch tạo và nhận đều thành công trên testnet. Lưu balance ID, hash và ledger. |
| **2 · 16/12** | Hoàn thiện hai điều kiện thời gian và nhánh hết hạn. Thử sai vai trò, thu hồi sớm, nhận muộn và nhận lần hai. Lưu kết quả trả về của mạng. | Có giao dịch thu hồi thành công và kết quả từ chối có thể đối chiếu. CLI tái hiện được với ví mới. |
| **3 · 17/12** | Làm màn hình tạo khoản và trang tra cứu dùng chung. Kết nối Freighter và ký tạo/nhận/thu hồi. Kiểm tra mạng và địa chỉ ký khi người dùng đổi ví. | Hai ví thao tác được từ trình duyệt. Một link dùng được cho cả người giữ quỹ và người nhận. |
| **4 · 18/12** | Đọc trạng thái từ Horizon và kiểm tra link sau khi balance được claim. Xử lý ví chưa cấp XLM, hủy ký và phản hồi mạng chậm. Khi submit chưa rõ kết quả, tra hash trước khi tạo giao dịch thay thế. | Mở link trên phiên sạch vẫn xem đúng trạng thái và giao dịch. Lỗi ký và trạng thái chờ có thông báo rõ. |
| **5 · 19/12** | Viết `How to run` tiếng Anh dành cho giám khảo, chốt bản Node và lockfile, rồi thực hiện clone sạch trên PowerShell. Nếu tiếp cận được người từng giữ quỹ workshop, hỏi họ xử lý khoản chưa nhận ra sao và dùng phản hồi để chỉnh nhãn hoặc hướng dẫn. | Có kết quả clone sạch và bộ bằng chứng testnet. Ghi nhận phản hồi thực tế nếu thu được. |
| **6 · 20/12** | Chuẩn bị hai khoản demo, quay bản 2 phút 35 giây và dựng caption. Đưa demo web lên host tĩnh nếu luồng chính đã đạt các tiêu chí. | Bản video hoàn chỉnh, với hash khớp repo. Link web nếu có mở được khi đăng xuất. |
| **7 · 21/12** | Chạy lại checklist trên repo công khai, kiểm tra link video và hash. Hoàn thiện mô tả BUIDL, khóa phạm vi và ghi SHA kiểm tra. | Gói nộp sẵn sàng trước mốc nội bộ **22/12 lúc 20:00**. |

Nếu cần rút xuống **5 ngày**, gộp ngày 3–4 và ngày 6–7. Hoãn hosted demo nếu cần. Giữ luồng testnet, tra cứu hash, README clone sạch và video. Nếu Horizon chưa thấy giao dịch hoặc testnet tạm gián đoạn, giữ hash đã ký để tra lại trước khi gửi giao dịch thay thế. Sau mốc nộp nội bộ, dành thời gian còn lại để sửa lỗi tái hiện và cập nhật hồ sơ trước deadline.

Ưu tiên bằng chứng theo điểm chấm. Dành phần lớn thời lượng demo cho giao dịch thật và tra cứu độc lập. Trình bày link dùng chung và quyền thu hồi theo hạn để làm rõ góc sản phẩm. Khi mô tả nhu cầu của nhóm tổ chức, ghi rõ đâu là giả thuyết và đâu là phản hồi thực tế. Dùng clone sạch và các lần thử sai quyền để chứng minh chất lượng triển khai. [Tiêu chí chấm chính thức](https://dorahacks.io/hackathon/stellar-hacks-full-orbit/rules)
