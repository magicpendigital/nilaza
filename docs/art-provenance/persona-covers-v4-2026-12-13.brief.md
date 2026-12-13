# Ảnh bìa Runa, Astrid, Rowan (v3) — nguồn gốc (13/12/2026)

Owner duyệt 13/12/2026: "Sử dụng kỹ năng imagen qua mcp mca, hãy tạo lại ảnh bìa cho các nhân vật mới".

- **Công cụ duy nhất:** năng lực `image` của mca (Codex `$imagegen`), 1024×1536, nền đặc. Không dùng trình tạo ảnh nào khác.
- **Đối chiếu bảng đã duyệt** (`persona-roster-v4-2026-12-07`): bảng v4 vẫn dùng ảnh v2 cũ cho cả sáu Người dẫn mới. Ines, Noa, Zoe khớp bảng nên **giữ nguyên ảnh v2**; Runa, Astrid, Rowan được làm ảnh riêng mới (v3). Các tệp v2 vẫn nằm trong repo để quay lại.
- **Số ảnh:** 2 ứng viên (A, B) cho mỗi người = 6 ảnh. Đã thử thêm ứng viên C (tông tối) nhưng hàng đợi mca kẹt nên đã huỷ; thay bằng bước chỉnh tông (xem dưới).
- **Chỉnh tông sau khi tạo:** ảnh gốc sáng gấp đôi bộ v2 (độ sáng trung bình 102–140, bộ v2 là 36–81). Mỗi ảnh được làm tối bằng gamma 1.35, ấm nhẹ (đỏ ×1.04, xanh dương ×0.93), tối viền 35%, bão hoà ×1.05. Sau chỉnh: Runa B 86, Astrid A 73, Rowan A 77 (cùng khoảng với bộ v2, không còn vùng đen).
- **Quyết định của Owner (14/12/2026):** xem hai ứng viên rồi chọn **giữ ảnh cũ (v2)** cho Runa, Astrid, Rowan vì đồng bộ phong cách Nilaza hơn. App không đổi ảnh; các ứng viên chỉ lưu để tham khảo. (Đề xuất ban đầu là Runa B, Astrid A, Rowan A.)
- **Bài học:** ảnh imagegen mặc định sáng và rực gấp đôi bộ v2; muốn đúng tông thì brief phải nói tối, trầm, vàng cổ ngay từ đầu, và chỉnh tông sau không đủ.
- **Xử lý tệp (đã thử, không đưa vào app):** cắt 4:5 từ đỉnh ảnh (1024×1280) rồi thu thành bìa gốc 1200×1500 (từng được tạo thành `<slug>-v3.jpg`, đã bỏ) và bìa app 800×1000; cắt vuông 1024×1024 (lệch xuống 100 px) rồi thu thành ảnh nhỏ gốc 800×800 và bản app 400×400. JPG chất lượng 76–84.
- **Ứng viên so sánh:** `docs/design/persona-roster/covers-v4-candidates/` (A, B và bảng so sánh với v2).

## Quy tắc chung của mọi brief

Tranh vẽ bán thực, chân dung dọc cho ứng dụng tarot sang trọng, trẻ (24–27 tuổi, không già hơn), gen Z, lấp lánh vàng cổ. Nhân vật hư cấu, không phải người thật. Bố cục chính giữa, mặt ở nửa trên, chừa ít nhất 12% phía trên đầu và không sát hai mép để cắt 4:5 vẫn an toàn. Không chữ, số, logo, watermark; lá bài, cuộn giấy, sổ chỉ có hoạ tiết. Bàn tay đủ năm ngón. Tâm trạng ấm, hy vọng, mời gọi, người xem thấy nhẹ nhõm; không u buồn, không rùng rợn, không vùng đen tuyền.

## Runa (the-mystic) — B

Cô gái đọc Tarot, nét Đông Nam Á, ánh nhìn thẳng và nụ cười tự tin. Tóc dài gợn sóng, kẹp sao vàng, áo choàng nhung xanh teal thêu chòm sao vàng, choker vàng; giơ một lá bài (mặt lưng hoạ tiết mặt trời và sao), tay kia đặt lên chồng bài. Nền hổ phách mật ong, bokeh sao vàng, vòng hào quang mảnh sau đầu. Màu: teal `#2F6F73`, vàng cổ `#D4A24C`, hổ phách `#F2B35E`, kem `#F6E7CF`.
Ứng viên A: bob ngắn gợn sóng, áo khoác nhung đỏ rượu, ba lá bài, nến và thạch anh hồng, phòng ánh nến.

## Astrid (the-astrologer) — A

Nhà chiêm tinh trẻ, ánh nhìn ngước nhẹ, nụ cười dịu. Tóc đen dài có ánh teal, kẹp trăng lưỡi liềm vàng, khăn choàng lụa xanh teal thêu trăng và mặt trời, hai tay cầm quả cầu thiên văn đồng. Sau lưng là bánh xe bản đồ sao phát sáng chỉ gồm nét mảnh, chấm sao; bầu trời hoàng hôn từ teal sang hồng hổ phách. Màu: teal `#2F6F73`, vàng cổ `#D4A24C`, hồng hổ phách `#E9A27A`, kem `#F6E7CF`.
Ứng viên B: nét Đông Á, khăn len vàng mật, cuộn bản đồ sao và la bàn, cửa sổ hoàng hôn, đèn lồng.

## Rowan (the-clear-strategist) — A

Người giúp quyết định, nét Đông Á, điềm tĩnh, ấm áp. Tóc nâu đen búi thấp có kẹp vàng, áo blazer xanh teal cúc vàng trên áo lụa kem, bút máy trên sổ chỉ có nét phác, cân đồng và la bàn trên bàn gỗ; thư viện kệ sách màu mật ong, đèn hổ phách. Màu: teal `#2F6F73`, vàng cổ `#D4A24C`, hổ phách `#F2B35E`, kem `#F6E7CF`, nâu socola `#3A2A22`.
Ứng viên B: tóc bob ngắn, áo khoác xanh lục thêu viền vàng, cuốn sổ da và la bàn, cửa sổ nắng đào.
