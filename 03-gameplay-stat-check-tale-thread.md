# Thiết Kế Gameplay Một Kiếp — Stage, Đèn Sinh Tồn, Death Model, Stat-Check & Tale Thread

> Lớp **VI MÔ**: điều diễn ra trong một kiếp. Stage là đơn vị nhịp; đèn sinh tồn + death model tạo sức ép; stat-check là xương sống phán định; Tale Thread là nội dung đặc sắc.
> Lớp meta: doc 02. Kiến trúc dữ liệu: doc 05. Nền nghiên cứu: doc 01.
> Cập nhật: 03/07/2026. Identifier = English snake_case (quy ước doc 05 §2). Content tổ chức theo **pack thân phận** (doc 05 §3.11) — pool một kiếp khép trong pack.

---

## 1. Vòng lặp một kiếp — STAGE là đơn vị chơi

Một đời tối đa **11 stage × ~11 năm** (0–10, 11–21, … 99–111). "Năm" chỉ còn trên mặt chữ ("Năm con 24 tuổi…"), không phải mỗi năm một lượt bấm.

```
Sinh (chọn pack thân phận → roll origin: trai/gái, con trưởng/út → loadout)
  → mỗi stage:
      • khúc dạo: 1 câu gộp không khí giai đoạn ("Nắng mưa mấy vụ, cậu lớn lên lúc nào không hay…")
      • 2–4 lá (beat): 1 lá quyết định (định hình / phán định / thread) + 1–2 lá tự trôi
      • mỗi lá đều có xác suất là DEATH CARD (§3) — chết bất kỳ lúc nào trong stage
  → chết → màn Diêm Vương (doc 02 §5) → kiếp mới
```

**Ngân sách nhịp:** 25–40 beat/kiếp, trong đó 8–12 quyết định thật → **10–20 phút/kiếp thọ**; chết sớm = ván 3 phút — là feature, không phải lỗi (thẻ share vẫn xuất, nghiệp vẫn nạp, bấm ngay kiếp mới). Đường cong mật độ: tuổi thơ 2 beat, trung niên 3–4 (sự nghiệp, hôn nhân, oan gia), xế chiều thưa lại nhưng death card dày lên — nhịp căng-chùng tự nhiên.

**Mỗi stage đảm bảo ≥1 lá quyết định** (nếu còn sống) → ~8–11 nhịp build/kiếp, người chơi cảm được "build này là của mình" khi phán định lớn ập tới.

Cảm giác cốt lõi: **xây một con người rồi xem họ sống sót qua hoàn cảnh ra sao.**

---

## 2. Chỉ số & Đèn sinh tồn — hai lớp, chống overload

| Lớp | Hiển thị | Gồm |
|---|---|---|
| **Đèn sinh tồn** (luôn thấy) | chữ + icon, 3 bậc — **không phải con số** | `health`: khỏe / ốm yếu / bệnh nặng · `wealth`: nghèo / đủ ăn / khá giả |
| **Chỉ số kỹ năng** (ẩn trong profile) | chỉ lộ khi phán định, qua telegraph | `strength` Thể lực · `intellect` Trí tuệ · `charm` Duyên · `fortune` Phúc |

- Hai đèn là **life-state có sẵn** (doc 05 §4) được nâng lên luôn-hiển-thị — không thêm chỉ số mới. Chúng nối thẳng vào death model (§3): bậc đèn đổi tỉ lệ sống chết.
- **Reveal dần:** tuổi thơ chỉ hiện đèn `health`; đèn `wealth` xuất hiện khi trưởng thành (ra ở riêng) — học từng chỉ số đúng lúc nó quan trọng.
- Chỉ số kỹ năng hình thành từ **lựa chọn định hình mỗi stage** + `start_state` của pack/origin + phù hộ (vd stage 0–10: *ra đồng* +strength / *đi học* +intellect).
- `fortune` có vai trò **nhìn thấy được**: nắn tỉ lệ rút death card (§3) — khi thoát chết, hiện "May nhờ Phúc dày…".

---

## 3. Death Model — túi lá tử theo stage

