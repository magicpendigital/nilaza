# Customer review: persona-roster-pr2c-2026-12-12 - Người dẫn v4 (Trò chuyện, chi tiết, đầu phòng chat)

- Phase: post-coding (bản dựng). Giai đoạn thiết kế đã được Owner duyệt ở bảng `persona-roster-v4-2026-12-07`.
- Date: 2026-12-13
- Orchestrator: phiên lô PR2c (Sonnet 5.5)
- Feature plan: docs/feature-plans/persona-roster-pr2c-2026-12-12.json
- Material: 5 ảnh chụp bản dựng web (viewport 375x812, tiếng Việt, tối): hub đầu trang, kệ «Bậc thầy xưa», trang chi tiết Ines (đầu), bảng «Về Ines AI», trang chi tiết (cuối). Trang xem thử dev `/__preview/persona-roster` chạy dữ liệu người dẫn thật.
- Evidence channel: web_export (trang xem thử dev, chưa đăng nhập, không có tài khoản thật). `native_device`: unverified.
- Personas run (all Sonnet 5.5, effort high): gen_z_discovery_customer_qa_agent, emotional_reflection_customer_qa_agent, wisdom_mentor_customer_qa_agent, social_sharer_customer_qa_agent, premium_buyer_customer_qa_agent
- Personas skipped: không.
- Status of all findings: synthetic hypothesis, not validated with real users.

## Giới hạn của lần chạy này (đọc trước)
- Các chân dung chỉ thấy 5 ảnh tĩnh, không bấm được; chip lọc, tìm kiếm, trạng thái rỗng, phòng chat, trang người dẫn bị khóa chỉ được mô tả bằng chữ → mọi ý kiến về đó là `hypothesis`.
- **«Tiếp tục · hôm qua» dưới Ines là sản phẩm phụ của trang xem thử** (trang dev tôi tự gán «cuộc chat gần nhất = Ines»). Trong app thật dòng này chỉ hiện khi có cuộc chat thật gần nhất (`App.tsx`: nhánh `latest`), nên khách mới không thấy. Bốn chân dung nêu điểm này; coi là **không phải lỗi app**, đã ghi nhận để lần chụp sau không gán dữ liệu giả.
- Nút nổi «Trò chuyện với Ines» và hành vi «chạm câu Thử hỏi → điền sẵn ô chat, chưa gửi» không có trong ảnh nên các chân dung không xác nhận được.

