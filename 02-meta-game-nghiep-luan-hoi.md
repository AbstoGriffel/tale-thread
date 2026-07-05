# Thiết Kế Meta-Game — Hệ Nghiệp & Luân Hồi

> Lớp **META**: Nghiệp (thang 5 điểm), Điểm Cuộc Đời, màn Diêm Vương, luân hồi & thân phận, Loadout, danh hiệu, hai đường kết cục, oan gia hai chiều, kết thúc sớm & sám hối.
> Lớp một-kiếp: doc 03. Kiến trúc dữ liệu: doc 05. Nền nghiên cứu: doc 01. Kiếm tiền: doc 04.
> Cập nhật: 03/07/2026. Identifier trong doc = English snake_case (quy ước doc 05 §2).

---

## 1. Nguyên tắc thiết kế

- Mỗi New Game là một lần đầu thai; tò mò "lần này mình là ai, sống ra sao, chết thế nào".
- Vật phẩm/danh hiệu/phù hộ đổi *luật vận hành* một kiếp, không đổi con số (doc 01 luật 1).
- Cái chết là màn chuyển cảnh có kịch bản, nhớ kiếp vừa sống. Không kiếp nào lãng phí.
- Thứ mang qua kiếp: `karma`, danh hiệu, phù hộ, sổ nhân duyên (oan gia + tri kỷ).
- Cái chết, kết cục, truyện đã vọng bóng, mối duyên đã gỡ — đều là sưu tầm.
- **Nghiệp đo THIỆN–ÁC. Điểm Cuộc Đời đo ĐẦY–VƠI. Hai trục độc lập** — ác nhân vẫn có thể sống một kiếp "điểm cao".

---

## 2. Hai lớp Nghiệp

**`life_karma` — Cân Thiện–Ác (trong một kiếp).** Tổng có dấu từ các lựa chọn được gắn nhãn, reset mỗi kiếp, hiện khi chơi. Cuối kiếp quy về **xu hướng kiếp**: `good` (≥ +20) / `neutral` / `evil` (≤ −20) *(ngưỡng mẫu)*.

**`karma` — Cân Nghiệp (meta, xuyên kiếp).** Thang **0–10, khởi đầu 5**. Kết toán mỗi kiếp theo luật hysteresis:

| Xu hướng kiếp vừa rồi | `karma` kiếp sau |
|---|---|
| `evil` | −1 (min 0) |
| `good` | +1 (max 10) |
| `neutral` | kéo **1 bậc về 5** |

→ Thử ác *một* kiếp cho biết: 5 → 4, kiếp sau chơi thường là về lại 5. Chỉ ai **liên tục** chọn route ác mới tụt sâu; leo lại từ 0 về 5 mất ~5 kiếp — chuộc lỗi là một hành trình, đúng chất luân hồi. Nghi thức Sám Hối (§11) gỡ thêm được một phần.

**Action tagging** (delta mẫu cho `life_karma`): Ác lớn −15 (giết người, phản huyết thống) · Ác vừa −5 (lừa gạt, đánh người) · Ác nhẹ −2 · Trung tính 0 · Thiện nhẹ +2 · Thiện vừa +5 (trung thực khi bị cám dỗ) · Thiện lớn +15 (cứu mạng, độ lượng với oan gia).

---

## 3. Bậc Nghiệp & hệ quả

| Bậc (`karma_tier`) | `karma` | Diêm Vương | Pool đầu thai | Độ khó | Nội dung mở |
|---|---|---|---|---|---|
| **Phúc** `blessed` | 9–10 | Tán thán | Thiên cao sang/an nhàn | Nhẹ | Nhánh thiện, gần đường Đạo |
| **Thiện** `good` | 7–8 | Khích lệ | Hơi nghiêng phúc | Nhẹ–vừa | Phổ thông + nhánh thiện |
| **Trung** `neutral` | 5–6 | Trung dung | Cân bằng, đủ 3 ô | Chuẩn | Phổ thông |
| **Ác nhẹ** `minor_evil` | 4 | Cảnh cáo (lần đầu) | Thêm ô nợ nghiệp | Nhỉnh | Oan gia lẻ tẻ |
| **Đọa** `fallen` | 2–3 | Quở trách | Thiên kiếp nợ nghiệp, giàu kịch tính, thưởng cao | Cao | Nhánh tối/châm biếm |
| **Ma đạo** `demonic` | 0–1 | Trục xuất / thách đấu | Kiếp hardcore (tật nguyền, thời loạn, bị săn) | Rất cao | Đường Ma, nội dung hắc ám độc quyền |

