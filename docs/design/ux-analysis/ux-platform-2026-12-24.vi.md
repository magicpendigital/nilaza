# Phương án UI/UX cho Android và iOS (24/12/2026)

Bản đầy đủ (bảng từng thành phần, điều kiện App Store, nguồn): tài liệu Claude «Nilaza · Phương án UI/UX Android và iOS», <https://claude.ai/artifact/XgLAx7gFQbayJS5aqpyEtK> (riêng tư của Owner). Tệp này chỉ giữ phần một phiên sau cần.

**Trạng thái:** Owner **chốt ngày 25/12/2026** cả sáu mục UI-P trong `docs/OWNER_QUEUE.md`. Phương án B (5 đợt) vẫn hiện hành, với thứ tự mới dưới đây. Đây không phải duyệt thiết kế: đổi giao diện vẫn qua `nilaza-ux-design-gate`.

**Sự kiện mới:** Owner báo 24/12 đã đăng ký Apple Developer, chờ duyệt trong 2 ngày làm việc.

## Hướng đã chốt

- Một thương hiệu (màu, chữ, tranh, câu chữ), khung điều khiển theo hệ điều hành (tab, quay lại, tấm trượt, bộ chọn, biểu tượng, chuyển động). Kính mờ Liquid Glass chỉ ở lớp điều hướng trên iOS.
- Thứ tự: bản thử TestFlight trên Expo 54 → Đợt 1.4 → nâng Expo 58 (lô riêng) → chuyển sang thư viện điều hướng gốc → Đợt 2 và nộp App Store → Đợt 3.
- Lý do đổi thứ tự: điều hướng tự viết sẽ phải thay khi thêm vuốt quay lại và tab gốc.
- Đợt 1.2–1.3 đã gộp qua PR #276 ngày 25/12: phần «Back về đúng chỗ» viết trên điều hướng tự viết, khi chuyển thư viện cần chuyển lại và giữ các test hành vi.
- Bản iOS đầu: chỉ đăng nhập email, chưa phát hành ở EU, dẫn bằng tự nhìn lại thay vì tarot.

## Đọc mã ngày 24/12 (chưa chạy trên máy)

- `apps/mobile/app.json` đặt `userInterfaceStyle: "dark"`; lựa chọn «Theo máy» (`src/themeContext.tsx`) nhiều khả năng không chạy trên iOS.
- `src/auth/googleSignInModule.native.ts` chỉ nạp Google trên Android, nên bản iOS chỉ có email.
- Hộp đồng ý gửi dữ liệu cho AI mới thấy ở Chiêm tinh và Thần số học.
- Expo 54, React Native 0.81.5, điều hướng tự viết trong `App.tsx`; thư mục `android/` nằm trong repo nên nâng SDK phải sửa tay phần gốc.

## Hạn cần nhớ

- App Store: từ 28/04/2026 phải dựng bằng Xcode 26 ([Apple](https://developer.apple.com/news/upcoming-requirements/)).
- Tháng 4/2027: SDK iOS 27 (nguồn thứ cấp, trang Apple lúc đọc chưa liệt kê).
