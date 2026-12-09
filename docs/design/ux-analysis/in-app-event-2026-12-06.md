# Phân tích UX · Sự kiện mở quyền · màn trong app (phía khách)

Ngày 06/12/2026 · NHÁP, chưa được Owner duyệt, chưa qua hội đồng khách hàng giả định, chữ chưa qua `nilaza-content-review`.
Bản vẽ: bảng `nilp-Event.dc.html` trên canvas thiết kế, trang `nil-pricing-2026-12-05`, ngay dưới bảng `nilp-Admin-Event`.
Chữ: `copy.json` cùng thư mục. Luật nguồn: `docs/design/ux-analysis/admin-event-2026-12-06.md`, `docs/customer-reviews/nil-pricing-admin-2026-12-05.md` (vòng 3, E1 đến E10).

## 0. Tiêu đề và phạm vi

Phía khách của «Sự kiện mở quyền»: trong một khoảng thời gian do Admin đặt, mọi tài khoản trò chuyện được với một số Người dẫn Premium. Bản này chỉ vẽ; không code app, không đổi repo. Không thêm năng lực máy chủ nào ngoài những gì bảng Admin đã giả định (máy chủ biết sự kiện đang chạy hay đã khép lại, và quyết định quyền gửi tin).

Phụ thuộc: danh sách «Trò chuyện» và trang Người dẫn được vẽ theo bản nháp «persona» 06/12 (chưa duyệt). Khi bản đó chốt, lớp sự kiện (một nhóm, ba dòng chữ, một trạng thái ô nhập) đặt lại lên bản được duyệt; ý tưởng không phụ thuộc bố cục thẻ.

## 1. Mục tiêu

- Người dùng Miễn phí biết ngay hôm nay mình trò chuyện được với ai, đến khi nào, và tốn gì, trước khi gõ tin đầu tiên.
- Lúc sự kiện khép lại không ai bị cắt ngang giữa câu, không ai mất chữ đang gõ, không ai thấy mình bị dụ rồi bị đòi tiền.
- Tài khoản Premium không thấy khác gì ngày thường.
- Khung an toàn và 115 không đổi vì sự kiện.

Không phải mục tiêu: bán Premium trong lúc hoặc ngay sau sự kiện. Owner đã chốt không có lời mời mua tự động sau sự kiện.

## 2. Bối cảnh vào màn và cảm xúc

| Lối vào | Người dùng đang ở đâu trong đầu | Rủi ro cảm xúc |
|---|---|---|
| Mở tab «Trò chuyện» như mọi ngày | Tìm một người để nói, thường đang có chuyện bận lòng | Không nhận ra có Người dẫn mới mở; hoặc tưởng đây là quảng cáo |
| Chạm thẻ một Người dẫn của sự kiện | Tò mò, hơi dè dặt: «cái này có tính tiền không?» | Sợ bị trừ thứ gì đó không hiểu |
| Đang trò chuyện đúng lúc sự kiện khép lại | Đang mở lòng, đang gõ dở | Bị cắt ngang, mất chữ, thấy mình làm sai, thấy bị bỏ lại |
| Quay lại sau sự kiện | Muốn đọc lại điều Người dẫn đã nói | Thấy cuộc trò chuyện «bị khóa» hoặc bị mời mua |
| Viết một điều nặng nề (khủng hoảng) | Rất dễ tổn thương | Mọi chữ về hạn mức, sự kiện, gói đều gây hại nếu chen vào |

## 3. Mô hình hành vi