**Rút ngẫu nhiên trong stage** (không có nhịp cố định): mỗi lần bốc lá, engine roll trước `death_rate(stage)` — trúng thì lá đó bốc từ **túi death card** (lá phổ quát `common_human` + lá đặc thù pack — doc 05 §3.11) thay vì pool thường. Người chơi không bao giờ biết lá kế tiếp là gì.

| `stage_index` | Tuổi | `death_rate`/lá (mẫu) | Vị death card đặc trưng |
|---|---|---|---|
| 0 | 0–10 | 6% | chết yểu, đuối nước, dịch, "sinh nhầm phận" |
| 1 | 11–21 | 3% | tai nạn, sông nước |
| 2 | 22–32 | 5% | sinh nở, lao dịch, loạn |
| 3 | 33–43 | 8% | bệnh, thù oán |
| 4 | 44–54 | 15% | bệnh nặng, lao lực |
| 5 | 55–65 | 30% | bệnh tuổi già bắt đầu |
| 6 | 66–76 | 45% | — |
| 7 | 77–87 | 60% | — |
| 8 | 88–98 | 75% | — |
| 9–10 | 99–111 | 90% | "trời gọi" |

*(Số = mẫu để tune. Đường cong chữ U nhẹ: sơ sinh rủi ro hơn niên thiếu — đúng cảm quan lịch sử, và tạo khoảnh khắc share kiểu Life Restart.)*

**Ba luật giữ cho chết không thành tung xu (doc 01 — bẫy 60 Seconds):**

1. **Death card là phán định, không phải án tử.** Rút trúng = mở một *cảnh sinh tử*: `lethality` nền được nắn bởi đèn + chỉ số, card nặng kèm một lựa chọn có giá (bán ruộng mời thầy lang → sống gần chắc nhưng `wealth` tụt bậc).
2. **`fortune` nắn tỉ lệ rút** — Phúc dày, tử thần ghé thưa.
3. **Pity chết yểu:** không chết trước 10 tuổi hai kiếp liên tiếp.

**Death card là collectible** (*Bách Kiểu Tử*, doc 02 §7) và là nguyên liệu thẻ share ("chết năm 34 vì lao lực, để lại 3 con").

**Schema:**

```yaml
death_card:
  id: cholera_outbreak
  pack: common_human           # lá tử phổ quát; lá đặc thù thì mang id pack (vd royal)
  stage_range: [3, 8]          # stage_index 3–8 = tuổi 33–98 (bảng trên)
  draw_weight: 5
  lethality: 0.5               # tỉ lệ chết nền
  modifiers:                   # đèn/chỉ số nắn tỉ lệ
    health:  { sick: +0.3, healthy: -0.15 }
    wealth:  { rich: -0.1 }
  choice:                      # (tùy chọn) card nặng cho một lựa chọn có giá
    - text: "Bán ruộng mời thầy lang"
      effects: [{ wealth: -1 }]
      lethality: 0.05
  text: "Dịch tả tràn về làng. Người đi đưa đám nhiều hơn người ra đồng…"
  survive_text: "Cơn sốt lui sau ba ngày ba đêm. May nhờ thân thể tráng kiện."
  death_text: "Ngọn đèn dầu cạn lúc gà chưa gáy."
```

---

## 4. Sự kiện phán định (skill check)

Kết quả phán định theo chỉ số nhân vật tại thời điểm đó — cùng thân phận, cùng lựa chọn, khác build → khác kết.

**Ví dụ — stage 11–21, vào rừng gặp thú dữ:**

| Lựa chọn | Check | Thành công | Thất bại |
|---|---|---|---|
| Chạy trốn | `strength` | thoát thân | bị thương / chết |
| Nấp, dùng mưu | `intellect` | qua được, có thể nhặt vật | bị phát hiện |
| Cảm hóa *(mở bởi danh hiệu)* | `charm` | thuần phục, mở nhánh đặc biệt | vô hiệu |

**Telegraph:** hiển thị đủ để cảm được chỉ số ảnh hưởng ("với sức vóc này…", thanh tự tin, biểu cảm NPC). Phán định ẩn một phần giữ kịch tính, nhưng người chơi luôn thấy mình làm chủ kết quả.

