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

**Đọc CSDL 28/12/2026 (Owner cho đọc, chỉ đọc):** route đang chạy của các tính năng viết chữ đều là chuỗi Sonnet 5.5 → DeepSeek; chưa bản trần nào được phát hành (có một bản nháp `persona_chat` 0,05 USD) nên áp mức mặc định 0,05; Anthropic ở mức «sensitive»; không có chiến dịch model. Theo cách tính của máy chủ, trước khi deploy 26/12 (trần 0,02) các bước Sonnet 2000 token này bị bỏ qua; nay chạy được. Hạng «Tri thức sâu» đang phát hành dùng DeepSeek → Xiaomi, 0,03 USD (việc CC7 trong hàng chờ). Chưa đọc nhật ký gọi model nên chưa thấy tận mắt model nào trả lời.

## Owner duyệt 26/12/2026 và đã làm trong mã

Owner duyệt cả ba phần và [bản vẽ](https://claude.ai/artifact/UyhXpoqEUT3RMFJzgPUJ8y#page-admin-cost-cap-2026-12-26) («Duyệt phương án»). Owner duyệt gộp 26/12 (PR #282) và deploy cùng ngày ([biên nhận](../release/cost-cap-deploy-2026-12-26/RECEIPT.vi.md)).

1. **Trần mặc định 0,02 → 0,05 USD mỗi lượt.** Đủ cho 2000 token Sonnet kèm khoảng 45.000 chữ gửi đi. Bảng «Chi phí AI» dùng hằng số của Admin (hàm SQL vẫn trả số cũ 20000; không cần migration).
2. **Hạng «Tri thức sâu»: 0,03 → 0,12 USD mỗi tin nhắn** (mức mặc định trong mã), giữ 8000 token. Nếu Admin đã phát hành bảng hạng riêng thì bảng đó vẫn thắng mức mặc định.
3. **Ô «Trần chi phí mỗi lượt (USD)»** trong Admin → Tính năng AI (0,001 đến 1 USD, để trống = mặc định). Máy chủ đã nhận trường này, không cần SQL. Ô chỉ ra bước nào của chuỗi đang chạy sẽ bị bỏ qua; hộp phát hành nhắc khi trần tăng. Bảng giá dùng để kiểm là bản sao của bảng máy chủ, có test giữ cho khớp.

**Thứ tự khi phát hành:** gộp vào `main` là Admin staging tự deploy và hiện mức 0,05 ngay, nhưng máy chủ chỉ áp sau khi deploy lại hàm. Nên duyệt gộp và deploy cùng lúc. Hàm cần deploy: `admin-ai-eval-run`, `ai-astrology-insight`, `ai-council`, `ai-daily-insight`, `ai-numerology-message`, `ai-numerology-report`, `ai-oracle-turn`, `ai-persona-chat`, `ai-tarot-reading`.

Trần là mức **tốn nhất dự kiến**, không phải số tiền thường chi. Ước lượng (chưa đo): một tin «Tri thức sâu» thường khoảng 0,02 đến 0,05 USD; mức tốn nhất khoảng 0,15 USD vì phần suy luận được cộng ngoài 8000 token và công thức dự kiến chưa tính phần đó.

Hoàn tác: đặt lại số cũ trong ô Admin, hoặc revert mã rồi deploy lại.

## Đã kiểm và chưa kiểm

- Đã kiểm trên máy: test bộ định tuyến và toàn bộ test hàm, test Admin, ảnh chụp màn hình với dữ liệu mẫu (máy tính và điện thoại).
- Chưa kiểm: Admin staging thật, CSDL thật, gọi model thật.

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
