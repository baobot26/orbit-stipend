# Orbit Stipend

Workspace chuẩn bị cho Stellar Hacks: Full Orbit. Tên dự án, phạm vi và hướng dẫn chạy bên dưới là bản dự thảo ngày 12/12/2026. Việc triển khai bắt đầu khi DoraHacks mở nhận bài.

## Lịch và thể lệ đã xác minh

| Mốc | UTC | Việt Nam (UTC+7) |
|---|---|---|
| Mở đăng ký trước | 10/12/2026 16:00 | 10/12/2026 23:00 |
| Mở nộp bài | 14/12/2026 16:00 | 14/12/2026 23:00 |
| Hạn nộp | 29/12/2026 20:00 | 30/12/2026 03:00 |

Đối chiếu ngày 12/12/2026. Các mốc trùng với radar. Countdown trên DoraHacks là đồng hồ chính thức. BTC chỉ chấm phần làm trong cửa sổ nhận bài và xem trạng thái repo tại hạn nộp. [Trang sự kiện](https://dorahacks.io/hackathon/stellar-hacks-full-orbit) · [Thể lệ chính thức, mục 2 và 4](https://dorahacks.io/hackathon/stellar-hacks-full-orbit/rules)

Thi online, cho phép cá nhân đủ điều kiện tham gia. Đăng ký và nộp BUIDL trên DoraHacks. Bài nộp cần repo mã nguồn mở công khai, sản phẩm chạy trên Stellar testnet hoặc mainnet với contract ID hoặc transaction hash, và hướng dẫn chạy rõ ràng hoặc link ứng dụng. Video demo là tùy chọn. BTC cho phép tự chọn chủ đề và công nghệ. [Chi tiết sự kiện](https://dorahacks.io/hackathon/stellar-hacks-full-orbit/detail) · [Thể lệ chính thức, mục 3 và 4](https://dorahacks.io/hackathon/stellar-hacks-full-orbit/rules)

Thí sinh cần đủ 18 tuổi và đủ tuổi thành niên nơi cư trú, đồng thời đáp ứng các điều kiện về khu vực, danh sách hạn chế, quy định sở tại và xung đột lợi ích. Mỗi dự án nhận tối đa một giải. Người đoạt giải solo tự hoàn tất xác minh và chỉ định địa chỉ Stellar do mình kiểm soát. [Thể lệ chính thức, mục 3–4 và 7](https://dorahacks.io/hackathon/stellar-hacks-full-orbit/rules)

Điểm chấm gồm sản phẩm hoạt động 30, đổi mới 25, phù hợp thị trường 25 và chất lượng mã 20. Khi hòa, điểm sản phẩm hoạt động quyết định thứ hạng. Quỹ giải 10.000 USD trả bằng XLM cho tối đa 10 dự án. [Thể lệ chính thức, mục 5–6](https://dorahacks.io/hackathon/stellar-hacks-full-orbit/rules)

## Ba ý tưởng cho một người build

| Ý tưởng | Giá trị cho người dùng | Lý do dùng Stellar | Độ khó trên testnet | Bằng chứng trong video |
|---|---|---|---|---|
| **Orbit Stipend** | Nhóm tổ chức workshop giữ sẵn trợ cấp đi lại cho từng người. Người nhận có hạn nhận và ban tổ chức thu hồi khoản bỏ ngỏ. | Claimable Balance giữ XLM với hai điều kiện thời gian bổ sung. Ledger quyết định ví nào có quyền nhận ở từng thời điểm. | **Thấp–vừa.** Hai ví, XLM testnet, hai loại operation và một trang tra cứu. Cần kiểm tra biên thời gian và lịch sử sau khi khoản được nhận. | **Rất rõ.** Một khoản được nhận đúng hạn, một khoản khác được thu hồi sau hạn. Cả hai có hash đối chiếu. |
| **Split Receipt** | Nhóm làm sự kiện chia một khoản chi cho ba cộng tác viên và đối soát bằng một biên nhận. | Stellar gộp ba Payment operations trong một transaction để cả nhóm kiểm tra cùng một hash. Các khoản chi cùng thành công hoặc cùng thất bại. | **Thấp.** Ba tài khoản nhận được cấp XLM testnet, một lần ký và một lần đọc operations. | **Rõ.** Mở một giao dịch và thấy ba khoản chi. Điểm khác biệt sản phẩm phụ thuộc trải nghiệm đối soát. |
| **Milestone Release** | Freelancer thấy khách đã khóa tiền trước khi bắt đầu và nhận tiền sau khi khách duyệt mốc bàn giao. | Soroban có thể giữ XLM và ràng buộc quyền giải ngân theo trạng thái và chữ ký. | **Vừa–cao.** Cần contract Rust, deploy, xử lý quyền ký và kiểm thử giải ngân một lần. | **Rõ nếu chạy ổn.** Cho thấy khóa tiền, khách ký duyệt, freelancer nhận tiền và đối chiếu contract ID cùng hai giao dịch. |

Tham chiếu kỹ thuật cho ba phương án. [Claimable Balances](https://developers.stellar.org/docs/build/guides/transactions/claimable-balances) · [Giao dịch chứa nhiều operations](https://quest.stellar.org/learn/series/1/quest/1) · [Ví dụ khóa token bằng Soroban](https://developers.stellar.org/docs/build/smart-contracts/example-contracts/timelock)

**Chọn Orbit Stipend.** Nhóm tổ chức có một việc cụ thể cần làm sau workshop là thu hồi ngân sách chưa được nhận. Cặp điều kiện thời gian cho thấy Stellar trực tiếp thực thi quy tắc đó. Link tra cứu dùng chung cho người nhận, người giữ quỹ và giám khảo là điểm khác biệt của sản phẩm. Chức năng Claimable Balance là tính năng có sẵn của Stellar. [Tài liệu Claimable Balances](https://developers.stellar.org/docs/build/guides/transactions/claimable-balances)

## MVP

**Người dùng đầu tiên** là người giữ quỹ của một workshop nhỏ đã có địa chỉ Stellar của người được duyệt trợ cấp đi lại. MVP xử lý từng khoản bằng XLM trên Stellar testnet. Dự kiến dùng TypeScript, Vite, Stellar JavaScript SDK, Freighter và Horizon. Giao diện tĩnh gọi Horizon trực tiếp và ví ký giao dịch. Testnet cấp XLM qua Friendbot. [Mạng Stellar và Friendbot](https://developers.stellar.org/docs/networks) · [Tích hợp Freighter](https://github.com/stellar/freighter-developer-docs)

**Luồng chính.** Người giữ quỹ kết nối ví testnet, nhập địa chỉ người nhận, số XLM và hạn nhận, rồi ký giao dịch tạo khoản. App cung cấp link tra cứu để gửi cho người nhận. Người nhận mở link, kiểm tra số tiền và hạn, rồi ký nhận bằng đúng ví trước hạn. Sau khi giao dịch được xác nhận, cả hai có thể mở lại link để xem trạng thái và hash.

**Nhánh hết hạn của cùng luồng.** Nếu khoản còn mở khi hết hạn, người giữ quỹ mở chính link đó và ký giao dịch thu hồi. Người nhận đủ điều kiện khi ledger đóng trước mốc hạn. Người giữ quỹ đủ điều kiện từ mốc hạn trở đi. Cả hai điều kiện dùng cùng một timestamp UTC. Việc thu hồi cần chữ ký của ví giữ quỹ. [Tài liệu điều kiện theo thời gian](https://developers.stellar.org/docs/build/guides/transactions/claimable-balances)

Mỗi khoản dùng một `Create Claimable Balance` và tối đa một lần `Claim Claimable Balance` thành công. Ví giữ quỹ cần đủ XLM cho khoản trợ cấp, phí và reserve của hai claimant. Link chỉ chứa định danh công khai của khoản. Trang đọc giao dịch tạo, điều kiện nhận và lịch sử operations từ Horizon, kể cả khi balance entry đã bị xóa sau khi claim. Trang chỉ báo đã nhận hoặc đã thu hồi khi đọc được operation thành công tương ứng. Phạm vi MVP dừng ở một khoản, hai vai trò và một trang tra cứu trên testnet. [Reserve của Claimable Balance](https://developers.stellar.org/docs/build/guides/transactions/claimable-balances) · [Horizon, operations theo balance ID](https://developers.stellar.org/docs/data/apis/horizon/api-reference/cb-retrieve-related-operations)

## Tiêu chí hoàn thành

- [ ] Từ clone sạch, người khác làm theo `How to run` để mở app và chạy demo bằng hai ví Freighter testnet mới được cấp XLM qua Friendbot. Dùng bản Node và lockfile được ghi trong README.
- [ ] Ví giữ quỹ tạo `10 XLM` testnet cho ví nhận. Horizon xác nhận giao dịch, đúng số tiền, hai địa chỉ và cùng một mốc hạn cho hai điều kiện. App hiện link tra cứu và hash tạo.
- [ ] Ví nhận ký nhận trước hạn. Horizon trả về operation thành công cho đúng balance ID và đúng ví nhận. Mở link trong phiên trình duyệt khác vẫn xem được trạng thái `Đã nhận` và hash.
- [ ] Một khoản thử thứ hai cùng loại được tạo cho cùng ví. Kiểm tra trên testnet rằng ví giữ quỹ bị từ chối nếu thu hồi sớm và ví nhận bị từ chối nếu nhận muộn. Ví giữ quỹ thu hồi thành công sau hạn. Link hiện `Đã thu hồi` cùng hash tương ứng.
- [ ] Thử nhận lại một khoản đã kết thúc và xác nhận mạng từ chối lần lấy thứ hai. App báo rõ khi ví ở sai mạng hoặc người dùng hủy ký. Nếu lịch sử chưa đọc được, trang hiển thị trạng thái chưa xác minh.
- [ ] Repo công khai có bằng chứng của hai khoản. Ghi mạng, balance ID, hash tạo và hash kết thúc, số XLM, mốc hạn, ledger và thời gian xác nhận. Đối chiếu bằng Horizon hoặc explorer testnet từ phiên sạch.

## How to run

Hướng dẫn dự kiến để hoàn thiện sau khi có mã. Chốt phiên bản Node được kiểm thử, URL app và các lệnh dưới đây sau khi chạy từ clone sạch.

1. Clone repo và chạy `npm ci`.
2. Cài tiện ích Freighter trên trình duyệt desktop. Tạo hai tài khoản demo, chọn Testnet và cấp XLM testnet cho cả hai qua Friendbot. Link tra cứu chỉ cần trình duyệt. Các thao tác ký cần Freighter.
3. Chạy `npm run dev`, mở URL do Vite in ra và làm theo luồng chính. Ghi trong README mọi biến cấu hình công khai nếu phát sinh.
4. Chạy `npm run demo:testnet` để tái hiện luồng từ terminal bằng tài khoản testnet tạm. Lệnh dự kiến in hash và balance ID để đối chiếu độc lập.

Repo công khai, demo, video và bằng chứng giao dịch sẽ được điền trong [checklist nộp bài](SUBMISSION-CHECKLIST.md) khi có kết quả. Xem [kế hoạch build](BUILD-PLAN.md) và [dàn ý video](VIDEO-OUTLINE.md).
