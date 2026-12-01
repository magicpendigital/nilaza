# Chính sách quyền riêng tư: bản nháp thay đổi tháng 12/2026

**Bản nháp — chưa công bố; chờ luật sư.**

Tài liệu này chỉ liệt kê **các thay đổi đề xuất** so với [privacy.md](../../apps/web/src/content/legal/vi/privacy.md) (cập nhật 28/11/2026). Trang công khai **không bị sửa** cho tới khi Owner duyệt công bố. Bản tiếng Anh cùng nội dung: [PRIVACY_DRAFT_2026-12.en.md](PRIVACY_DRAFT_2026-12.en.md). Đây không phải tư vấn pháp lý; mọi câu chữ phụ thuộc câu trả lời của luật sư ([bộ câu hỏi](LAWYER_QUESTION_PACKET.vi.md)). Chỗ trong ngoặc vuông là điều chưa quyết hoặc chờ Owner điền; chỗ trong ngoặc nhọn {…} là giá trị sẽ thay vào khi công bố.

Các thay đổi chỉ có hiệu lực khi tính năng tương ứng thật sự bật. Chính sách không được nói trước điều ứng dụng chưa làm: mỗi khối dưới đây đi cùng một lô triển khai riêng, và chỉ công bố khi lô đó đã chạy và được kiểm chứng. Mọi cam kết kỹ thuật mới đang chỉ là thiết kế (hủy nhận tức thì, nhật ký truy cập, mở từng trường hợp, lịch sử chỉ thêm, dọn sự kiện theo hạn) đều mang điều kiện ngay bên cạnh: chỉ công bố khi cơ chế đó đã chạy và được kiểm chứng; nếu chưa, viết đúng hiện trạng.

---

## 1. Mục "Danh sách chờ", đoạn thứ hai (dòng 21): câu về marketing

**Hiện tại**

> Email dùng cho thông tin ra mắt và cơ hội trải nghiệm sớm theo consent của bạn. Việc gửi xác nhận/cập nhật là bước riêng; không tự đăng ký marketing từ tài khoản ứng dụng. Khi chiến dịch hoạt động, email cập nhật sẽ có cách hủy nhận tin và các trạng thái hủy/bounce/complaint được giữ. Raw email và nội dung biểu mẫu không được đưa vào sự kiện analytics.

**Đề xuất** (chỉ đổi câu "không tự đăng ký marketing từ tài khoản ứng dụng"; các câu còn lại giữ, nhưng thay các từ tiếng Anh "consent", "bounce", "complaint", "raw email", "analytics" bằng tiếng Việt khi công bố)

> Email dùng cho thông tin ra mắt và cơ hội trải nghiệm sớm theo sự đồng ý của bạn. Việc gửi xác nhận/cập nhật là bước riêng. Tài khoản ứng dụng không được tự động thêm vào danh sách email quảng cáo: Nilaza chỉ gửi khi bạn trả lời "Có" cho câu hỏi về email quảng cáo (xem mục "Email quảng cáo cho người dùng ứng dụng" bên dưới). Khi chiến dịch hoạt động, email cập nhật sẽ có cách hủy nhận tin, và các trạng thái hủy nhận, thư không gửi được và địa chỉ bị báo là thư rác được giữ lại. Địa chỉ email và nội dung biểu mẫu không được đưa vào sự kiện thống kê.

**Lý do:** giữ nguyên ý (không tự đăng ký), thêm đường dẫn tới cách đăng ký hợp lệ. Nếu luật sư cho phép mặc định kèm từ chối ở Việt Nam, câu này phải viết lại.

---

## 2. Mục mới: "Email quảng cáo cho người dùng ứng dụng"

*Ghi chú nội bộ (không công bố):* nhãn "[QC]" và giới hạn số thư: chờ luật sư xác nhận Nghị định 91/2020 bản gốc.

**Hiện tại:** chưa có.

**Đề xuất**

> Khi đăng ký tài khoản, Nilaza hỏi bạn một câu riêng: bạn có muốn nhận email quảng cáo (bài học một phút, nhịp tuần, tin về sản phẩm) hay không. Bạn phải chọn "Có" hoặc "Không"; không có lựa chọn nào được chọn sẵn. Chọn "Không" vẫn dùng đầy đủ Nilaza.
> - **Nhãn và hủy nhận:** email quảng cáo gửi tới người dùng ở Việt Nam có nhãn "[QC]" và nút hủy nhận bằng một chạm. Việc hủy áp dụng cho các email gửi sau đó {ngay lập tức / trong tối đa N ngày làm việc: ghi đúng con số hệ thống đạt được sau khi kiểm chứng}.
> - **Đổi ý:** bạn đổi câu trả lời bất cứ lúc nào trong Cài đặt. Nếu bạn chọn "Không", Nilaza có thể hỏi lại đúng một lần, vào lúc bạn vừa dùng xong một tính năng hữu ích; sau đó Nilaza sẽ không hỏi nữa. [chờ luật sư, câu (c)(2); nếu luật sư không chấp nhận thì bỏ việc hỏi lại]
> - **Số lượng:** tối đa [số] email quảng cáo mỗi tuần [Owner quyết].
> - **Không phải quảng cáo:** email về tài khoản, bảo mật và thay đổi điều khoản vẫn được gửi dù bạn chọn "Không" [cách phân loại chờ luật sư, câu (a)].