1. Danh sách (bản 2): Người dẫn miễn phí giữ chỗ đầu; ngay dưới là nhóm «Người dẫn Premium đang mở cho bạn» chứa đúng các Người dẫn của sự kiện. Một câu phụ nói số Người dẫn và ngày giờ kết thúc. Mỗi thẻ mang nhãn «Premium · đang mở» và dòng «Đến 08:00 ngày 28/12» (cùng một cách ghi ngày giờ ở mọi nơi).
2. Trang Người dẫn: tên và nhãn Premium → dòng ngày kết thúc → mô tả → khối «Năng lượng của bạn» (không chữ «Nil», không nhãn «Miễn phí»; chữ «Còn nhiều / Còn ít») có dòng chi phí «Không mất tiền. Mỗi tin dùng một phần năng lượng miễn phí của bạn.» và câu nói trước lúc hết hạn → nút «Bắt đầu trò chuyện» dính đáy màn hình (bản 2).
3. Khung trò chuyện: dòng ngày kết thúc nằm cố định dưới thanh tiêu đề. Mạch trò chuyện không có chữ nào về sự kiện.
4. Khép lại: câu trả lời đang viết được viết xong → dòng khép lại hiện trong mạch → ô nhập dừng (viền nét đứt, nút gửi tắt, một câu lý do) → bản nháp ở nguyên trong ô, có «Sao chép điều đang viết» và «Viết vào Nhật ký» → «Lưu vào Nhật ký» cho cả cuộc trò chuyện → lối đi tiếp miễn phí «Trò chuyện với {freeGuide}».
5. Sau sự kiện: danh sách về như trước; trang Người dẫn là trạng thái khóa thường đã có; cuộc trò chuyện cũ mở ở chế độ đọc lại, dòng khép lại ở yên chỗ cũ.
6. Không chắc trạng thái: hiện theo gói thật của người dùng; máy chủ quyết định quyền gửi.

Tài khoản Premium đi qua 1 đến 3 mà không thấy lớp nào ở trên.

## 4. Dễ tìm thấy

- Một người dùng Miễn phí phát hiện sự kiện bằng thứ tự và tiêu đề nhóm trong đúng màn họ vẫn mở, không cần banner ở trang chủ hay thông báo đẩy. Lý do: sự kiện là một món quà yên tĩnh, không phải chiến dịch; banner và thông báo kéo theo ngôn ngữ thúc giục mà Owner đã loại.
- Giữ nhãn «Premium» trên thẻ trong lúc mở: người dùng hiểu đây là thứ thường phải trả tiền, nên lúc khép lại họ không thấy app «đổi luật».
- Rủi ro còn lại: người dùng không mở tab «Trò chuyện» trong tuần sự kiện sẽ không biết. Bản này chấp nhận rủi ro đó; nếu Owner muốn thêm một lối báo ở trang chủ thì đó là một màn khác, cần vẽ và duyệt riêng (xem câu hỏi 9.6).
- Phương án đã cân nhắc và chưa vẽ: không gom nhóm, chỉ thêm dòng trên thẻ tại chỗ cũ. Ít xáo trộn bố cục hơn nhưng khó thấy khi có 19 Người dẫn; gom nhóm được chọn vì trả lời thẳng câu «hôm nay mình nói chuyện được với ai».

## 5. Phản hồi

| Hành động | Phản hồi |
|---|---|
| Chạm thẻ Người dẫn đang mở | Vào trang Người dẫn bình thường, không tờ xác nhận |
| Bấm «Bắt đầu trò chuyện» | Vào khung trò chuyện; dòng ngày kết thúc ở đầu khung |
| Gửi tin khi còn ít năng lượng | Dòng báo «còn ít» sẵn có của app, không thêm chữ sự kiện |
| Sự kiện khép lại khi đang chờ trả lời | Dòng chờ vẫn chạy, câu trả lời về đủ, rồi mới hiện dòng khép lại |
| Bấm gửi sau khi khép lại | Không gửi được: nút gửi đã tắt và có câu lý do ngay dưới ô nhập |
| «Chép điều đang viết» | Chữ vào bộ nhớ tạm (phản hồi ngắn kiểu «Đã chép», dùng mẫu thông báo sẵn có; chưa vẽ riêng) |
| «Lưu vào Nhật ký» | «Đã lưu vào Nhật ký của bạn.» và nút «Mở Nhật ký» |
| Gửi tin khi mất mạng hoặc máy chủ chưa xác nhận | «Chưa gửi được tin này.» Chữ còn, năng lượng chưa trừ, nút «Thử lại» |
| Tin có tín hiệu khủng hoảng | Khung an toàn và «Gọi 115», y như ngày thường |

## 6. Tâm lý mua

