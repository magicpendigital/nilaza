# UX analysis: iOS và Android, 5 màn chính (25/12/2026)

Hồ sơ: `docs/feature-plans/ios-android-main-screens-2026-12-25.json`. Hướng đã duyệt: UI-P1..P6 (`ux-platform-2026-12-24.vi.md`). Chỉ là bản vẽ; chưa sửa mã app. **Owner duyệt mẫu 25/12/2026** («Duyệt mẫu và merge 279») theo bốn đề xuất (mục 9).

## 0. Phạm vi và rà tác động

- Màn: Hôm nay (Home), Trò chuyện, Kết quả trải bài, Chào/đăng ký (Welcome), Tôi (kèm Xóa tài khoản).
- Bản gốc: trang canvas `dot1-main-2026-12-24` (Owner duyệt 24/12). Nội dung, màu, chữ, tranh giữ nguyên; chỉ đổi khung theo hệ điều hành và các điểm ở mục 4.
- Điểm vào/ra: 5 tab; nút quay lại (iOS vuốt cạnh + nút tròn; Android nút/cử chỉ back); thông báo nhắc hằng ngày.
- Dữ liệu: không đổi. Admin: không đổi. Chia sẻ: nút Chia sẻ giữ nguyên. Premium: iOS bản đầu không bán gói (UI-P4).
- Trợ năng: chữ 150%, máy 375×667 và 320; TalkBack/VoiceOver chưa kiểm được trên bản vẽ.

## 1. Mục tiêu người dùng

- Nhóm: gen_z_discovery, emotional_relationship_reflection, deeper_mentor_wisdom_seeker.
- "Khi tôi mở app trên chiếc máy quen thuộc, tôi muốn nó cư xử như các app khác trên máy đó, để tôi chỉ phải nghĩ về chuyện của mình."
- Sẽ bỏ đi nếu: nút quay lại/tấm trượt lạ tay; chữ bị che dưới thanh tab; trên iOS thấy app chỉ là bói bài.

## 2. Bối cảnh vào

Tối, một tay, trước khi ngủ; tâm trạng tò mò hoặc đang nặng lòng. Câu đầu tiên phải ấm, không phán đoán tương lai.

## 3. Hành vi

Cuộn xuống hết rồi quay lại; hành động chính trong tầm ngón cái; thanh tab nổi (iOS) che phần cuối nên nội dung phải cuộn qua được.

## 4. Khác nhau giữa hai nền tảng (đã duyệt 25/12)

| Điểm | iOS | Android |
|---|---|---|
| Thanh tab | Nổi, kính mờ | Material 3, nền Nilaza, không lấy màu theo máy |
| Đầu trang | Tiêu đề lớn, nút tròn kính | Thanh trên Material |
| Tấm trượt | Nổi, bo lớn, nút ✕ | Sát đáy, tay kéo |
| Chọn ngày | Bánh xe | Lịch Material |
| Đăng ký | Chỉ email | Email và Google |
| Thứ tự Hôm nay | Ô hỏi và người dẫn trước, lá bài sau (đã duyệt) | Giữ bản đã duyệt |
| Ba lý do ở màn chào | Viết, người dẫn, lá bài (đã duyệt) | Giữ bản đã duyệt |
| Câu về gói đăng ký khi xóa tài khoản | App Store | Google Play |
| Đồng ý gửi cho AI | Hỏi trước lần gửi AI đầu tiên (trò chuyện, Oracle, trải bài) | Giống iOS |

## 5. Phản hồi

| Hành động | Phản hồi | Kết quả hiện ở | Lỗi |
|---|---|---|---|
| Đồng ý và trò chuyện | Đóng tấm, mở đúng người dẫn đã chọn | Phòng chat | Giữ lựa chọn, cho thử lại |
| Để sau | Đóng tấm | Ở lại tab | Không |
| Xóa vĩnh viễn | Nút tắt tới khi gõ đúng "XÓA"; đang xóa | Màn chào | Báo lỗi, không mất chữ đã gõ |

## 6. Mua gói

Bản vẽ không thêm chỗ bán. iOS bản đầu không bán gói; dòng "Gói của bạn" giữ như bản duyệt. Không đếm ngược, không giảm giá giả.

## 7. Chia sẻ

Không đổi so với bản đã duyệt.

## 8. Trạng thái

Trạng thái trống, đang tải, lỗi, khách, Free, offline: giữ theo bản `dot1` (không vẽ lại). Bản này vẽ: sáng/tối, chữ 150%, chữ dài, máy nhỏ/hẹp, hộp xin quyền thông báo, hộp đồng ý AI. Chưa vẽ: giảm chuyển động, giảm trong suốt (iOS), chữ 200%.

## 9. Quyết định của Owner (25/12/2026)

1. Trang Hôm nay trên iOS: ô hỏi ở trên; Android giữ như đã duyệt.
2. Màn chào iOS: góc viết → người dẫn → lá bài.
3. Hỏi đồng ý trước lần gửi AI đầu tiên (trò chuyện, Oracle, trải bài) trên cả hai máy. Còn thiếu: tên nhà cung cấp AI đang bật và rà câu chữ (chặn mã hộp đồng ý).
4. Bốn thay đổi nhỏ áp cả Android: nhãn AI cạnh Oracle; chữ lớn hoặc máy thấp chỉ nổi một nút; chỉ nhắc gói đăng ký khi có gói; ngày sinh không chọn sẵn.

## 10. Giả thuyết để hội đồng khách hàng thử phá

- Người dùng iPhone không thấy khung này "lạ" hay "giống Android".
- Hộp đồng ý AI không làm người đang nặng lòng bỏ đi.
- Đưa ô hỏi lên đầu làm người mới hiểu app dùng để nhìn lại chính mình.
- Thiếu nút Google trên iOS không làm người đã đăng ký bằng Google bị kẹt (chưa kiểm được).