---

## 3. Mục mới: "Hộp thư trong ứng dụng"

**Hiện tại:** chưa có.

**Đề xuất**

> Nilaza cung cấp cho mọi tài khoản một hộp thư ngay trong ứng dụng: lời chào mừng, các bài đọc ngắn, hướng dẫn dùng tính năng và nhắc nhẹ do bạn đặt. Hộp thư này là một phần của dịch vụ nên được bật sẵn và không cần bạn chọn "Có" ở câu hỏi về email quảng cáo. Hộp thư {không chứa ưu đãi hay lời mời mua gói / có thể có thông báo về gói; loại này tắt được trong Cài đặt}. Bạn tắt được từng loại trong Cài đặt. Hộp thư chỉ nằm trong ứng dụng; nội dung không được gửi thêm qua email nếu bạn chưa đồng ý nhận email quảng cáo.

*Điều kiện công bố:* chọn một trong hai cách viết trong ngoặc nhọn trước khi công bố; chỉ công bố khi nút tắt từng loại đã chạy và được kiểm chứng.

---

## 4. Mục mới: "Bằng chứng đồng ý chúng tôi giữ"

**Hiện tại:** mục "Danh sách chờ" chỉ nói Nilaza lưu "thời điểm/phiên bản consent" của biểu mẫu web.

**Đề xuất**

> Mỗi lần bạn trả lời câu hỏi về email quảng cáo, đổi ý hoặc hủy nhận, Nilaza ghi một dòng lịch sử gồm: câu trả lời (Có hoặc Không), thời điểm, phiên bản câu chữ bạn đã thấy, nơi bạn trả lời (ví dụ màn hình đăng ký hay Cài đặt), ngôn ngữ. Dòng lịch sử chỉ được thêm, không có chức năng sửa; nếu bạn đổi ý, Nilaza thêm một dòng mới. Mục đích: chứng minh bạn đã đồng ý hay đã rút lại, và không bao giờ gửi email quảng cáo cho người đã từ chối.
> - **Thời hạn lưu:** [thời hạn, chờ luật sư và Owner quyết].
> - **Khi bạn xóa tài khoản:** [chờ luật sư: lịch sử đồng ý bị xóa cùng tài khoản, hoặc phần tối thiểu được giữ bao lâu và gồm những gì].

*Điều kiện công bố:* chỉ ghi "không thể chỉnh sửa" khi cơ chế chặn sửa (trigger) đã chạy và được kiểm chứng; cho tới lúc đó chỉ ghi "chỉ được thêm, không có chức năng sửa".

---

## 5. Mục mới: "Sự kiện sử dụng, không kèm nội dung"

**Hiện tại:** chưa có đoạn nào về sự kiện sử dụng của ứng dụng. (Mục "Danh sách chờ" chỉ nói địa chỉ email và nội dung biểu mẫu không được đưa vào sự kiện thống kê.)

**Đề xuất** (chỉ công bố khi luật sư đã trả lời câu hỏi (b) và ứng dụng bắt đầu gửi sự kiện)

> Ứng dụng gửi cho Nilaza các sự kiện sử dụng rất ngắn để biết tính năng nào được dùng và chỗ nào người dùng bỏ dở, ví dụ "đã mở màn hình Tarot" hay "đã hoàn tất hướng dẫn đầu tiên". Mỗi sự kiện chỉ gồm tên sự kiện và vài giá trị rút gọn (tính năng, màn hình, ngôn ngữ, phiên bản ứng dụng; với một số sự kiện có thêm nút bấm, biến thể, câu trả lời Có/Không và phiên bản câu chữ đồng ý), kèm một mã cài đặt ngẫu nhiên (không phải tên hay email; khi bạn đăng nhập, máy chủ gắn mã này với tài khoản). Mã tài khoản không nằm trong sự kiện do ứng dụng gửi.
> - **Không bao giờ có trong sự kiện:** chữ bạn gõ (câu hỏi, nhật ký, trò chuyện, từ tìm kiếm), ngày giờ nơi sinh, họ tên, email, số điện thoại, thông tin về người khác, lá bài bạn rút, các con số đã tính, nội dung do AI viết, vị trí chính xác, mã quảng cáo.
> - **Dùng để:**
>   - Cải thiện ứng dụng.
>   - Nhắc hoặc gợi ý phù hợp với việc bạn đã làm (ví dụ nhắc viết nhật ký nếu bạn đã viết nhiều ngày liền): chỉ khi bạn đồng ý, và bạn tắt được trong Cài đặt [chờ luật sư].
>   - Cả hai đều không đọc nội dung của bạn.
> - **Đồng ý và tắt:** [chờ luật sư: cách xin đồng ý, nơi tắt trong Cài đặt].
> - **Thời hạn lưu:** [thời hạn, chờ luật sư và Owner quyết]. Khi bạn xóa tài khoản, các sự kiện gắn với tài khoản và các sự kiện cùng mã cài đặt chưa gắn tài khoản bị xóa [chờ câu hỏi mở 3 của thiết kế dữ liệu; chỉ công bố khi hàm xóa đã được mở rộng và kiểm chứng].

