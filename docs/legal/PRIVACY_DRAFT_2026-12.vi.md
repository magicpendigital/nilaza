# Chính sách quyền riêng tư: bản nháp thay đổi tháng 12/2026

**Bản nháp — chưa công bố; chờ luật sư.**

Tài liệu này chỉ liệt kê **các thay đổi đề xuất** so với [privacy.md](../../apps/web/src/content/legal/vi/privacy.md) (cập nhật 28/11/2026). Trang công khai **không bị sửa** cho tới khi Owner duyệt công bố. Bản tiếng Anh cùng nội dung: [PRIVACY_DRAFT_2026-12.en.md](PRIVACY_DRAFT_2026-12.en.md). Đây không phải tư vấn pháp lý; mọi câu chữ phụ thuộc câu trả lời của luật sư ([bộ câu hỏi](LAWYER_QUESTION_PACKET.vi.md)). Chỗ trong ngoặc vuông là điều chưa quyết.

Các thay đổi chỉ có hiệu lực khi tính năng tương ứng thật sự bật. Chính sách không được nói trước điều app chưa làm: mỗi khối dưới đây đi cùng một lô triển khai riêng, và chỉ công bố khi lô đó đã chạy.

---

## 1. Mục "Danh sách chờ", đoạn thứ hai (dòng 21): câu về marketing

**Hiện tại**

> Email dùng cho thông tin ra mắt và cơ hội trải nghiệm sớm theo consent của bạn. Việc gửi xác nhận/cập nhật là bước riêng; không tự đăng ký marketing từ tài khoản ứng dụng. Khi chiến dịch hoạt động, email cập nhật sẽ có cách hủy nhận tin và các trạng thái hủy/bounce/complaint được giữ. Raw email và nội dung biểu mẫu không được đưa vào sự kiện analytics.

**Đề xuất** (chỉ đổi câu "không tự đăng ký marketing từ tài khoản ứng dụng"; các câu còn lại giữ, nhưng thay các từ tiếng Anh "consent", "bounce", "complaint", "raw email" bằng tiếng Việt khi công bố)

> Email dùng cho thông tin ra mắt và cơ hội trải nghiệm sớm theo sự đồng ý của bạn. Việc gửi xác nhận/cập nhật là bước riêng. Tài khoản ứng dụng không tự được thêm vào email quảng cáo: chỉ khi bạn trả lời "Có" cho câu hỏi về email quảng cáo (xem mục "Email quảng cáo cho người dùng ứng dụng" bên dưới), Nilaza mới gửi. Khi chiến dịch hoạt động, email cập nhật sẽ có cách hủy nhận tin, và các trạng thái hủy, thư không gửi được, báo thư rác được giữ. Địa chỉ email và nội dung biểu mẫu không được đưa vào sự kiện thống kê.

**Lý do:** giữ nguyên ý (không tự đăng ký), thêm đường dẫn tới cách đăng ký hợp lệ. Nếu luật sư cho phép mặc định kèm từ chối ở Việt Nam, câu này phải viết lại.

---

## 2. Mục mới: "Email quảng cáo cho người dùng ứng dụng"

**Hiện tại:** chưa có.

**Đề xuất**

> Khi đăng ký tài khoản, Nilaza hỏi bạn một câu riêng: bạn có muốn nhận email quảng cáo (bài học một phút, nhịp tuần, tin sản phẩm) hay không. Bạn phải chọn "Có" hoặc "Không"; không có lựa chọn nào được chọn sẵn. Chọn "Không" vẫn dùng đầy đủ Nilaza.
> - **Nhãn và hủy nhận:** email quảng cáo gửi tới người dùng ở Việt Nam có nhãn [QC] và nút hủy nhận bằng một chạm. Việc hủy có hiệu lực ngay.
> - **Đổi ý:** bạn đổi câu trả lời lúc nào cũng được trong Cài đặt. Nilaza có thể hỏi lại một lần vào lúc bạn vừa nhận được giá trị từ app; nếu bạn đã chọn "Không", Nilaza không hỏi lần thứ ba.
> - **Số lượng:** tối đa [số] email quảng cáo mỗi tuần [Owner quyết].
> - **Không phải quảng cáo:** email về tài khoản, bảo mật, biên nhận thanh toán và thay đổi điều khoản vẫn được gửi dù bạn chọn "Không".

---

## 3. Mục mới: "Hộp thư trong ứng dụng"

**Hiện tại:** chưa có.

**Đề xuất**

> Nilaza gửi cho mọi tài khoản một hộp thư ngay trong ứng dụng: lời chào mừng, các bài đọc ngắn, hướng dẫn dùng tính năng và nhắc nhẹ do bạn đặt. Hộp thư này là một phần của dịch vụ nên được bật sẵn và không cần bạn chọn "Có" ở câu hỏi về email quảng cáo. Bạn tắt được từng loại trong Cài đặt. Hộp thư chỉ nằm trong ứng dụng; nội dung không gửi ra ngoài email nếu bạn chưa đồng ý nhận email.

---

## 4. Mục mới: "Bằng chứng đồng ý chúng tôi giữ"

**Hiện tại:** mục "Danh sách chờ" chỉ nói Nilaza lưu "thời điểm/phiên bản consent" của biểu mẫu web.

**Đề xuất**