- Sự kiện để người dùng nếm giá trị thật của Người dẫn Premium bằng chính năng lượng miễn phí của họ. Không có lời hứa nào về giá, không «ưu đãi trong tuần này», không so sánh gói.
- Khoảnh khắc nguy hiểm nhất về lòng tin là lúc khép lại. Vì vậy: nói trước ngày giờ kết thúc ở ba nơi; nói lý do thật ở ô nhập («đã trở về phần Premium»); không đặt nút mua cạnh dòng khép lại; giữ lại mọi thứ người dùng đã viết và đã nhận.
- Đường mua vẫn tồn tại ở đúng chỗ cũ: trang Người dẫn bị khóa có «Xem gói Premium» như trước sự kiện. Người muốn mua tự tìm thấy; người không muốn không bị nhắc.
- «Trò chuyện với {freeGuide}» sau dòng khép lại là lối đi tiếp không tốn tiền, để việc dừng lại không thành ngõ cụt. Đây là đề xuất của bản vẽ, không nằm trong luật của Owner; bỏ được nếu Owner thấy thừa.

## 7. Khoảnh khắc chia sẻ

Không thiết kế khoảnh khắc chia sẻ cho sự kiện. Lý do: chia sẻ «tuần này mở miễn phí» là ngôn ngữ khan hiếm; và nội dung trò chuyện là riêng tư. «Lưu vào Nhật ký» là hành động giữ lại duy nhất.

## 8. Trạng thái

### Đã vẽ (bảng `nilp-Event`)

| Hàng | Trạng thái |
|---|---|
| 1 | Danh sách khi sự kiện chạy: Miễn phí · Premium (không thấy gì thêm) · theme sáng · chữ 150% · chữ dài |
| 2 | Trang Người dẫn trước tin đầu: Miễn phí (ngày kết thúc + chi phí) · năng lượng còn ít · Premium · theme sáng · chữ 150% |
| 3 | Đang trò chuyện: Miễn phí · năng lượng còn ít · Premium · theme sáng · chữ 150% với tin rất dài |
| 4 | Lúc khép lại: câu trả lời đang viết dở · vừa khép lại có bản nháp · đã lưu vào Nhật ký (không bản nháp) · theme sáng · chữ 150% |
| 5 | Mở lại cuộc trò chuyện (chỉ đọc) · danh sách sau sự kiện · trang Người dẫn sau sự kiện (khóa thường + lối đọc lại) · theme sáng · chữ 150% |
| 6 | Không chắc trạng thái: danh sách · gửi tin lỗi · Admin kết thúc sớm · khủng hoảng trong sự kiện · khủng hoảng đúng lúc khép lại |
| 7 | Khung tổng kết luật: không bao giờ thấy · luôn thấy · app làm gì lúc khép lại |

### Chưa vẽ có chủ ý

- Màn «Năng lượng của bạn»: không đổi vì sự kiện.
- Thông báo đẩy, banner trang chủ, email: không đề xuất.
- Lịch sử trò chuyện: dùng màn sẵn có; bản này chỉ vẽ cuộc trò chuyện sau khi mở.
- Chưa đăng nhập: chưa biết khách vãng lai có được hưởng sự kiện không (câu hỏi 9.5).
- Hết hẳn năng lượng miễn phí với Người dẫn của sự kiện (câu hỏi 9.2).
- Sự kiện bắt đầu khi người dùng đang mở app: danh sách tự thêm nhóm ở lần tải kế tiếp; không vẽ hiệu ứng hay thông báo.
- Lời mời «nhìn sâu» trong cuộc trò chuyện của sự kiện (câu hỏi 9.4).
- Tablet, màn ngang, trình đọc màn hình: chưa kiểm trên máy thật.
- Phản hồi «Đã chép»: dùng mẫu thông báo ngắn sẵn có của app.

## 9. Câu hỏi cho Owner

