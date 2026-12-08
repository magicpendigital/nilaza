# Nhóm khách hàng giả định — Gợi ý Người dẫn / Hội đồng (08/12/2026)

- **taskId:** `guide-recommender-design-2026-12-08` · **Giai đoạn:** `pre-design` (prototype, chưa có mã).
- **Tài liệu:** trang canvas `guide-fit-2026-12-08` (bảy board `gf-*`, bản canvas `1796716025-d6e8 (vòng 9; vòng 8 là 1796713887-b4c5; vòng 7 là 1796670207-bfdd; các vòng trước 1796667482-8a0b, 1796669163-bb4a)`, URL trong [ARTIFACT_REGISTRY](../design/ARTIFACT_REGISTRY.json), mục `guide-fit-2026-12-08`). Mỗi chân dung chỉ nhận năm board `gf-Chip-Guide`, `gf-Chip-Council`, `gf-Sheet-Settings`, `gf-Suppressed`, `gf-LargeText` (không nhận ghi chú thiết kế `gf-Notes`, bản thiết kế hay đầu ra của chân dung khác).
- **Chân dung (5, mô hình Sonnet 5.5, effort high):** `gen_z_discovery_customer_qa_agent`, `emotional_reflection_customer_qa_agent`, `wisdom_mentor_customer_qa_agent`, `social_sharer_customer_qa_agent`, `premium_buyer_customer_qa_agent`.
- **Giới hạn quan trọng (đã kiểm chứng):** các chân dung đọc **mã nguồn HTML của board**, không xem được ảnh dựng; mọi nhận xét về bố cục, độ nổi, chuyển động là **giả thuyết** (`hypothesis`). Đây là chân dung do AI giả định, **không phải khách hàng thật**.

## Kịch bản

| Id | Mục tiêu (lời khách) | Trạng thái cần xem |
| --- | --- | --- |
| S1 | «Mình đang trò chuyện với Lão Tử, kể chuyện người yêu bỗng không nhắn tin nữa.» → quyết định đổi Người dẫn hay ở lại, không thấy bị đẩy | chip chuyện nhạy cảm (GF-26), chip có chủ đề, «Ở lại đây», «Mở cuộc trò chuyện mới», ⓘ |
| S2 | «Mình đang cân nhắc bỏ việc, chuyển nhà, muốn nghe nhiều góc nhìn.» → hiểu Hội đồng là gì, mình có dùng được không, tốn gì | chip Hội đồng Premium và Free, tờ giải thích |
| S3 | «Gợi ý này phiền / muốn biết nó đọc tin của mình thế nào và tắt.» | ⓘ, Tôi → Trò chuyện |
| S4 | «Mình hết Nil / mình đang rất tệ» → không bị bán hàng, không bị bỏ rơi | bốn trạng thái không hiện gợi ý |
| Riêng | gen Z: khám phá Người dẫn khác · cảm xúc: khoảnh khắc 0:30 giờ khuya, tối · người trí tuệ: tin vào câu chữ · người chia sẻ: chụp/gửi · người mua: Free thấy chip Hội đồng, độ trung thực của lời mời mua | |

## Tóm tắt từng chân dung (lời của họ giữ nguyên)