---

## 6. Mục mới: "Nhân viên Nilaza xem dữ liệu của bạn khi nào"

**Điều kiện công bố:** chỉ công bố khi cơ chế mở từng trường hợp và nhật ký truy cập đã chạy và được kiểm chứng; nếu chưa, viết đúng hiện trạng.

**Hiện tại:** chính sách chưa nói nhân sự Nilaza có thể xem gì.

**Đề xuất**

> Một số ít nhân viên được Nilaza cấp quyền quản trị. Quyền này chia hai mức:
> - **Mức 1, thông tin tài khoản và cách dùng:** email, trạng thái gói và giao dịch, các tính năng bạn đã dùng, thư đã gửi cho bạn. Mỗi lần xem một hồ sơ đều được ghi lại: ai xem, lúc nào, xem phần nào.
> - **Mức 2, nội dung riêng tư của bạn** (chữ trong Nhật ký, cuộc trò chuyện, câu hỏi Tarot, ngày giờ nơi sinh và thông tin bạn nhập về người khác): nhân viên **không** xem trong công việc hằng ngày. Chỉ mở từng trường hợp khi có lý do cụ thể: bạn nhờ hỗ trợ, nghi ngờ lạm dụng (ví dụ báo cáo vi phạm, nghi gian lận thanh toán), hoặc có yêu cầu pháp lý. Mỗi lần mở phải ghi lý do trước, chỉ mở trong thời gian ngắn, và được lưu vết. Nhật ký truy cập không chứa nội dung bạn viết.
>
> Lưu ý:
> - Riêng báo cáo an toàn (khi bộ lọc can thiệp), nhân viên được phân quyền duyệt sự cố có thể thấy phần mô tả, có thể trích lời bạn; phần này bị xóa khi bạn xóa tài khoản.
> - Một số rất ít người có quyền kỹ thuật vào cơ sở dữ liệu để vận hành hệ thống; Nilaza {mô tả cách giới hạn và ghi vết quyền này, sau khi kiểm chứng}.
> - Một số dữ liệu (ví dụ báo cáo Bản đồ số đã lưu) nằm trên điện thoại của bạn và nhân viên không xem được.
> - **Thời hạn lưu nhật ký truy cập:** [thời hạn, chờ luật sư và Owner quyết]. Khi bạn xóa tài khoản, nhật ký truy cập chỉ giữ một mã băm của mã người dùng, không chứa email hay tên [chờ luật sư xác nhận mô tả này].

**Ghi chú:** đây là cách "A" Owner chọn ngày 29/11/2026. Nội dung Nhật ký có thể thuộc điểm c khoản 1 Điều 4 Nghị định 356/2025 (đời sống riêng tư, bí mật cá nhân; theo bản chép lại luatvietnam.vn, chưa đối chiếu Công báo); phần quy tắc phân quyền, quy trình hoặc biện pháp bảo mật mà điều này có thể kéo theo đang chờ luật sư xác nhận, và nếu có thì thêm vào khối này.

---

## 7. Mục "Xóa tài khoản": hệ quả của các thay đổi trên

Chỉ thay đổi nếu các khối 4, 5, 6 được công bố; câu chữ cuối chờ luật sư.

**Hiện tại:** mục này nói Nilaza xóa trạng thái gói và yêu cầu RevenueCat xóa hồ sơ; trang [Xóa tài khoản và dữ liệu](/vi/account-deletion) liệt kê dữ liệu bị xóa và dữ liệu được giữ. Trang đó đang có mục "nhật ký kỹ thuật của các lần gọi AI"; các mục mới dưới đây tách riêng để không nhầm với mục ấy.

**Đề xuất:** thêm vào danh sách "Dữ liệu bị xóa" của trang đó, thành các mục riêng:
- sự kiện sử dụng ứng dụng (đã đăng nhập) và các sự kiện cùng mã cài đặt;
- câu trả lời về email quảng cáo và lịch sử đồng ý;
- hộp thư trong ứng dụng.

Giữ nguyên mục "nhật ký kỹ thuật của các lần gọi AI" như hiện có. Thêm vào "Dữ liệu được giữ lại": [phần tối thiểu của lịch sử đồng ý và của nhật ký truy cập, nếu luật sư xác nhận phải giữ; mô tả đúng phần nào, bao lâu].

---

## Ghi chú về ngày cập nhật

Khi công bố, đổi `updatedAt` của `privacy.md` ở cả hai ngôn ngữ trong cùng một lần sửa, và cập nhật khai báo An toàn dữ liệu trên Google Play (việc của Owner).