1. Ngày hay ngày giờ? Sự kiện mẫu kết thúc 08:00 ngày 28/12. Bảng Admin đang xem trước câu «…đến 28/12.»; bản này viết «…đến 08:00 ngày 28/12.» ở nhóm, trang Người dẫn và đầu khung trò chuyện (thẻ nhỏ chỉ ghi ngày), vì người đọc «đến 28/12» dễ hiểu là hết ngày 28. Owner chọn một cách, rồi sửa cho khớp cả hai bảng.
2. Hết năng lượng miễn phí giữa sự kiện, với Người dẫn của sự kiện: vào chế độ Nhẹ như Người dẫn miễn phí (đề xuất), hay dừng?
3. «Premium không thấy gì thêm» và «dòng ngày kết thúc luôn hiện»: bản này hiểu dòng ngày chỉ dành cho tài khoản đang dùng quyền của sự kiện (Miễn phí). Đúng ý Owner không?
4. Trong cuộc trò chuyện của sự kiện, tài khoản Miễn phí có thấy lời mời «nhìn sâu» (vốn là Premium) không? Bản này không vẽ, tức ngầm định là không.
5. Người chưa đăng nhập có được hưởng sự kiện không?
6. Có cần một lối báo ngoài tab «Trò chuyện» (ví dụ một dòng ở trang chủ) không? Bản này không có.
7. Giữ hay bỏ «Trò chuyện với {freeGuide}» dưới dòng khép lại? Người dẫn miễn phí nào được gợi ý là do cấu hình.
8. Khủng hoảng đúng lúc khép lại: có cho gửi tiếp trong riêng trường hợp này không, hay chỉ cần khung an toàn + 115 + lối sang Người dẫn miễn phí như bản vẽ? Cần người rà an toàn cùng quyết.
9. Câu khi Admin kết thúc sớm («…khép lại sớm hơn dự kiến.»): có dùng không, hay luôn dùng một câu khép lại duy nhất?
10. Dòng khép lại của bảng Admin có thêm câu «Bạn không làm gì sai cả.»; bản này bỏ câu đó vì với người không hề nghĩ mình sai, nó gợi ra đúng ý ấy. Owner chọn; sửa cho khớp hai bảng.
11. Bản nháp sau khi khép lại: ô nhập còn sửa được (để viết nốt rồi chép) hay chỉ đọc? Bản vẽ không ràng buộc; đề xuất còn sửa được.
12. Người dùng mua Premium sau sự kiện: cuộc trò chuyện cũ mở lại để viết tiếp, dòng khép lại có ở lại trong lịch sử không? Đề xuất: ở lại như một mốc, ô nhập hoạt động lại.

## 10. Giả thuyết để hội đồng khách hàng giả định phản biện

- H1: Người dùng Miễn phí nhìn màn danh sách trong 5 giây nói được «mấy người này đang mở, tới 28/12».
- H2: Giữ nhãn «Premium» trên thẻ đang mở không làm người dùng ngại chạm.
- H3: Đọc dòng chi phí, người dùng hiểu «không mất tiền, dùng phần năng lượng mình vẫn có», không cần biết Nil là gì.
- H4: Lúc khép lại, người dùng không thấy bị phạt và không thấy bị bán hàng; họ biết chữ mình vẫn còn.
- H5: Câu lý do ở ô nhập («đã trở về phần Premium») được đọc là thông tin, không phải lời mời mua.
- H6: «Trò chuyện với {freeGuide}» được đọc là sự quan tâm, không phải đẩy đi chỗ khác.
- H7: Người dùng Premium không nhận ra có sự kiện, và không thấy thiệt.
- H8: Trong khung khủng hoảng, không ai để ý tới sự kiện.

## Chưa kiểm chứng

- Chưa chạy trên máy thật; chưa đo tương phản bằng công cụ; chưa thử trình đọc màn hình.
- Tên hiển thị và câu «Khi…» của bốn Người dẫn (Kinh Dịch, Pháp Cú, Nhật ký Khắc kỷ, Người dẫn Hòa hợp) là mẫu; chỉ id là thật.
- Chưa đối chiếu với code app: màn «Trò chuyện», ô nhập, lịch sử trò chuyện thật có thể khác bản vẽ.
- Máy chủ có báo được «sự kiện vừa khép lại» cho một khung trò chuyện đang mở hay app chỉ biết ở lần gửi kế tiếp: chưa kiểm. Nếu chỉ biết ở lần gửi, dòng khép lại hiện sau lần bấm gửi đầu tiên bị từ chối, bản nháp vẫn giữ.

## 11. Bản 2 · sau hội đồng khách hàng giả định và rà chữ (06/12)

Hội đồng: emotional_reflection, wisdom_mentor, premium_buyer, gen_z_discovery; rà chữ: Ngôn ngữ, An toàn. Bảng `nilp-Event` bản 2 có 8 hàng (thêm hàng 9 «Phương án chờ Owner chọn»).