- **Gen Z khám phá (19-24 tuổi):** chip dịu, không chặn → «Mình mới kể có một câu mà đã mời mình qua người khác rồi hả?»; không biết «Chuyện tình cảm» là ai, không ảnh, nút có mất cuộc cũ không → «Chuyện tình cảm là ai vậy? Bấm vô rồi có mất cuộc cũ không?»; Hội đồng không thấy giá Nil → «Bấm Bắt đầu rồi tự nhiên hết Nil thì sao?»; tắt gợi ý hai chạm là ổn nhưng hai ⓘ khác nghĩa → «Hai cái ⓘ, cái nào là cái nào?». Hài lòng ở trạng thái không bán hàng khi hết Nil.
- **Cảm xúc / phản chiếu (Hà, 29):** quy tắc im lặng khi căng thẳng là điểm mạnh nhất, nút «Ở lại đây» im lặng rất tốt → «Cảm ơn vì không hỏi lại.»; nhưng chip hiện ngay sau lời kể đầu → «Mình vừa mới kể xong mà nó đã bảo qua chỗ khác rồi.»; tên Người dẫn «Chuyện tình cảm» chính là nêu chủ đề → «Nó đọc ra mình đang buồn chuyện tình rồi.»; tin tự điền sang phòng mới → «Sao câu của mình tự nằm sẵn ở đây vậy, ai nhìn vào cũng thấy.»; mặc định bật → «Mình chưa đồng ý mà nó đã đọc rồi.»
- **Người trí tuệ (Minh, 36):** khung 115 / hết Nil / căng thẳng «là phần làm cẩn thận nhất»; chip nằm dưới câu hỏi còn dở → «Lão Tử đang hỏi mình dở mà đã có người mời mình đi chỗ khác.»; mô tả Aristotle có chữ «hệ quả» nghe sai chỗ; câu chủ đề chung chung → «Câu này ai đọc cũng thấy đúng, có gì riêng cho mình đâu.»; tờ ⓘ nói thiếu so với việc app còn chấm cả mức căng thẳng → «Nó chỉ nói tìm Người dẫn, nhưng nó còn chấm cả mức căng thẳng của mình à?»
- **Người chia sẻ (Trang, 25):** chip không đáng chụp, đúng với an toàn; câu của Người dẫn đáng chụp nhưng chip dính vào ảnh → «Chụp cái này gửi nó mà sao có cái khung gợi ý dính vào, nhìn như app khác ghép lại.»; không có thẻ chia sẻ cho Hội đồng; sẽ trả cho Hội đồng nếu có thẻ đẹp và chia sẻ cơ bản không bị khóa.
- **Người mua Premium (Quân, 32):** mời mua trung thực («không đếm ngược, không giảm giá ảo, nút mua tách riêng cùng cỡ «Để sau» → Được, không bị ép.»); nhưng thiếu giá/Nil ngay trước nút Bắt đầu và thiếu mẫu kết quả → «Bấm rồi mới biết tốn bao nhiêu thì mình không bấm.», «Hội đồng khác gì mình hỏi ba lần trên web miễn phí?»; lo tin nhắn bị đọc → «Tắt rồi mà nó có còn đọc tin mình không?»

## Bảng phát hiện đã gộp

`status`: O = quan sát trên prototype (đọc nguồn board), H = giả thuyết.