## Merged findings (chỉ nêu P0/P1 và điểm được từ hai chân dung trở lên)
| ID | Severity | Status | Raised by | Screen | Finding | Quyết định |
|---|---|---|---|---|---|---|
| M-1 | P1 | observed_on_build | emotional, social, gen_z, (wisdom) | Hub, thứ tự kệ | Kệ «Bậc thầy xưa» đứng trước «Người dẫn của Nilaza»; khách vào vì chuyện tình cảm phải cuộn xa mới gặp Ines/Runa. | **Không đổi trong lô này.** Thứ tự kệ theo bản vẽ đã duyệt. Chuyển cho Owner quyết (xem báo cáo). Giảm nhẹ: dải «Dành cho bạn lúc này» và chip «Tình cảm» đã đưa Ines/Noa lên đầu. |
| M-2 | P1 | observed_on_build | emotional (P-3), social, gen_z | Trang chi tiết, nhãn AI | Chân dung giống người thật, chip «AI» nhỏ; câu «không phải người thật» chỉ nằm trong bảng ⓘ. | **Không đổi chữ** (chữ bảng thông tin đã duyệt; chip AI + ⓘ + hàng cuối trang là bố cục của bản vẽ). Ghi để Owner cân nhắc thêm một dòng dưới tên. |
| M-3 | P1 | observed_on_build | emotional (P-4), premium (P-4) | Bảng «Về … AI», dòng riêng tư | Nói tin nhắn được lưu trong tài khoản nhưng chưa trả lời «xóa được không, ai đọc được». | **Không tự thêm chữ** (nội dung do Owner duyệt). Chuyển Owner; cần một dòng đã được duyệt cộng đường dẫn tới màn xóa dữ liệu. |
| M-4 | P1 | observed_on_build + hypothesis | premium (P-1, P-2), wisdom, emotional, gen_z | Thẻ khóa Premium | Thẻ khóa không nói Premium mở thêm gì, không cho nếm giá trị trước khi gặp lời mời mua. | **Một phần đã đúng thiết kế:** trang người dẫn bị khóa vẫn hiện lời hứa, ví dụ «Thử hỏi» (không bấm được), «Nghe thử giọng». Phần giá và «Premium thêm gì» thuộc màn paywall, ngoài phạm vi lô này. Chuyển Owner/lô paywall. |
| M-5 | P2 | observed_on_build | emotional, social, gen_z | Nhãn «vai · giọng», «Nghe thử giọng» | «Giọng» và «Nghe thử» gợi âm thanh trong khi chỉ là chữ. | Chữ do bản vẽ đã duyệt; không đổi. Chuyển Owner xem có đổi sang «Mẫu câu» không. |
| M-6 | P2 | observed_on_build | gen_z, social, emotional | Bảng thông tin | Bảng 7 dòng giống điều khoản, dòng 115 chìm giữa các dòng. | Bố cục/chữ theo bản vẽ đã duyệt; không đổi. Dòng 115 đã in đậm. |
| M-7 | P2 | observed_on_build | premium, social, emotional | Thẻ khóa, huy hiệu | Không có bộ lọc/nhãn «Miễn phí»; chưa rõ hạn mức chat miễn phí. | Ngoài phạm vi bản vẽ; ghi nhận cho lô paywall. |
| M-8 | P2 | hypothesis | wisdom (P-1, P-6) | Người xưa: nguồn sách | Thẻ không nêu sách/bản dịch; mẫu giọng của người xưa có thể bị đọc như lời tác giả. | Ghi nhận cho rà nội dung: Lão Tử/Khổng Tử/Tôn Tử/Kinh Dịch còn thiếu chữ chi tiết trên bản vẽ nên app chỉ hiện phần đã có chữ duyệt. |

## Điểm tích cực được nhiều người nhắc (giữ nguyên)
- Không có đếm ngược, khan hiếm, giá gạch, ngôn từ gây sợ (premium, wisdom).
- Câu «Thử hỏi» đời thường, chạm chỉ điền sẵn, không gửi (gen_z, emotional, social).
- Bảng thông tin trung thực: là AI, có thể sai, không thay chuyên gia, báo cáo, 115 (wisdom, premium, emotional).
- Bộ đếm «3 miễn phí · 2 cần Premium» được xem là thẳng thắn (premium, gen_z).

## Tranh luận nhà thiết kế (rút gọn)
Chưa mở vòng tranh luận riêng với agent thiết kế: các điểm P1 đều chạm một trong ba loại (thứ tự kệ, chữ đã được Owner duyệt, màn paywall ngoài phạm vi). Theo luật «Không bao giờ tự đổi chữ/bố cục đã duyệt», quyết định thuộc Owner. Không có P0. Các P1 bị **hoãn có chủ đích** được liệt kê ở trên và sẽ đưa trong báo cáo xin duyệt.

## Mục đã sửa trong bản dựng nhờ lần chạy này
- Ảnh trong dải «Dành cho bạn lúc này» bị kéo dài ở lần chụp đầu (lỗi hiển thị do mã); đã sửa bằng khung cắt vuông, chụp lại thấy đúng. Việc này do tôi phát hiện khi chụp, trước khi chạy hội đồng.

## Not verified
Điện thoại Android thật, TalkBack, chữ 150%, chip lọc/tìm kiếm trên màn hình thật, phòng chat, trang người dẫn bị khóa, và mọi trạng thái ở chế độ đã đăng nhập.