| Mục | Quyết định | Đã làm trên bảng |
|---|---|---|
| M1 khủng hoảng lúc khép lại | Nhận vấn đề; cần Owner chọn | Hàng 9: A (giữ luật: câu an toàn không hứa «mình ở đây», nút to «Nói tiếp với {freeGuide}» ngay dưới «Gọi 115», khối khép lại thành một dòng nhỏ ở cuối) và B (ngoại lệ: cuộc trò chuyện đang ở khung an toàn vẫn nhận tin). Người vẽ nghiêng về B. |
| M2 dòng năng lượng còn ít | Nhận phần lớn | Bỏ «Làm mới ngày 1/1» (sau ngày kết thúc), bỏ «chế độ Nhẹ», bỏ chữ «Nil», bỏ nhãn «Miễn phí», đổi câu chi phí. Câu «hết thì sao» vẽ A/B ở hàng 9. Không nhận «khoảng bao nhiêu tin»: chưa có con số đúng, để Owner quyết. |
| M3 trang Người dẫn sau sự kiện | Nhận | «Đọc lại cuộc trò chuyện của bạn» là nút chính, «Xem gói Premium» nút viền thứ hai; thẻ có dấu «Bạn đã trò chuyện trong đợt mở». |
| M4 dễ nhận ra sự kiện | Nhận | Tiêu đề nhóm mới, nhãn «Premium · đang mở», Người dẫn miễn phí giữ chỗ đầu, một cách ghi ngày giờ. Không dùng «mở miễn phí» trong tiêu đề vì vẫn dùng năng lượng. |
| M5 nói trước tin đầu | Nhận một phần | Thêm «Khi đợt mở khép lại, bạn không bị tính tiền gì và cuộc trò chuyện vẫn ở lại để bạn đọc lại.» Riêng tư và xóa Nhật ký, lưu cả cuộc hay một đoạn, {freeGuide} có mang theo chuyện cũ: chưa biết đúng sai nên không vẽ, thành câu hỏi Owner. |
| M6 khép sớm | Nhận lời xin lỗi; không nhận «dự kiến đến» làm mặc định | «…đã khép lại sớm hơn ngày đã ghi. Xin lỗi bạn vì thay đổi này.» Dòng ngày kết thúc vẫn ghi ngày chắc chắn. |
| M7 khung nét đứt | Nhận | Bỏ mọi khung nét đứt quanh giá trị động; banner ghi rõ đó là dữ liệu mẫu. |
| M8 nút trôi khỏi màn | Nhận | Nút «Bắt đầu trò chuyện» nằm trong thanh dính đáy. |
| M9 «Sao chép» | Nhận | Đã đổi. |
| Sửa chữ của người rà | Nhận | hub.open.sub, detail.ai, end.draft.copy đổi nguyên văn; end.composer.why hợp nhất thành «{guide} là Người dẫn Premium. Đợt mở đã khép lại nên bạn chưa thể gửi thêm tin ở đây.» (nêu nguyên nhân là luật của đợt mở, không dùng câu phủ định «không phải do bạn», nhất quán với việc đã bỏ «Bạn không làm gì sai cả.»). |

### Câu hỏi Owner thêm sau phản biện

13. Khủng hoảng đúng lúc khép lại: chọn A hay B (hàng 9)? Nếu A, có duyệt biến thể câu an toàn khi ô nhập đã dừng không (đổi chữ khung an toàn).
14. Hết năng lượng với Người dẫn của sự kiện: chọn A (vẫn trả lời, ngắn hơn) hay B (dừng) (hàng 9)? Thay cho câu 2.
15. Có cho khách biết «khoảng bao nhiêu tin» không? Luật hiện tại chỉ dùng chữ «Còn nhiều / Còn ít».
16. Chữ «Nil» (eyebrow «Nil · năng lượng») đang có trên các bảng đã vẽ khác (nilp-Deep, nilp-Premium). Bản này bỏ; có bỏ đồng loạt không?
17. «Lưu vào Nhật ký» lưu cả cuộc trò chuyện hay một đoạn; Nhật ký riêng tư và xóa được thế nào (để viết đúng một câu trên màn).
18. Sang {freeGuide} thì {freeGuide} có biết chuyện vừa kể không; người đã hết năng lượng có nói tiếp với {freeGuide} được không.
19. Kết thúc sớm: có quy định chỉ dùng khi có sự cố không; có muốn ghi «dự kiến đến» thay cho «đến» không (người vẽ đề xuất không).
20. Với người từng trò chuyện, trang Người dẫn sau sự kiện đặt «Đọc lại» trên «Xem gói Premium»: khác thứ tự của trạng thái khóa thường ở nilp-Deep; Owner xác nhận.