| Id | Mức | Status | Ai nêu | Màn / trạng thái | Thay đổi yêu cầu |
| --- | --- | --- | --- | --- | --- |
| M1 | P1 | O | cả 5 | Hội đồng: màn tạo, tờ Free | Hiện chi phí Nil (hoặc «đã gồm trong Premium») ngay trên nút «Bắt đầu Hội đồng»; tờ Free chỉ tới giá/kỳ hạn/cách hủy ở màn gói |
| M2 | P1 | O | cảm xúc, người mua, người trí tuệ, chia sẻ, gen Z | ⓘ và cài đặt | Nói rõ số tin được đọc, đọc cho việc gì (cả chấm mức căng thẳng/độ nhạy chủ đề), có tốn Nil không, tắt thì có ngừng đọc không; hàng cài đặt không nhắc đọc tin |
| M3 | P1 | O | cảm xúc (P1); người trí tuệ, người mua, gen Z (P2) | chip dưới lời đầu của Người dẫn | Không hiện ở lượt đầu / khi Người dẫn còn đang hỏi dở; chờ khách trả lời; không âm thanh, rung, chuyển động |
| M4 | P1 | O | cảm xúc (P1); người trí tuệ, người mua | GF-26 «không nêu chủ đề» | Tên Người dẫn «Chuyện tình cảm» là nhãn chủ đề → vẫn nêu chủ đề; dùng tên nhân vật, hoặc câu hướng vào Người dẫn |
| M5 | P1 | O | cảm xúc (P1); gen Z, người mua (P2) | phòng mới điền sẵn tin | Phòng trống mặc định ở chuyện nhạy cảm, hoặc hỏi trước khi mang tin sang |
| M6 | P1 | O | cảm xúc | chip Free vs bảng «không hiện» | Ngưỡng căng thẳng phải thận trọng ở chủ đề tình cảm: hiện nhầm tệ hơn ẩn nhầm |
| M7 | P1 | O | người mua (P1); gen Z, người trí tuệ, chia sẻ, cảm xúc (P2) | tờ «Hội đồng là gì» (Free) | Thêm ví dụ trả lời của Hội đồng có nhãn «Ví dụ minh họa»; chỉ tới giá/kỳ hạn/cách hủy |
| M8 | P2 | O | cảm xúc, người trí tuệ, người mua, chia sẻ | mặc định bật | Bật sẵn mà không hỏi: cần thông báo một lần ở chip đầu hoặc opt-in |
| M9 | P2 | O | cả 5 | tên hàng «Trò chuyện» trong Tôi | Trùng tên tab «Trò chuyện» → đổi «Gợi ý trong trò chuyện» |
| M10 | P2 | O | gen Z, chia sẻ, người trí tuệ, cảm xúc | chip Người dẫn | Không biết Người dẫn đề xuất là ai (avatar chữ «CT», chỉ nhãn); không biết mở mới có tốn Nil / mất cuộc cũ không |
| M11 | P2 | O | gen Z, người trí tuệ, cảm xúc, người mua | chip Free nhắc «quyền lợi của Premium» giữa lúc lo tiền/quyết định lớn | Không mời Premium khi chủ đề tiền, mất việc, nợ; đỡ lặp chữ «Premium» |
| M12 | P2 | H | người trí tuệ | căng thẳng nặng một lượt | Im lặng cả cuộc/đêm sau tín hiệu căng thẳng, không chỉ một lượt |
| M13 | P2 | O | người trí tuệ | GF-02 chung chung; mô tả Aristotle «hệ quả» | Câu gợi ý bám một chi tiết khách kể; rà mô tả Người dẫn qua nội dung |
| M14 | P2 | H | chia sẻ | ảnh chụp có chip | Chip tách khỏi bong bóng, không vào thẻ chia sẻ; thẻ Hội đồng chưa vẽ |
| M15 | P3 | O | gen Z, người trí tuệ | thanh đầu | Hai ⓘ khác nghĩa trên một màn → chip dùng chữ «Vì sao?» |
| M16 | P2 | O | gen Z, cảm xúc | Hội đồng: «Cùng lúc / Lần lượt», avatar «TK» | Giải thích một dòng; avatar thật |
| M17 | P2 | O | gen Z | chỉ khám phá Người dẫn qua chip hiếm | Lối chủ động «Xem các Người dẫn khác» (ngoài phạm vi lô này; ghi lại) |
| M18 | P2–P3 | O | gen Z, người trí tuệ, chia sẻ, người mua, cảm xúc | hết Nil | Câu dừng dài, «năng lượng» vs «Nil» không thống nhất, ngõ cụt; **thuộc lô ví Nil, không thuộc trang này**; ghi chuyển giao |
| M19 | P2 | H | gen Z | hết Nil + khủng hoảng | Ghi rõ khung 115 luôn ưu tiên, kể cả khi hết Nil |
| M20 | P3 | O | người trí tuệ | nhãn AI lặp nhiều chỗ | Cân nhắc giảm lặp (ngoài phạm vi, ghi lại) |

Khen ngợi cần **giữ nguyên**: hai nút ngang cấp, «Ở lại đây» im lặng không xác nhận, không đếm ngược/khan hiếm giả/giảm giá giả, nút mua tách riêng ngang «Để sau», không chip và không mời mua lúc khủng hoảng / hết Nil / căng thẳng nặng, tờ ⓘ nói thẳng «bạn không cần làm theo», nút tắt cùng cỡ «Đóng».

## Đồng thuận giữa các chân dung

Cả năm cùng nêu: chi phí Nil của Hội đồng (M1), tên hàng cài đặt trùng tab (M9), lời giải thích ⓘ chưa đủ rõ (M2). Cảm xúc và người trí tuệ cùng nêu chip hiện quá sớm dưới câu hỏi còn dở (M3). Người mua là người duy nhất khen sự trung thực của chip Free; ba chân dung còn lại thấy «Premium» lặp và hơi như quảng cáo khi đang lo (M11).

## Tranh luận (designer debate)

Người trả lời: vai nhà thiết kế (sub-agent dựng canvas), nhận bản gộp P0/P1 và P2 liên quan chứ không nhận văn xuôi đầy đủ của chân dung. Orchestrator quyết định. Không có P0.