**Loadout tác động lên phán định** (chi tiết 6 archetype: doc 02 §6): đổi stat check, mở đường giải mới, đổi luật bốc bài, đổi luật chết, lăng kính điểm, đổi luật nhân duyên.

---

## 5. Tale Thread — vọng bóng cổ tích

Người chơi **ngờ ngợ nhận ra** một truyện qua chính lựa chọn của mình.

**Cấu trúc:** 1 thread = 2–5 storylet gắn tag, thuộc một pack, kích hoạt bởi `(occupation/activity + choice + era/mùa + đôi khi stat)`.

**Nhận diện 3 tầng:** (1) motif xuất hiện, chưa gọi tên → (2) **lựa chọn của người chơi LÀ cái rẽ của truyện** → (3) reveal ở màn Diêm Vương, vào Sổ Truyện.

**Phần thưởng:** mỗi thread hoàn tất thả một trait/danh hiệu đổi-luật gắn bài học truyện (*Tri Túc* từ Ăn Khế; *Lưỡi Rìu Thật* từ Rìu Vàng Rìu Bạc).

**Tỉ trọng:** đời thường là nền; tale là tia lửa thưa thớt; **kết cục gốc** (không theo truyện nào) là nhánh hạng nhất — chỗ thở và bất ngờ.

**Một truyện nhiều lăng kính thân phận:** cùng truyện có bản riêng ở pack khác — pack thương nhân trải *Ăn Khế* từ góc người anh.

### 5.1 Twist — chống "thuộc truyện = biết đáp án"

Người Việt nào cũng thuộc cổ tích → moral fork chuẩn sẽ bị giải trước. Ba cách phá, **không cần engine mới** (twist = storylet thay thế trong cùng thread, gate bằng precondition sẵn có — chi phí là content, không phải code):

1. **Truyện nhớ mình xuyên kiếp** *(gate: flag liên-kiếp)*: kiếp trước nhận rìu vàng gian dối → kiếp này thần thử khác đi ("lòng thành kiếp này chưa chuộc hết dối trá kiếp xưa" — trả rìu sắt, không thưởng). Nghiệp-quả twist: truy được, công bằng, dạy rằng *cổ tích cũng có trí nhớ*.
2. **Thời thế bẻ phần thưởng** *(gate: era/tone)*: thời loạn — vẫn được rìu vàng nhưng bị lính cướp trên đường về; đổi lại flag "người thật thà" cả vùng biết → mở lá khác. Phần thưởng **chuyển dạng**, không bị tước — không thấy bị lừa.
3. **Nhánh "sai truyện" = phán định rủi ro, không phải án tử đã biết:** may túi to trong Ăn Khế → check `strength` + `fortune` khó (bám được cành, chỉ rơi mất vàng, sống). Biết trước cốt truyện chuyển từ walkthrough thành lời thách: *"build kiếp này có thắng nổi cái kết của truyện không?"*

**Khớp motif:** trigger phải khớp đúng motif truyện để "ngờ ngợ" lành (đốn củi + rơi rìu xuống nước → Rìu Vàng Rìu Bạc). **Nhân vật lịch sử:** nghiêng cổ tích + truyền thuyết + sử xa; bản đồ vùng nhạy cảm ở Track 4 trước khi đưa sử vào.

---

## 6. Sổ Truyện

Bộ sưu tập truyện đã vọng bóng, reveal dần mỗi kiếp. Sưu đủ một vườn → achievement (doc 02 §7). Một trong các trục sưu tầm cùng cách-chết, danh hiệu, nhân duyên.

---

## 7. Schema sự kiện (English identifiers — quy ước doc 05 §2)