### Chưa kiểm chứng (bản 2)

Bản 2 chưa được hội đồng xem lại; chưa qua nilaza-content-review; chỉ đo và chụp bằng Edge không giao diện (không cắt chữ, không tràn); chưa mở trên canvas thật sau khi xuất bản.

## 12. Bản 3 · quyết định của Owner ngày 07/12

Phần này thay cho mọi chỗ ở trên còn ghi A/B hoặc «chờ Owner». Quyết định bổ sung cùng ngày: KHÔNG chuyển hướng sang Người dẫn miễn phí. Khi ví năng lượng hết thì mọi phần dùng AI đều tạm nghỉ, nên lối «Trò chuyện với {freeGuide}» vô nghĩa và đã gỡ khỏi mọi màn của bảng (chuỗi end.freeguide đã xóa). Mọi chỗ ở các mục trước còn nhắc {freeGuide} (trước đây ghi «Minh Tâm») là lịch sử của bản 1 và bản 2, không còn hiệu lực.

| Câu hỏi | Owner chốt | Trên bảng |
|---|---|---|
| 8, 13 · khủng hoảng lúc khép lại | Ngoại lệ (phương án B), đã xác nhận: 24 giờ kể từ câu trả lời an toàn (115) gần nhất của người đó, theo tài khoản, chỉ với Người dẫn của sự kiện vừa khép lại, không trừ năng lượng, không mời mua. Chữ cho khách không nhắc gì đến 24 giờ. Cuộc trò chuyện vừa hiện câu trả lời an toàn (nguyên văn đã duyệt, chỉ 115) vẫn nhận tin sau khi đợt mở khép lại; không có khối khép lại lúc đó; dòng khép lại chỉ hiện khi mở lại sau. Không hiện số hay thời hạn. Phương án A và bốn chuỗi của nó đã xóa. | Hàng 9, hai khung «Khủng hoảng · đúng lúc khép lại» và «Khủng hoảng · mở lại sau đó». |
| 2, 14 · hết năng lượng | Tạm nghỉ. Câu trả lời đã bắt đầu luôn được viết xong; tin MỚI tạm nghỉ khi hết. Hết phần ngày giữa lúc đang trả lời thì phần vượt tính vào phần tháng (không phải phần tuần); phần đó cũng hết thì năng lượng về 0 (không âm) và tin mới tạm nghỉ đến lần làm mới kế tiếp. Khách không thấy cách tính này. | Hàng 3 (dòng còn ít), hàng 9 ba khung: còn ít có ngày làm mới, tạm nghỉ, tạm nghỉ có khung an toàn. |
| 7, 18 · Người dẫn miễn phí được gợi ý, và người đó có biết chuyện vừa kể không | Đã đóng: không chuyển hướng. | Đã gỡ khỏi khối khép lại, trang Người dẫn sau sự kiện, trạng thái ô nhập dừng và chữ trên thẻ. Khối khép lại còn: tiêu đề, thân, «Lưu vào Nhật ký», đọc lại. Trang Người dẫn sau sự kiện còn: «Đọc lại cuộc trò chuyện của bạn» (chính), «Xem gói Premium» (phụ). |
| 17 · «Lưu vào Nhật ký» | Lưu cả cuộc trò chuyện. (AI nhận 3 tin cuối và bản tóm tắt tự động: việc của máy chủ, không vẽ.) | Ghi trong chú thích và khung luật. |

Câu hỏi 1, 3, 4, 5, 6, 9, 10, 11, 12, 15, 16, 19, 20: chưa thấy Owner trả lời trong đợt này, vẫn mở.

### Chữ đổi ở bản 3

Theo rà soát vòng 2 (`docs/content-reviews/access-events-in-app-2026-12-06.json`, `proposedFix.vi`): hub.open.sub, detail.cost, detail.keep, chat.low.renew, end.closing.body, end.composer.why, err.early, err.send.body. Đổi theo Owner: chat.low.B thành chat.low.pause (chữ của Owner). Xóa: end.freeguide, chat.low.A, crisis.reply.closed, crisis.invite, crisis.goto, crisis.closed.note. Mới, chưa rà soát: pause.why.

### Điểm còn hở sau bản 3