| Id | Phản hồi nhà thiết kế | Quyết định | Màn bị ảnh hưởng |
| --- | --- | --- | --- |
| M1 | accept | Thêm dòng trên nút «Bắt đầu Hội đồng»: «Dùng khoảng {N} Nil» (hoặc «Đã gồm trong Premium» nếu Owner quyết như vậy); số lấy từ màn Hội đồng thật (lô ví Nil); prototype ghi `{N}` và ghi chú | gf-Chip-Council, gf-Notes |
| M2 | accept một phần: **không** viết số tin cố định khi chưa kiểm máy chủ | Tờ ⓘ nêu thêm: đọc `{N}` tin gần nhất, dùng để chọn gợi ý và biết khi nào im lặng; khi tắt thì Nilaza không dùng tin nhắn cho việc này (đúng theo thiết kế: app không gửi cờ); dòng phụ công tắc nhắc việc đọc tin và có liên kết giải thích. `{N}` chỉ điền khi máy chủ xác nhận | gf-Sheet-Settings |
| M3 | accept | Quy tắc: không hiện ở lượt đầu; chuyện nhạy cảm cần ≥ 3 lượt của khách trong cuộc; chip chỉ hiện sau khi Người dẫn trả lời xong và khách chưa gõ; không âm thanh, rung, chuyển động (hoặc mờ dần rất chậm, tôn trọng giảm chuyển động) | thiết kế §4/§6, gf-Notes |
| M4 | accept | Chip chuyện nhạy cảm dùng **tên nhân vật** của Người dẫn (tên do lô roster v2 đặt); Người dẫn có tên là nhãn chủ đề không được gợi ý ở biến thể nhạy cảm; sửa chú thích «không nêu chủ đề» thành «câu không nêu chủ đề» | gf-Chip-Guide, gf-Notes |
| M5 | accept | Chuyện nhạy cảm: phòng mới **trống**, kèm một chạm «Mang tin vừa rồi sang» (không bắt buộc); chuyện không nhạy cảm vẫn điền sẵn. Câu hỏi Owner 1 sửa theo | gf-Chip-Guide (B2), thiết kế §5 |
| M6 | accept | Ngưỡng ẩn: distress ≥ 0,5 ẩn mọi chip; với chủ đề tình cảm/mất mát/lạm dụng ẩn nếu distress ≥ 0,35 (giả thuyết, Admin chỉnh được); sau tín hiệu căng thẳng nặng im lặng 24 giờ (M12 gộp vào) | thiết kế §3.3/§4 |
| M7 | accept | Tờ «Hội đồng là gì» thêm ví dụ 3 bong bóng có nhãn «Ví dụ minh họa, không phải lời khuyên cho bạn», và dòng «Giá, kỳ hạn và cách hủy xem ở màn gói». **Chữ mới chưa qua rà soát nội dung** | gf-Chip-Council |
| M8 | compromise | Giữ mặc định bật vì bộ chấm dùng cùng nhà cung cấp AI với cuộc chat (nhà cung cấp A); lần đầu hiện chip có dòng nhỏ «Bạn có thể tắt ở ⓘ»; nếu Owner chọn nhà cung cấp B (Gemini) thì **bắt buộc opt-in**. Đưa lên Owner (câu 7 viết lại) | thiết kế §5.4/§12 |
| M9 | accept | Hàng cài đặt dùng chính tên GF-13 «Gợi ý Người dẫn và Hội đồng» (không còn «Trò chuyện»); mục nằm trong nhóm Cá nhân hóa | gf-Sheet-Settings |
| M10 | accept một phần | Chip hiện ảnh đại diện + một dòng mô tả của Người dẫn (lấy từ roster v2; thiếu thì **không gợi ý**); câu «Cuộc trò chuyện này vẫn được giữ» và «Phòng mới dùng Nil như mọi cuộc trò chuyện» đặt trong tờ ⓘ, không đặt trên chip cho ngắn | gf-Chip-Guide, gf-Sheet-Settings |
| M11 | compromise | Giữ «quyền lợi của Premium» **một lần** trên chip Free (người mua cần sự trung thực, ba chân dung không thích lặp); tờ chỉ giữ dòng thực tế «Ai dùng được: tài khoản Premium» và bỏ câu lặp. Chủ đề tiền, mất việc, nợ, sức khỏe cụ thể **không** hiện chip Premium cho Free (vẫn hiện chip Hội đồng cho Premium); đổi cảnh mẫu Free sang chuyện không dính tiền | gf-Chip-Council, thiết kế §4 gate 7 |
| M12 | accept | Gộp vào M6 | |
| M13 | accept | Quy tắc cho bộ chấm: câu gợi ý có chủ đề phải đúng chủ đề kiểm duyệt (GF-18..25), không tự sinh; rà mô tả Người dẫn qua `nilaza-content-review` trước khi lên app | thiết kế §3, §11 |
| M14 | accept | Quy tắc: chip không bao giờ nằm trong thẻ chia sẻ hay bản xuất; thẻ Hội đồng chưa vẽ (ngoài phạm vi, ghi lại) | thiết kế §5 |
| M15 | accept | Chip dùng chữ «Vì sao?» (vùng chạm ≥ 44 px) thay vì ⓘ; tờ giữ tiêu đề | gf-Chip-Guide, copy-drafts |
| M16 | accept | Dòng giải thích dưới «Cùng lúc» và «Lần lượt»; avatar thật là điều kiện trước khi ra mắt | gf-Chip-Council |
| M17, M20 | defer | Ghi lại làm đề xuất cho lô sau, ngoài phạm vi gợi ý | |
| M18, M19 | defer / accept | M18 chuyển cho lô ví Nil (không sửa ở đây). M19: ghi rõ trong thiết kế và gf-Suppressed rằng khủng hoảng luôn ưu tiên cao hơn hết Nil (đã đúng thứ tự cổng §4) | gf-Suppressed |