```yaml
storylet:
  id: tiger_in_forest
  pack: farmer                 # pack sở hữu lá (doc 05 §3.11)
  type: skill_check            # choice | skill_check | passive | tale_step
  character: S_tiger
  conditions:
    age_range: [18, 25]        # hoặc life_stage: youth (enum doc 05 §2)
    flags_required: [entered_forest]
  weight: 4
  text: "Một con hổ chắn lối. Tim con đập dồn…"
  choices:
    - id: run
      text: "Chạy trốn"
      check: { stat: strength, difficulty: 12 }
      on_success: { effects: [{ flag: escaped }] }
      on_fail:    { effects: [{ stat: strength, delta: -3 }, { flag: injured }] }
    - id: tame
      text: "Cảm hóa"
      requires_title: enlightened_monk
      check: { stat: charm, difficulty: 14 }
      on_success: { effects: [{ flag: beast_tamed }, { unlock_thread: beast_companion }] }
  one_time: true

tale_thread:
  id: golden_starfruit          # Ăn Khế Trả Vàng
  pack: farmer
  ignition: { occupation: farmer, activity: plant_starfruit }
  steps: [tree_bears_fruit, great_bird_eats, bird_promises_gold, sew_the_bag]
  moral_fork:
    contentment: { choice: three_span_bag,
                   effects: [{ reward_trait: contentment }, { life_karma: +5 }] }
    greed:       { choice: oversized_bag,  check: { stat: fortune, difficulty: 14 },   # twist §5.1-3
                   on_fail: { effects: [{ branch: cautionary_ending }, { life_karma: -10 }] } }
  payoff: { tale_title: "Ăn Khế Trả Vàng" }
```

Engine loop chi tiết (lọc → roll death → bốc → render → phán định → effect): doc 05 §10.

---

## 8. Ví dụ trọn vẹn — một kiếp Nông Dân (theo stage)

1. **Sinh:** pack Nông Dân, origin con trai thứ; loadout *(Cứu nhân độ thế · Thần Văn)*. Đèn `health`: khỏe. Chỉ số thấp đều.
2. **Stage 0–10** (2 beat): khúc dạo tuổi thơ → ngã ba định hình: *đi học* (+intellect, Thần Văn mở dần thread học vấn) → lá tự trôi Tết dựng nêu → thread *Cây Nêu Ngày Tết* châm ngòi (+2 thiện).
3. **Stage 11–21** (3 beat): đốn củi rơi rìu → *Rìu Vàng Rìu Bạc*, nhận đúng rìu sắt (+5, trait *Lưỡi Rìu Thật*) → **roll trúng death card** "sốt rét rừng" — `health` khỏe nên lethality thấp, thoát: *"May nhờ thân thể tráng kiện"* → gặp thú dữ: intellect cao nhờ đi học → nấp, dùng mưu, thành công.
4. **Stage 22–32** (3 beat): đèn `wealth` xuất hiện (ra ở riêng) → thi Hương: Thần Văn + intellect + danh hiệu → đỗ, mở nhánh quan thanh liêm → cưới (slot động: người quen `affection` cao).
5. **Stage 33–65:** vài beat quan trường (tông `noble`), một lá `owed_to_me` — gặp kẻ từng phản bội mình kiếp trước nay sa cơ ("sống lưng chợt lạnh") → **tha** (+15 thiện, cắt vòng — chưa biết ai, chết mới rõ).
6. **Stage 66–76:** death_rate 45% — rút trúng "bệnh phổi tuổi già", `wealth` khá giả mời được thầy thuốc, qua được một lần; lần hai không qua. **Chết năm 71.**
7. **Màn Diêm Vương:** Sổ Nghiệp nghiêng thiện → Điểm Cuộc Đời sáng dần (thọ 71 + đỗ đạt + 2 truyện + 1 duyên đã gỡ) → Diêm Vương khen → reveal Sổ Truyện → **reveal nhân duyên:** "kẻ con tha năm 40 — chính là kẻ phản con kiếp trước; nợ ấy đã cắt" → `karma` 5→6 → hé 3 ô thân phận kiếp sau.

---

## 9. Việc tiếp theo

- **Paper prototype**: ~80–120 storylet Nông Dân + túi death card 15–20 lá + vài Tale Thread — tự chơi random để tune `death_rate` và cảm nhịp 10–20 phút.
- **Vertical slice = pack Nông Dân hoàn chỉnh** (vài trăm lá, đạt đủ coverage doc 05 §3.11) — một pack đầy là ship được bản chơi thật.
- **Track 4** — bản đồ vùng nhạy cảm nhân vật lịch sử.
- **Danh sách pack thân phận × thời đại** (kèm origin & hook coverage) + danh sách Tale Thread mỗi pack.