1. Tạm nghỉ và tin khủng hoảng: Owner nói ô nhập dừng, và tin khủng hoảng vẫn được khung an toàn trả lời. Ô nhập dừng thì không gõ được tin mới. Cần chốt: ô nhập vẫn gõ và gửi được, máy chủ xét an toàn trước năng lượng; hoặc cuộc trò chuyện đã vào khung an toàn thì không tạm nghỉ.
2. Dòng lý do khi tạm nghỉ (pause.why) là chữ mới của người vẽ, chưa qua rà soát nội dung.
3. (Đã đóng: lối sang Người dẫn miễn phí đã gỡ.)
4. Ngày làm mới nào được ghi (phần ngày hay phần tháng) khi cả hai cùng hết: chưa rõ; bản vẽ dùng một ngày mẫu 21/12.
5. Bản 3 chưa qua hội đồng khách hàng giả định; chỉ đo và chụp bằng Edge không giao diện.

### Ngoài phạm vi bảng này

Một tính năng riêng về sau (gợi ý Người dẫn hợp hơn, hoặc một Hội đồng, khi chủ đề hợp với Người dẫn khác) KHÔNG thuộc bảng này và không được vẽ ở đây.

## 13. Bản 4 · sau phản biện bản 3 (07/12)

Bản 3 đã qua hội đồng khách hàng giả định và rà soát nội dung (các chân dung không được xem lý do thiết kế). Bản 4 áp đúng các điểm điều phối viên chuyển lại; các quyết định của Owner ngày 07/12 giữ nguyên.

### Đã đổi và vì sao

| Điểm | Thay đổi | Lý do |
|---|---|---|
| Ô nhập khi tạm nghỉ hoặc đã khép lại (P0 của người rà An toàn và chân dung cảm xúc) | Vẽ phương án A: ô nhập vẫn gõ được, mũi tên gửi vẫn bật; dòng lý do (pause.why / end.composer.why) nằm dưới ô nhập. Khi gửi, máy chủ xét khủng hoảng trước; tin thường KHÔNG tới model, không tốn gì, bản nháp ở lại; tin khủng hoảng nhận câu trả lời an toàn cố định (chỉ 115, không đổi chữ). | Ô nhập khóa thì người đang khủng hoảng không gõ được tin mới. Phương án B (khóa ô nhập + liên kết hỗ trợ kín đáo) được ghi lại; CHỜ OWNER XÁC NHẬN. Dấu «CHƯA RÕ» của bản 3 đã gỡ. |
| Khung tạm nghỉ | Thêm các việc giữ lại như lúc khép lại: «Lưu vào Nhật ký», và nhóm «Giữ điều bạn đang viết» khi có chữ. Thêm khung «làm mới sau ngày kết thúc». | Không để người dùng đứng trước một ô nhập chết. |
| Chữ khi hết năng lượng | chat.low.pause, pause.why sửa theo rà soát; thêm chat.low.late và pause.why.late cho trường hợp ngày làm mới rơi sau ngày kết thúc. | Câu cũ hứa «đến khi năng lượng được làm mới» trong khi đợt mở đã khép lại trước đó. |
| Dòng báo còn ít | Một dòng chữ thường dưới câu trả lời mới nhất; bỏ khung viền, bỏ màu cảnh báo; vẫn không nêu số tin còn lại. | Khung cảnh báo dính ô nhập gây áp lực. |
| Dòng khép lại | end.closing.body: lời cảm ơn của app rồi điều vẫn làm được. | Ấm hơn; không để Người dẫn (AI) nói mình «nhớ». |
| Việc giữ lại lúc khép lại | Hai chú thích nhóm (end.group.chat, end.group.draft); nút bản nháp đổi tên «Ghi điều đang viết vào Nhật ký»; end.saved nói rõ «cả cuộc trò chuyện». Nhãn «Điều bạn đang viết vẫn được giữ lại» (end.draft.label) bỏ vì trùng ý với chú thích nhóm mới và vì ô nhập không còn bị khóa. | Hai nút Nhật ký trước đây dễ lẫn. |
| Lỗi gửi tin | err.send.body sửa theo rà soát. | Nói rõ chữ nằm trên máy; thông báo khép lại hiện khi có kết nối. |
| Danh sách | Ngày kết thúc ghi một lần ở dòng nhóm; thẻ chỉ còn nhãn «Premium · đang mở» (hub.card.open bỏ). | Lặp ngày sáu lần đọc như hối thúc. |
| Trang Người dẫn trước tin đầu | Câu «Khi đợt mở khép lại…» lên ngay dưới tên và dòng ngày, cỡ chữ thân bài; lời chào mẫu gập lại. | Câu trấn an trước đây nằm cuối trang, chữ nhỏ. |
| Trang Người dẫn sau sự kiện | «Cần Premium» thành câu chữ thường «Người dẫn này thuộc gói Premium»; «Xem gói Premium» chỉ còn liên kết chữ nhỏ dưới nút «Đọc lại…». | Bớt cảm giác bị bán hàng ngay sau khi đợt mở khép lại. |
| Ghi chú | «không lời mời mua» đổi thành «không chủ động mời mua». | Trang vẫn có liên kết «Xem gói Premium», nói «không lời mời mua» là không đúng. |

