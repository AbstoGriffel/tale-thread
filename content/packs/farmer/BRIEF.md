# BRIEF — Pack Nông Dân (writer đọc file này TRƯỚC khi viết, không cần đọc doc nào khác)

## 0. Thế giới & chất liệu
Làng quê Bắc Bộ phong kiến ước lệ (không gắn triều đại). Chất liệu: mùa màng, con trâu cái cày, bờ đê, chợ phiên, đình làng, chùa, Tết, giỗ chạp, sưu thuế, phú ông, thầy đồ, lệ làng. Đời người: sinh → học/ra đồng → cưới → con cái → già → mất. Người chơi là MỘT NGƯỜI NÔNG DÂN sống đời đó.

## 1. Giọng văn (bắt buộc)
- **Thì hiện tại**, ngôi thứ ba. Đại từ theo tuổi: 0–12 "cậu/con bé" · 13–50 "chàng/nàng" · 51+ "lão/bà".
- Chất văn: Nguyễn Nhật Ánh (trong, ấm) pha Thạch Lam (cái không nói ra). Mộc, gợi, ít tính từ. KHÔNG ngôn tình, KHÔNG sến.
- **Kết quả là cảnh, không phải thông báo.** Đừng "Thành công, +1"; hãy tả cảnh cho thấy hệ quả.
- Độ dài: `text` ≤ ~80 chữ (2–4 câu) · `result_text` 1–3 câu · chữ trên lựa chọn ≤ 12 chữ.
- Tone theo route: `peaceful` trong ấm · `dark` sắc lạnh câu ngắn · `tragic` chậm lặng, cái không nói ra · `chaos` trần trụi dồn dập · `noble` chỉn chu lễ nghi · `zen` tĩnh thưa.
- CẤM: chế nhạo người chơi; bi kịch vô cớ không truy được nguồn; kể-biết-trước ("cậu chưa biết rằng…"); tiếng Việt không dấu.

## 2. Schema storylet (YAML — identifier English snake_case, văn tiếng Việt đủ dấu)
```yaml
storylets:
  - id: unique_snake_case_id
    pack: farmer                  # hoặc common_human (chỉ writer common)
    type: choice                  # choice | skill_check | passive (KHÔNG viết tale_step — writer thread lo)
    tone: peaceful                # 1 trong 6 tone
    weave_level: flat             # flat | reactive | deep
    weight: 3                     # 1–6, mặc định 3
    one_time: true                # lá đặc biệt thì true; lá lặp được thì bỏ
    hook: famine                  # CHỈ khi là lá phản hồi thời thế (famine/war_draft/epidemic/flood/tet_festival/tax_collector)
    conditions:                   # chỉ dùng các key sau
      life_stage: youth           # childhood | youth | adulthood | twilight (hoặc list)
      age_range: [18, 30]         # thay được cho life_stage
      origin: { sex: female, birth_order: eldest }   # chỉ khi lá riêng origin
      location: rice_field        # id trong registry
      marital: married            # single | married | widowed
      wealth: [poor, enough]      # poor | enough | rich (value hoặc list)
      health: healthy             # sick | frail | healthy
      life_karma_band: [neutral, good]   # good | neutral | evil
      flags_required: [went_to_school]
      flags_forbidden: [parents_dead]
      requires_trait: soft_heart  # id trong TRAITS
    character: S_mother           # id trong SOULS (nếu có nhân vật)
    props: [buffalo]              # id trong OBJECTS
    text: "Văn tình huống…"
    choices:
      - id: help_out
        text: "Ra đồng đỡ cha"    # ≤12 chữ
        check: { stat: strength, difficulty: 12 }    # chỉ khi type: skill_check; stat: strength|intellect|charm|fortune; difficulty 10–16
        effects: [{ stat: strength, delta: +1 }]     # lá không check dùng effects
        on_success: { effects: [{ flag: field_hardened }] }   # lá có check dùng on_success/on_fail
        on_fail:    { effects: [{ stat: strength, delta: -1 }] }
        result_text: "Cảnh sau khi chọn, 1–3 câu."
        seed: { flag: promised_mother, echo_text: "Mẹ không nói gì, chỉ nhìn theo rất lâu." }   # tùy chọn — gieo cho stage sau
```