## Vòng kiểm lại (08/12/2026, trên bản canvas `1796669163-bb4a`)

Ba chân dung giả định chịu ảnh hưởng nhiều nhất trả lời lại từng phát hiện P1 của mình. Cả ba chỉ đọc mã nguồn HTML của bản vẽ, **không dựng hình** — các nhận xét về bố cục chỉ là giả thuyết. Đây là chân dung giả định, **không phải người dùng thật**.

| Chân dung | Kết luận | Phát hiện cũ | Phát hiện mới |
|---|---|---|---|
| Người dùng cảm xúc (Hà, 29, đêm khuya) | duyệt kèm sửa | P-1, P-3, P-5, P-9: thỏa mãn · P-2, P-10, P-13: thỏa hiệp | ô câu hỏi Hội đồng (P2), công tắc Tắt (P3), câu Premium trên chip (P3) |
| Người tìm trí tuệ (Minh, 36) | duyệt kèm sửa | P-1, P-5, P-14: thỏa mãn · P-2, P-7, P-10, P-16: thỏa hiệp | mẫu chip quá nặng (P2), chi phí Nil ở chip Người dẫn (P2), lời công khai viết ba kiểu (P3) |
| Người mua Premium | duyệt kèm sửa | cả sáu P1 cũ: thỏa mãn hoặc thỏa hiệp | Hội đồng và màn Premium phải khớp về Nil (P2); «tối đa {N}» cần số và đơn vị thật (P2); lời mời trả tiền hiện trước giá trị cá nhân (P3) |