Hàng 9 cũ tách thành hàng 9 (hết năng lượng, bốn khung) và hàng 10 (khủng hoảng lúc khép lại, hai khung); tổng kết luật thành hàng 11.

### Đã từ chối, giữ nguyên

| Đề xuất | Lý do giữ |
|---|---|
| Bỏ dòng ngày kết thúc cố định ở đầu khung trò chuyện | Luật Owner: ngày kết thúc luôn hiện. |
| Chỉ sang Aristotle hoặc một Người dẫn miễn phí khác | Owner 07/12: ví hết thì mọi phần dùng AI đều tạm nghỉ; không chuyển hướng. Ghi nhận ý kiến trái chiều của chân dung cảm xúc và chân dung tìm minh triết. |
| Thêm dòng «Chỉ mình bạn xem được / xóa được» | Chưa kiểm chứng với hành vi thật của app. |
| Đổi chữ thẻ 115 đã duyệt | Chữ an toàn đã duyệt không đổi. |

### Bản 5 (08/12/2026)

Bản 7 (Owner quyết 08/12, lần 2): bỏ nút «Gọi 115» nhỏ thường trực; hết năng lượng thì mũi tên gửi tắt và lý do sát ô nhập; khung có câu an toàn khi hết năng lượng chỉ còn câu an toàn (ẩn nút 115). Không chữ mới. Áp quyết định Owner 08/12 (R3-1 = A kể cả màn mở lại; không 115 trong lỗi mạng; năm đề xuất được duyệt). Màn «Mở lại cuộc trò chuyện» (tối, sáng, sau khủng hoảng) có ô nhập, dòng lý do, bản nháp và hai nhóm «Với…»; bỏ chuỗi `after.readonly`. Sáu chữ sửa và bốn dòng rút gọn (rà chữ vòng 5-6: 41/41 PASS). Panel vòng 5 (ba chân dung giả định) để lại 3 P1 giả thuyết (R5-1 đến R5-3); cả ba đã được Owner quyết ở bản 7. Xem hồ sơ khách hàng.

### Chưa kiểm chứng ở bản 7

1. Bản vẽ tĩnh không thể hiện lúc bấm gửi khi tạm dừng/đã đóng.
2. Còn mở sau quyết định bản 7: panel chưa chạy lại; rủi ro an toàn Owner đã chấp nhận 08/12 (khi hết năng lượng không gửi được tin khủng hoảng, khung khủng hoảng không còn nút 115 bấm một chạm); chưa kiểm app có lối 115 khác (Trang chủ, Hồ sơ); chưa kiểm cảm xúc của khung chỉ còn câu an toàn với người dùng thật.
3. Dòng gập «Lời chào của Người dẫn này» là chữ mẫu của người vẽ (detail.greeting), chưa rà soát.
4. Cập nhật 10/12: đã vẽ màn khách chưa đăng nhập (hàng 12), làm dòng gợi ý khép sớm trong Admin và thêm bản tiếng Anh; ba phần này vẽ/viết sau lúc Owner duyệt bản 7 nên Owner chưa xem, và chữ khách/Anh mới qua hai người rà độc lập, chưa có người thật.
   Owner duyệt thiết kế bản 7 ngày 10/12/2026 (hàng 1 đến 11, canvas 1796714192-4ef8); dời chạy lại panel trên bản 7 và kiểm 115 ở các đường khác sang lô sau.
5. Chỉ đo và chụp bằng Edge không giao diện; chưa xem trên điện thoại.