---

## 4. Điểm Cuộc Đời (`life_score`)

Trục thứ hai, tách khỏi nghiệp: đo một kiếp **đầy** tới đâu.

- **Thành phần (data-driven, trọng số ở bảng):** thọ (`longevity`) · con cháu (`offspring`) · công danh (`fame`) · của cải (`wealth_peak`) · truyện vọng bóng (`tales`) · duyên đã gỡ (`bonds_settled`) · cách chết hiếm (`death_rarity`)…
- **Reveal kiểu Balatro:** ở màn Diêm Vương, từng thành phần **sáng lên tuần tự, cộng dồn thấy được** — người chơi thấy vì sao kiếp này 8.200 điểm (doc 01 luật 7).
- **Thẻ chia sẻ:** kết quả nén thành 1 card (thân phận, năm sống, cách chết, truyện, điểm) — chính là công cụ viral số 1 của doc 04. Kèm watermark.
- **Lăng kính tính điểm:** một số danh hiệu **đổi công thức** (§6) — cùng pool content, mục tiêu sống khác hẳn.

---

## 5. Màn Diêm Vương Phán Xử

Mỗi lần chết, trước khi đầu thai:

1. **Sổ Nghiệp** — từng dòng `life_karma` sáng lên ("Năm 24 lừa người bán vàng −5", "Năm 50 cứu trẻ đuối nước +15").
2. **Điểm Cuộc Đời** — từng thành phần sáng lên, cộng dồn (§4).
3. **Diêm Vương nói một câu theo kiếp vừa rồi** — hàng đợi ưu tiên có điều kiện (cách sống, cách chết, thành tựu), ưu tiên câu chưa xuất hiện (bài Hypnos/Hades).
4. **Reveal Sổ Truyện** — "Kiếp này con đã vọng bóng: *Ăn Khế Trả Vàng*…" → vào bộ sưu tập.
5. **Reveal nhân duyên (vỡ òa)** — các mối duyên nghiệp đã chạm trong kiếp được gọi tên: *"Người lạ xin nước năm con bốn mươi tuổi — chính là kẻ con từng hại hai kiếp trước. Con đã đãi cơm. Nợ ấy, đã cắt."* (§10 — trong kiếp người chơi chỉ thấy cảm giác, chết mới biết ai là ai.)
6. **Cảnh cáo** khi lần đầu chạm bậc Ác nhẹ; **chốt `karma`** → nắn pool thân phận kiếp sau; xuất **thẻ chia sẻ**.

---

## 6. Loadout — Danh hiệu & Phù hộ

Trước mỗi kiếp trang bị **1 danh hiệu + 1–2 phù hộ**. **Chuẩn tối thiểu: mỗi món phải đổi một LUẬT** — không có buff "nới nhẹ" đơn thuần (doc 01 luật 1). Hiệu ứng phải **hiện lên lúc kích hoạt** (lá sáng / một dòng chữ — bài legibility Balatro).

Sáu archetype — mỗi archetype = **một hook engine duy nhất**, thêm danh hiệu mới chỉ là thêm data:

| `archetype` | Tên | Hook engine | Ví dụ |
|---|---|---|---|
| `content_garden` | **Mở vườn nội dung** | mở nhóm Tale Thread / storylet | *Thần Văn*: thread nho sinh, thi cử · *Thần Võ*: thread võ/loạn · *Thần Tài*: thread thương hồ |
| `check_swap` | **Đổi chỉ số phán định** | đổi stat dùng để check / mở đường giải mới | *Cao tăng đắc đạo* `enlightened_monk`: giải sự kiện hiểm bằng `charm` thay `strength` |
| `draw_rule` | **Đổi luật bốc bài** | sửa filter / weight / số lá rút | *Phúc tinh chiếu mệnh*: mỗi stage bốc 2 lá **chọn 1** · *Thần Tài*: weight lá tài lộc ×2 |
| `death_rule` | **Đổi luật chết** | sửa túi death card / cho reroll | *Mạng lớn*: lần đầu rút trúng death card mỗi kiếp được phán định lại · *Thân cò*: card bệnh nhẹ đi, card lao lực nặng lên |
| `score_lens` | **Lăng kính tính điểm** | đổi trọng số `life_score` | *Đạo sĩ*: điểm từ thanh tĩnh, công danh ≈ 0 · *Trưởng tộc*: điểm gia tộc ×1.5 |
| `bond_rule` | **Đổi luật nhân duyên** | sửa filter quét sổ quan hệ | *Tri kỷ tiền định*: mở kiếp với 1 soul `karmic_bond` cao xuất hiện sớm · *Nợ đòi sớm*: oan gia tới nửa đầu đời · *Túc mệnh thông* `past_life_sight` (hiếm): gỡ sương mù, **nhớ** ai là ai |

**MVP chọn 3:** archetype 1 + 3 + 5 (đủ ba trục: *nội dung gì / vận mệnh ra sao / sống vì cái gì*, toàn hook rẻ). Danh hiệu mang tính tình huống — lợi cho thân phận này, trung tính với thân phận khác — để khuyến khích đổi loadout.

**Phù hộ:** thu thập qua hệ triệu hồi (tích "hương hỏa" bằng cách chơi); khe 1–2. **Danh hiệu:** earn từ achievement (§7).

---

## 7. Danh hiệu / Achievement

- **Phân tầng:** Thường → Hiếm → Truyền thuyết. Mọi achievement kèm một mẩu chuyện (dạy lore). Tầng Hiếm+ tặng danh hiệu trang bị được (§6); tầng Thường = badge + story.
- **Nhóm:** Đức/Đạo · Nghiệp/Ma · Sổ Truyện · Cách chết · Nhân duyên · Thân phận.
- **Vòng khép:** hành động/kết cục → achievement → danh hiệu → loadout → nghiêng kiếp sau.

| Nhóm | Danh hiệu | Điều kiện (mẫu) |
|---|---|---|
| Nghiệp/Ma | *Diêm Vương Cảnh Cáo* | lần đầu chạm bậc Ác nhẹ |
| | *Ác Nhân Truyền Kiếp* | 3 kiếp liên tiếp xu hướng `evil` |
| | *Hôn Thế Ma Vương* | đạt kết cục đường Ma |
| Đức/Đạo | *Tích Thiện Chi Gia* | bậc Phúc qua nhiều kiếp |
| | *Đắc Đạo* | đạt kết cục đường Đạo |
| Nhân duyên | *Oan Oan Tương Báo* | chết dưới tay oan gia do mình tạo |
| | *Tam Sinh Tam Thế* | gặp lại một soul `affection` cao qua 3 kiếp |
| Sổ Truyện | *Thông Kim Bác Cổ* | sưu đủ một vườn cổ tích |
| Cách chết | *Bách Kiểu Tử* | sưu đủ N kiểu chết |

---

## 8. Luân Hồi & Chọn Thân Phận