## 3. Effects DSL — CHỈ các op này, effects LUÔN là list, key đầu = op
| op | cú pháp |
|---|---|
| stat | `{ stat: intellect, delta: +1 }` (delta ±1..±3) |
| đèn | `{ light: wealth, delta: -1 }` (health/wealth, ±1 bậc) |
| life-state | `{ set: marital, value: married }` |
| flag | `{ flag: ten_flag }` (tắt: thêm `value: false`) |
| nghiệp | `{ life_karma: +5 }` (thang: ±2 nhẹ, ±5 vừa, ±15 lớn) |
| tình cảm | `{ affection: S_mother, delta: +2 }` (hoặc `"{soul}"` với slot) |
| gỡ nợ | `{ settle_debt: "{creditor}" }` — CHỈ lá cross_life |
| leo thang | `{ escalate_debt: "{creditor}" }` — CHỈ lá cross_life |
| trait | `{ reward_trait: iron_will }` — id phải có trong TRAITS |
| vật | `{ gain_item: buffalo }` / `{ lose_item: iron_axe }` |

KHÔNG dùng: `unlock_thread`, `branch`, `log_debt` (dành cho writer thread/engine).

## 4. Registry được phép trỏ (id phải khớp CHÍNH XÁC)
- **SOULS**: S_mother, S_father, S_childhood_friend, S_neighbor_girl, S_village_elder, S_teacher, S_rich_landlord, S_landlord_daughter, S_official, S_wanderer, S_tea_seller, S_rival. (S_river_god, S_great_bird, S_diem_vuong: CHỈ writer thread/engine dùng.)
- **LOCATIONS**: home, village, rice_field, river, stream, market, communal_house, pagoda, mountain, garden, dike, district_town.
- **OBJECTS**: iron_axe, buffalo, plow, old_hairpin, worn_ao_dai, rice_seed_jar, ancestral_altar, bamboo_flute, land_deed. (golden_axe, starfruit_tree, three_span_bag, oversized_bag, neu_pole: CHỈ writer thread.)
- **TRAITS** (cho reward_trait/requires_trait): honest_blade, contentment, neu_guardian, iron_will, soft_heart, sharp_tongue, village_hero, quiet_grief, green_thumb, debt_shadow.

## 5. Flag dùng chung (để tuyến truyện nối nhau giữa các stage)
Flag được đẻ tự do, NHƯNG các flag sau là vốn chung — dùng đúng tên:
- Origin (engine set lúc sinh): `daughter_duties`, `family_burden`, `least_expected`
- Định hình tuổi thơ: `went_to_school`, `worked_fields`, `can_read` (hệ quả đi học)
- Gia đình: `married`, `has_children`, `father_dead`, `mother_dead`
- Kinh tế: `in_debt` (nợ phú ông), `own_land`, `land_lost`
- Danh tiếng: `village_respect`, `village_shame`
- Mô-típ: `memory_kitchen_smoke` (khói bếp — gieo trẻ, hái già)
Luật: flag mình REQUIRE thì hoặc nằm trong danh sách trên, hoặc chính file mình có lá SET nó ở stage sớm hơn.

## 6. Nguyên tắc thiết kế lá
- Mỗi lựa chọn là một ĐÁNH ĐỔI (lợi mặt này hại mặt kia), không có đáp án đúng tuyệt đối.
- Lá `passive` (khoảnh khắc tĩnh) chiếm ~1/4 — làm cái động sau nặng hơn.
- weave_level: ~60% flat, ~30% reactive (đọc 1 flag/state đổi văn hoặc khóa lựa chọn), ~10% deep.
- Lá hook: viết đúng VỊ THẾ nông dân (mất mùa = bán con/vay phú ông/ăn cháo cám, KHÔNG phải mở kho).
- Con gái (origin sex: female) thời đó: việc nhà, gả chồng, về nhà chồng, ít được đi học — viết thật nhưng không cay nghiệt.
- 2–4 lựa chọn/lá. Ít nhất 1 lựa chọn "an toàn" và 1 lựa chọn có giá.

## 7. Format file
Mỗi file một key `storylets:` (hoặc `deaths:` cho file lá tử). YAML hợp lệ, indent 2 space, id không trùng.

## 8. Bổ sung sau vòng review 03/07/2026
- Lá KHÔNG lọc `origin.sex`: dùng đại từ trung tính ("đứa nhỏ" cho tuổi thơ, "người trẻ" cho niên thiếu, "mình/lão/bà" về sau) — hợp lệ, không bắt buộc chàng/nàng.
- Lá tình cảm/cưới hỏi: văn phải trung tính về giới người chơi (không gán "cô dâu"/"chàng trai").
- Death card được phép gate `origin: { sex: female }` (vd lá sinh nở).
- Lựa chọn nào cũng phải ĐƯỢC một thứ gì đó hoặc là đánh đổi thật — cấm lựa chọn thuần thiệt và cấm lựa chọn trội mọi mặt.
- `leads_to` (nối tuần tự) và `branch` (nhảy nhánh) đều hợp lệ ở cấp lựa chọn và trong on_success/on_fail.
