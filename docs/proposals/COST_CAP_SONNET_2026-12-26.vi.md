# Trần chi phí mỗi lượt đang làm Claude Sonnet bị bỏ qua (26/12/2026)

## Chuyện gì xảy ra

Trước mỗi **bước** của một chuỗi nhiều bước, máy chủ tính mức tốn nhất: `số chữ gửi đi / 3 × giá đầu vào + số token trả lời tối đa × giá đầu ra`. Nếu cộng với số đã chi mà vượt trần, bước đó bị bỏ qua (`cost_cap`) và model dự phòng trả lời. Trần mặc định: **0,02 USD**.

Claude Sonnet 5.5 giá 2 USD (vào) và 10 USD (ra) cho 1 triệu token ([bảng giá Anthropic](https://platform.claude.com/docs/en/about-claude/pricing), xem 26/12/2026). 2000 token trả lời đã bằng đúng 0,02 USD, nên chỉ cần gửi thêm một chữ là vượt trần.

## Ai bị ảnh hưởng

Chạy thử bằng bộ định tuyến thật với nhà cung cấp giả (26/12), chưa thử trên máy chủ.

| Nơi | Có chuỗi bước? | Sonnet có chạy? |
|---|---|---|
| Oracle, chat hạng Thường, Hội đồng, Hằng ngày, Tarot, Chiêm tinh: mặc định trong mã, hoặc tuyến soạn ở «Model chính & dự phòng» | Không | Có. Trần không áp |
| Cùng các tính năng đó, nếu bản đang chạy hoặc bản nháp soạn ở «Nhà cung cấp & Model» (chuỗi) hay là chiến dịch model, với ≥ 2000 token | Có | **Không** |
| Người dẫn hạng «Tri thức sâu» (9 người dẫn sách, cổ nhân): 8000 token, trần riêng 0,03 USD | Có | **Không, lần nào cũng vậy** (mặc định trong mã) |
| Ghi chú Tarot (700 token), Lời nhắn Thần số học (600 token) | Có | Có |
| Báo cáo Thần số học (4000 token) | Có | Có, vì hàm đặt trần riêng 0,10 USD |

Hai lưu ý:

- **Chạy thử & chấm điểm** không truyền trần riêng, nên chấm một bản nháp dạng chuỗi Sonnet 2000 token thực ra là chấm câu trả lời của model dự phòng.
- Hiện tính năng nhạy cảm còn bỏ qua Sonnet vì một lý do khác: mức dữ liệu của Anthropic (việc M1 trong hàng chờ Owner). **Làm M1 xong mà không nới trần thì các chuỗi trên vẫn bỏ qua Sonnet.**

**Chưa biết:** tuyến và hạng nào đang chạy hay nằm nháp trên máy chủ. Cần Owner cho đọc CSDL (chỉ đọc), câu lệnh ở cuối tệp.

## Đề xuất (chờ Owner duyệt)

1. **Trần mặc định 0,02 → 0,05 USD mỗi lượt.** Đủ cho 2000 token Sonnet kèm khoảng 45.000 chữ gửi đi. Đổi một hằng số trong mã, cần deploy lại các hàm AI (duyệt riêng). Bảng «Chi phí AI» còn đọc số 0,02 từ một hàm SQL, nên cần một migration nhỏ hoặc đổi Admin cho khớp.
2. **Hạng «Tri thức sâu»: trần 0,03 → 0,12 USD mỗi tin nhắn**, giữ 8000 token. Owner tự đổi được ngay ở Admin → Hạng model người dẫn → «Ngân sách mỗi tin nhắn», không cần deploy. Muốn rẻ hơn: giảm còn 4000 token và đặt trần 0,08 USD.
3. **Thêm ô «Trần chi phí mỗi lượt» trong Admin → Tính năng AI**, để tự chỉnh theo từng tính năng, không cần deploy (máy chủ đã nhận trường này, không cần SQL). Cần duyệt bản vẽ trước khi viết mã: [bản vẽ nháp 26/12](https://claude.ai/artifact/UyhXpoqEUT3RMFJzgPUJ8y#page-admin-cost-cap-2026-12-26).

Bản vẽ giải quyết ba điều: ô nằm ngay cạnh hạn mức và thời gian chờ (không phải đi tìm màn khác); ngay khi nhập, thấy bước nào của chuỗi sẽ bị bỏ qua và người dùng sẽ nhận câu trả lời nào; trần cao hơn được nhắc lại trong hộp phát hành vì là khoản tốn thêm. Bảng kiểm bước cần Admin đọc chuỗi đang chạy và bảng giá; nếu muốn làm gọn thì có thể chỉ làm ô nhập và câu cảnh báo. Đây là màn nội bộ nên không qua bảng khách hàng giả định.

Trần là mức **tốn nhất dự kiến**, không phải số tiền thường chi. Ước lượng (chưa đo): một tin «Tri thức sâu» thường khoảng 0,02 đến 0,05 USD; mức tốn nhất khoảng 0,15 USD vì phần suy luận được cộng ngoài 8000 token và công thức dự kiến chưa tính phần đó.

Hoàn tác: đặt lại số cũ trong Admin hoặc revert mã.

## Đã sửa trong lô này (chỉ chữ Admin)

- «Tính năng AI»: bỏ «Chưa áp dụng — cần backend (bước A7)», hiện trần máy chủ đang áp.
- «Nhà cung cấp & Model»: bỏ «theo Tính năng AI» (ở đó chưa sửa được), nói rõ Sonnet 2000 token bị bỏ qua ở mức mặc định.
- «Suy luận ẩn»: bỏ «Chỉ áp dụng với OpenRouter».

## Câu lệnh đọc CSDL (chỉ đọc, cần Owner duyệt)

```sql
select feature, status, version, max_output_tokens, primary_provider, primary_model, steps
  from public.model_route_versions where status in ('active','draft') order by feature, status;
select feature, status, version, cost_cap_micro from public.ai_feature_configs where status in ('active','draft');
select status, version, config -> 'tiers' as tiers from public.ai_persona_model_tiers where status in ('active','draft');
select provider, enabled, allowed_data_class from public.ai_providers order by priority;
select c.feature, c.status, v.* from public.model_campaigns c
  join public.model_campaign_variants v on v.campaign_id = c.id where c.status in ('draft','running','paused');
```