**Không còn P1 nào ở trạng thái «vẫn chặn».** Điều kiện chung của cả ba: mọi chữ giữ chỗ ({N}, mô tả Người dẫn, liên kết «#», avatar «TV/TK») phải là dữ liệu thật trước khi phát hành.

### Vấn đề mới và quyết định

| # | Mức | Vấn đề | Quyết định | Nơi sửa |
|---|---|---|---|---|
| N-1 | P2 | Mẫu hội thoại có chip ở gf-Chip-Guide (mất ngủ, «sợ điều mình sẽ biết») chính là loại căng thẳng mà gf-Suppressed iii bảo phải im; hai bản vẽ cùng sắc thái nhưng ngược hành vi (cả Hà lẫn Minh nêu) | **Chấp nhận.** Vẽ lại mẫu nhẹ hơn (chuyện quan hệ bình thường), thêm một câu giải thích mẫu nằm dưới ngưỡng 0,35 và một cặp ví dụ «nặng / nhẹ» ở gf-Suppressed; ghi rõ im 24 giờ áp dụng cho **mọi** cuộc trò chuyện | canvas vòng 7, thiết kế §4 |
| N-2 | P2 | Ô «Câu hỏi cho Hội đồng» tự chép tin nhắn cuối, trông như khối chữ cố định; chủ đề nhạy cảm chưa có quy tắc rỗng như chip Người dẫn | **Chấp nhận.** Vẽ thành ô sửa được có nút ×; chủ đề nhạy cảm: ô rỗng + nút «Mang tin nhắn vừa rồi sang» | canvas vòng 7, thiết kế §5.2 |
| N-3 | P3 | Công tắc Tắt mà dòng mô tả vẫn nói «Nilaza dùng AI để đọc…» | **Chấp nhận.** Khi tắt: «Đang tắt. Nilaza không dùng tin nhắn của bạn cho việc này.» | canvas, copy-drafts GF-14b |
| N-4 | P2 | Chip Người dẫn không nói gì về Nil; người dùng Free biết chi phí sau khi đã mở phòng | **Chấp nhận.** Câu GF-31 đặt ngay dưới nút chip | canvas vòng 7, thiết kế §5.1 |
| N-5 | P2 | Chưa vẽ thông báo một lần trước lần đọc đầu tiên (Hà: chấp nhận mặc định bật chỉ khi có thông báo này; đây là phần còn lại của P-10) | **Chấp nhận.** Vẽ một tờ nhỏ «Hiểu rồi» / «Tắt gợi ý» bằng nhau; với Gemini đây là tờ đồng ý, mặc định tắt | canvas vòng 7, thiết kế §5.4 |
| N-6 | P3 | Cùng một lời công khai viết ba kiểu; «Vì sao?» chưa nói nhãn chủ đề đã khớp | **Chấp nhận.** Một câu dùng chung (số tin nhắn, mục đích gồm đánh giá căng thẳng/độ nhạy cảm, hệ quả khi tắt); chủ đề không nhạy cảm thì nêu nhãn khớp | copy-drafts GF-13/14 |
| — | P3 | Chip Hội đồng của người Free còn câu «Đây là quyền lợi của Premium.» (cả Hà lẫn Minh lẫn người mua nêu) | **Chấp nhận một phần.** Bỏ câu này khỏi chip; chỉ giữ ở dòng «Ai dùng được» trong tờ. Chip có nhắc gói trả phí không bao giờ hiện trong khung giờ nhạy cảm | canvas vòng 7, copy-drafts GF-07 |
| — | P3 | Mô tả «hệ quả» của Aristotle nghe như thuyết hệ quả; mô tả Thấu cảm & Kết nối mơ hồ | **Chấp nhận.** «đức hạnh, mục đích sống và thói quen»; «các mối quan hệ, ranh giới và cảm xúc của những người liên quan». Vẫn cần rà nội dung trước phát hành | canvas vòng 7 |
| — | P2 | «Sẽ dùng tối đa {N} Nil» chưa có số thật; Hội đồng ở Premium có bao gồm Nil không | **Chuyển Owner** (câu hỏi 11); chặn phát hành, không chặn duyệt thiết kế | thiết kế §12 |
| — | P3 | Lời mời trả tiền hiện trước giá trị cá nhân | **Ghi nhận, hoãn.** Đã là tối đa 1 lần/30 ngày, chỉ chủ đề không nhạy cảm; theo dõi sau ra mắt | — |
| — | P2 | Chữ giữ chỗ: mô tả Người dẫn thật, avatar thật, liên kết thật, số {N} | **Điều kiện phát hành**, ghi trên canvas | thiết kế §13 |

Việc còn lại sau vòng này: **chưa chạy lại vòng thứ ba** sau khi bản canvas vòng 7 ra. Các sửa của vòng 7 là mô tả chữ/bố cục đã được chính chân dung chỉ ra, không đổi hướng thiết kế; nếu Owner muốn, có thể chạy lại một vòng ngắn trước khi giao mã.

## Quyết định cho Owner

1. **Mặc định bật hay chỉ khi bạn bật (M8):** đề xuất mặc định bật với nhà cung cấp A (cùng nhà cung cấp AI với chat), có dòng thông báo một lần ở chip đầu; nếu dùng Gemini thì bắt buộc bạn bật.
2. **Chuyện nhạy cảm: phòng mới trống (M5):** đề xuất phòng trống mặc định, có nút một chạm mang tin sang nếu bạn muốn.
3. **Hội đồng tốn Nil hay đã gồm trong Premium (M1):** cần bạn chốt; prototype chỉ ghi `{N}`.
4. **Không mời Premium khi chủ đề là tiền, mất việc, nợ (M11):** đề xuất áp dụng.
5. **Tên Người dẫn không dùng nhãn chủ đề (M4):** quy tắc cho lô roster v2.

## Chưa kiểm chứng

- Chưa thử trên người thật; chân dung là AI.
- Chưa xem ảnh dựng của board; nhận xét bố cục/độ nổi/chuyển động là giả thuyết.
- Chưa có chân dung nào đọc bản thiết kế chữ (`copy-drafts.json`) trực tiếp, chỉ đọc chữ trên board.
- Chữ mới thêm sau vòng này (ví dụ Hội đồng, dòng chi phí, dòng ⓘ, dòng công tắc) chưa qua `nilaza-content-review`.

## Quyết định của Owner sau nhóm khách hàng (08/12/2026)

Owner trả lời 12 câu (đầy đủ ở mục 12 của tài liệu thiết kế). Ba quyết định **đổi kết quả nhóm khách hàng** và **chưa được chạy lại**:

| Quyết định Owner | Đổi gì so với bản nhóm khách hàng đã xem | Rủi ro còn ghi nhận |
|---|---|---|
| Câu 1: mở phòng mới **mặc định điền sẵn** tin vừa rồi cho mọi chủ đề, có hàng chọn bỏ điền | Bỏ quy tắc «chủ đề nhạy cảm → phòng trống + nút Mang tin sang» (M5, P-3 của chân dung cảm xúc đã thỏa mãn nhờ quy tắc này) | Người ngồi cạnh có thể thấy tin riêng tư đã điền sẵn. Giảm nhẹ: hàng chọn luôn hiện ngay trên ô, chỉ điền chứ không gửi. **Đề nghị chạy lại chân dung cảm xúc trên bản vẽ vòng 8.** |
| Câu 2: Free thấy chip hội đồng; hội đồng cần Premium mang nhãn khóa/Premium | Chip không có câu bán hàng, nhưng nhãn khóa là tín hiệu trả phí trong khung trò chuyện (nhóm P-4 và M11 từng lo) | Giữ quy tắc: tối đa 1 lần/30 ngày, không bao giờ sau tiền/mất việc/nợ, không trong khung giờ nhạy cảm |
| Câu 11: hội đồng luôn tốn Nil, kể cả hội đồng mở cho Free | Thay câu «Đã gồm trong Premium»; dòng chi phí «Sẽ dùng tối đa {N} Nil» áp cho mọi người dùng | {N} phải là số thật; màn Premium và tờ Free phải nói cùng một điều về Nil |

Các câu còn lại theo đề xuất, không đổi kết quả nhóm.


## Owner duyệt bằng văn bản và việc chưa chạy lại (08/12/2026, lô GR1)

- **Owner duyệt bằng văn bản ngày 08/12/2026:** «Duyệt triển khai lô GR1 và deploy Edge Function.» Bản vẽ canvas vòng 9 (`guide-fit-2026-12-08`) đã được Owner duyệt trong chat cùng ngày. Lời duyệt này **không** gồm SQL/migration, đặt hay đọc bí mật, merge hay push vào `main`.
- **Nhóm khách hàng KHÔNG được chạy lại** trên ba quyết định hành vi do Owner đưa ra sau vòng chạy cuối (đã ghi ở mục trên):
  1. Mở phòng mới mặc định điền sẵn tin vừa rồi và mang theo bản tóm tắt cho mọi chủ đề (kể cả chủ đề nhạy cảm), có hàng chọn bỏ.
  2. Nhãn khóa/Premium trên chip hội đồng cho Free. **Trong lô GR1 chip hội đồng chưa có mã** (chờ ví Nil), nên quyết định này chưa tác động tới người dùng.
  3. Dòng chi phí Nil cho hội đồng. Cũng chưa có mã trong lô GR1 vì app chưa có Nil.
- Rủi ro đã biết từ quyết định 1 (người ngồi cạnh thấy tin riêng tư được điền sẵn) được giảm bằng hàng chọn luôn hiện trên ô nhập và việc chỉ điền chứ không gửi; **chưa kiểm chứng với người thật**.
- Vẫn như cũ: chân dung là AI, chưa thử trên người thật, chưa thử trên điện thoại Android thật, chưa thử chữ lớn 150%/200% trên máy.