> Mỗi lần bạn trả lời câu hỏi về email quảng cáo, đổi ý hoặc hủy nhận, Nilaza ghi một dòng lịch sử gồm: câu trả lời (Có hoặc Không), thời điểm, phiên bản câu chữ bạn đã thấy, nơi bạn trả lời (ví dụ màn đăng ký hay Cài đặt), ngôn ngữ. Dòng lịch sử không sửa được; nếu bạn đổi ý, Nilaza thêm một dòng mới. Mục đích: chứng minh bạn đã đồng ý hay đã rút lại, và không gửi email cho người đã từ chối.
> - **Thời hạn lưu:** [thời hạn, chờ luật sư và Owner quyết].
> - **Khi bạn xóa tài khoản:** [chờ luật sư: lịch sử đồng ý bị xóa cùng tài khoản, hoặc phần tối thiểu được giữ bao lâu và gồm những gì].

---

## 5. Mục mới: "Sự kiện sử dụng, không kèm nội dung"

**Hiện tại:** chưa có đoạn nào về sự kiện sử dụng của ứng dụng. (Mục "Danh sách chờ" chỉ nói địa chỉ email và nội dung biểu mẫu không được đưa vào sự kiện thống kê.)

**Đề xuất** (chỉ công bố khi luật sư đã trả lời câu hỏi (b) và app bắt đầu gửi sự kiện)

> Ứng dụng gửi cho Nilaza các sự kiện sử dụng rất ngắn để biết tính năng nào được dùng và chỗ nào người dùng bỏ dở, ví dụ "đã mở màn Tarot" hay "đã hoàn tất hướng dẫn đầu tiên". Mỗi sự kiện chỉ gồm tên sự kiện và vài giá trị rút gọn (mã tính năng, mã màn hình, ngôn ngữ, phiên bản app), kèm một mã cài đặt ẩn danh. Khi bạn đã đăng nhập, máy chủ gắn sự kiện với tài khoản của bạn; mã tài khoản không nằm trong sự kiện do ứng dụng gửi.
> - **Không bao giờ có trong sự kiện:** chữ bạn gõ (câu hỏi, nhật ký, trò chuyện, từ tìm kiếm), ngày giờ nơi sinh, họ tên, email, số điện thoại, thông tin về người khác, lá bài bạn rút, các con số đã tính, nội dung do AI viết, vị trí chính xác, mã quảng cáo.
> - **Dùng để:** cải thiện ứng dụng, và gửi nhắc hoặc gợi ý phù hợp theo việc bạn đã làm (ví dụ nhắc viết nhật ký nếu bạn đã viết nhiều ngày liền), không phải đọc nội dung của bạn.
> - **Đồng ý và tắt:** [chờ luật sư: cách xin đồng ý, nơi tắt trong Cài đặt].
> - **Thời hạn lưu:** [thời hạn, chờ luật sư và Owner quyết]. Khi bạn xóa tài khoản, các sự kiện gắn với tài khoản bị xóa.

---

## 6. Mục mới: "Nhân viên Nilaza xem dữ liệu của bạn khi nào"

**Hiện tại:** chính sách chưa nói nhân sự Nilaza có thể xem gì.

**Đề xuất**

> Một số ít nhân viên được Nilaza cấp quyền quản trị. Quyền này chia hai mức:
> - **Thông tin tài khoản và cách dùng:** email, trạng thái gói và giao dịch, các tính năng bạn đã dùng, thư đã gửi cho bạn. Mỗi lần xem một hồ sơ đều được ghi lại: ai xem, lúc nào, xem phần nào.
> - **Nội dung riêng tư của bạn** (chữ trong Nhật ký, cuộc trò chuyện, câu hỏi Tarot, ngày giờ nơi sinh và thông tin bạn nhập về người khác): nhân viên **không** xem trong công việc hằng ngày. Chỉ mở từng trường hợp khi có lý do cụ thể: bạn nhờ hỗ trợ, nghi ngờ lạm dụng, hoặc có yêu cầu pháp lý. Mỗi lần mở phải ghi lý do trước, chỉ mở trong thời gian ngắn, và được lưu vết. Nhật ký truy cập không chứa nội dung bạn viết.
> - Một số dữ liệu (ví dụ báo cáo Bản đồ số đã lưu) nằm trên điện thoại của bạn và nhân viên không xem được.
> - **Thời hạn lưu nhật ký truy cập:** [thời hạn, chờ luật sư và Owner quyết]. Khi bạn xóa tài khoản, nhật ký chỉ giữ mã băm không đọc ngược ra bạn là ai.

**Ghi chú:** đây là cách "A" Owner chọn ngày 29/11/2026. Nếu luật sư yêu cầu thêm quy định phân quyền, quy trình hoặc biện pháp bảo mật cho dữ liệu nhạy cảm (Nghị định 356/2025, Điều 4), các điều đó thêm vào khối này.

---

## 7. Mục "Xóa tài khoản": hệ quả của các thay đổi trên

Chỉ thay đổi nếu các khối 4, 5, 6 được công bố; câu chữ cuối chờ luật sư.

**Hiện tại:** mục này nói Nilaza xóa trạng thái gói và yêu cầu RevenueCat xóa hồ sơ; trang [Xóa tài khoản và dữ liệu](/vi/account-deletion) liệt kê dữ liệu bị xóa và dữ liệu được giữ.

**Đề xuất:** thêm vào danh sách "Dữ liệu bị xóa" của trang đó: câu trả lời về email quảng cáo và hộp thư trong app, sự kiện sử dụng gắn với tài khoản; thêm vào "Dữ liệu được giữ lại": [phần tối thiểu của lịch sử đồng ý và của nhật ký truy cập, nếu luật sư xác nhận phải giữ; mô tả đúng phần nào, bao lâu].

---

## Ghi chú về ngày cập nhật

Khi công bố, đổi `updatedAt` của `privacy.md` ở cả hai ngôn ngữ trong cùng một lần sửa, và cập nhật khai báo An toàn dữ liệu trên Google Play (việc của Owner).