- **Mỗi thân phận = một PACK content khép kín** (doc 05 §3.11): vài trăm lá chia đủ 11 stage, lá tử riêng, vườn tale riêng. Vào kiếp là chơi trong pool của pack tới chết — không nhảy pool giữa chừng.
- **Trong pack còn roll `origin` lúc sinh** (trai/gái, con trưởng/con út…): cùng phận nông dân, con gái út sống một tuổi thơ khác hẳn con trai trưởng — nhân sinh đa dạng ngay trong một thân phận.
- **N kiếp đầu:** random thân phận (kiếp 1 semi-scripted — backlog #1).
- **Sau N kiếp:** chọn 1 trong 3 ô = 3 pack, trọng số nắn bởi `karma` (`weight_by_karma_tier` — bậc cao nghiêng phúc; bậc thấp nghiêng nợ nghiệp). Người chơi luôn còn quyền chọn leo lên hay lún xuống. Ba ô **hé ra ngay ở cuối màn Diêm Vương** — cliffhanger kéo ván tiếp.
- **Realm khác (ngạ quỷ, súc sinh…) = pack với manifest realm riêng — DLC** (backlog #5).

---

## 9. Hai Đường Kết Cục Lớn

Đa số người chơi đi ở giữa, sưu tầm, chơi nhẹ. Hai cực là long-game:

- **Đạo — Giải Thoát:** `karma` bậc Phúc qua X kiếp liên tiếp + hóa giải hết oan gia tồn đọng + một "đạo quả" cuối. Kết: phá vòng luân hồi.
- **Ma — Hôn Thế Ma Vương:** `karma` bậc Ma đạo + sống sót chuỗi kiếp hardcore + thắng thử thách Diêm Vương. Khó hơn đường Đạo — một thành tựu xứng đáng. *(Bộ verb riêng cho route ác: backlog #2.)*

---

## 10. Oan Gia — nợ hai chiều, sương mù, vỡ òa

**Ghi nợ (engine tự log — doc 05 §7).** Mỗi *tương tác mạnh* trong kiếp (giết / phản bội / cứu mạng / yêu sâu / **bị** lừa / **bị** hại…) ghi một record kèm chiều: `direction: i_owe | owed_to_me`.

**Hai vị thế ở kiếp sau — cùng một bộ máy quét sổ:**

| | `i_owe` (mình nợ) | `owed_to_me` (nợ mình) |
|---|---|---|
| Kiếp sau | người lạ tìm tới **đòi** (chủ nợ, kẻ thù) | mình gặp lại kẻ xưa nay sa cơ — **mình cầm quyền phán quyết** |
| Lựa chọn | độ lượng/đền bù (hóa giải, +Thiện lớn) · trả treo (leo thang) | tha (+Thiện lớn, cắt vòng) · đòi (+Ác, vòng xoáy tiếp) · giúp |

→ Người chơi hiền vẫn vào vòng oan gia — từ **ghế nạn nhân**: bị phản bội kiếp này, kiếp sau được quyền tha hay đòi.

**Sương mù trong kiếp.** Không bao giờ báo "đây là oan gia". Chỉ render *cảm giác không tên* từ `affection` cũ: hận sâu → "sống lưng chợt lạnh"; thương sâu → "ấm áp không hiểu vì đâu". Mỗi kiếp vài người lạ cho cảm giác quen — **một số là oan gia, một số là tri kỷ tiền kiếp, không phân biệt được**. Đối xử tốt với một "cảm giác lạnh" là một cú đặt cược.

**Vỡ òa lúc chết.** Toàn bộ ai-là-ai reveal ở màn Diêm Vương (§5 nhịp 5). Amnesia = suspense lúc sống, phán xử = catharsis. Danh hiệu hiếm *Túc mệnh thông* (§6 archetype 6) gỡ sương mù cho ai muốn chơi thông tin đầy đủ.

**Leo thang:** trả thù → oan gia mạnh hơn kiếp kế. Tần suất & lực tỉ lệ với chiều sâu nghiệp ác tồn đọng.

---

## 11. Kết Thúc Sớm & Sám Hối

- **Buông Kiếp / Tuyệt Phận:** người chơi có thể kết thúc kiếp tại chỗ; game xác nhận bằng từ trong-thế-giới + thông điệp nhẹ về trân trọng cuộc sống. Diêm Vương phán từ bi mà nghiêm; cộng nghiệp nhẹ; lặp nhiều lần tạo ma sát tăng dần (mốc mẫu: 9 lần liên tiếp → debuff nhẹ, gỡ được).
- **Nghi thức Sám Hối (tự nguyện):** chép kinh thư pháp, nhạc thiền, nhịp thở chậm — gỡ một phần nghiệp, mang lại thanh thản. Ngắn, đẹp, không bắt buộc.
- **Tông:** từ bi, tĩnh, không sỉ vả — vừa là chất tâm linh của game, vừa là tài sản định vị văn hóa (doc 04).

---

## 12. Liên kết

- Lớp một-kiếp (stage, đèn sinh tồn, death model, Tale Thread & twist): **doc 03**.
- Kiến trúc dữ liệu (entity, sổ nhân duyên, engine loop, quy ước đặt tên): **doc 05**.
- Giọng kể & dẫn truyện: **doc 06**. Kiếm tiền: **doc 04**. Backlog: **doc 07**.
