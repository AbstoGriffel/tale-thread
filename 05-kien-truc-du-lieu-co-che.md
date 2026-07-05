# Kiến Trúc Dữ Liệu & Cơ Chế

> Lớp **KỸ THUẬT — DỮ LIỆU**: quy ước đặt tên, các entity, pack thân phận, sổ nhân duyên (2 biến + nợ hai chiều), cơ chế quét sổ, cơ chế chiều sâu, vòng đời engine theo stage, lộ trình DB.
> Meta: doc 02. Một-kiếp: doc 03. Nghiên cứu: doc 01. Kiếm tiền: doc 04. Giọng kể: doc 06.
> Cập nhật: 03/07/2026.

---

## 1. Mục đích & nguyên tắc

Chốt bộ khung dữ liệu để hệ thống chạy được và việc sản xuất content không phá kiến trúc.

**Nguyên tắc xuyên suốt:** *Content là dữ liệu, không phải code.* Mỗi storylet là vài dòng đọc/sửa được như văn. Engine chỉ đọc dữ liệu — thêm 100 storylet = thêm 100 dòng dữ liệu, không sửa một dòng code.

**Doc này KHÔNG chốt:** giọng văn, dẫn truyện (→ doc 06); luật meta (→ doc 02).

---

## 2. Quy ước đặt tên (bắt buộc)

- **Mọi identifier máy-đọc = English snake_case**: tên field, enum, flag, id, stat, life-state. Lý do: dễ code DB, AI agent dev đọc thẳng schema không cần từ điển.
- **Chữ hiển thị cho người chơi = tiếng Việt đủ dấu**: các cột `text`, `result_text`, `name_pool`, tên truyện trong `tale_title`… và mọi chú thích/comment.
- Người viết content chỉ chạm cột text tiếng Việt; agent dev chỉ đọc schema tiếng Anh.

**Bảng migrate tên cũ → mới** (dùng khi cập nhật tale-maker & content cũ):

| Cũ (VN) | Mới (EN) | | Cũ | Mới |
|---|---|---|---|---|
| `van` | `text` | | `loai` | `type` |
| `van_ket_qua` | `result_text` | | `tong` | `tone` |
| `van_mau` | `text_template` | | `dieu_kien` | `conditions` |
| `he_qua` | `effects` | | `trong_so` | `weight` |
| `he_qua_thanh` | `on_success` | | `mot_lan` | `one_time` |
| `he_qua_bai` | `on_fail` | | `muc_det` | `weave_level` |
| `phan_dinh` | `check` | | `thuoc_thread` | `thread_id` |
| `gieo_mam` | `seed` | | `dan_toi` | `leads_to` |
| `lua_chon` | `choices` | | `nguon/lay/uu_tien` | `source/take/priority` |
| `the_luc/tri_tue/duyen/phuc` | `strength/intellect/charm/fortune` | | `tinh_cam/duyen_nghiep` | `affection/karmic_bond` |

**Enum chính (nguồn chân lý duy nhất — mọi doc/agent tra ở đây):**
- `type`: `choice` · `skill_check` · `passive` · `tale_step` *(death card là bảng riêng — §3.8)*
- `tone`: `peaceful` (an lành) · `dark` (ác) · `tragic` (bi) · `chaos` (loạn) · `noble` (phú quý) · `zen` (đạo)
- `weave_level`: `flat` · `reactive` · `deep`
- `stat`: `strength` · `intellect` · `charm` · `fortune`
- life-state: `age` · `occupation` (nghề hiện tại: student/farmer/mandarin… — mở) · `sex` (male/female) · `birth_order` (eldest/middle/youngest) · `location` · `marital` (single/married/widowed) · `wealth` (poor/enough/rich) · `health` (healthy/frail/sick) · `era` · `life_karma`
  *(Thân phận KHÔNG phải life-state: thân phận = **pack** — chọn lúc đầu thai, khép pool cả kiếp — §3.11. `sex` / `birth_order` là **origin**: roll lúc sinh trong pack, set thành life-state.)*
- `pack`: id pack thân phận (`farmer` / `merchant` / `royal`… — mở; thư viện chung: `common_human`) — §3.11
- `hook` (sự kiện thời thế, CORE sở hữu — mẫu, mở): `famine` · `war_draft` · `epidemic` · `flood` · `tet_festival` · `tax_collector`
- `stage_index`: 0–10, mỗi stage ~11 năm (0 = tuổi 0–10, 1 = 11–21, … 10 = 99–111). Field `stage_range: [a, b]` luôn dùng index này.
- `life_stage` (dẫn xuất từ `age`, dùng cho conditions + đại từ): `childhood` 0–12 · `youth` 13–21 · `adulthood` 22–50 · `twilight` 51+
- `life_karma_band` (dẫn xuất từ `life_karma` hiện tại; cũng là xu hướng chốt cuối kiếp): `good` ≥ +20 · `neutral` · `evil` ≤ −20 *(ngưỡng mẫu)*
- `karma_tier` (từ `karma` meta — doc 02 §3): `blessed` 9–10 · `good` 7–8 · `neutral` 5–6 · `minor_evil` 4 · `fallen` 2–3 · `demonic` 0–1
- loadout `archetype` (doc 02 §6): `content_garden` · `check_swap` · `draw_rule` · `death_rule` · `score_lens` · `bond_rule`
- `debt.kind` (mở, mẫu): `murder` · `betrayal` · `swindle` · `saved_life` · `deep_love`

---

## 3. Các entity lõi

Mỗi entity = một bảng, mỗi dòng = một bản ghi.

### 3.1 SOULS — mọi "người" tái dùng xuyên kiếp
| cột | nghĩa |
|---|---|
| `soul_id` | định danh **vĩnh viễn** (vd `S001`) |
| `name_pool` | danh sách tên VN để mỗi kiếp lắp tên khác |
| `archetype` | tính cách gốc (hiền / gian / nóng / si tình / nghĩa khí…) — tái xuất vẫn "có mùi" quen |
| `thread_id` | (tùy chọn) gắn Tale Thread nào (soul thủy thần ∈ `golden_axe`) |
| `fixed_role` | (tùy chọn) nhân vật cố định (Diêm Vương, nhân vật truyền thuyết) |

> Soul KHÔNG mang vai/tên cứng — vai + tên gán lúc đầu thai (§8). Bất biến chỉ có `soul_id` + `archetype`.

### 3.2 LOCATIONS
`loc_id` (village / capital / mountain / river / market / sea…) · `region` (plains / highlands / coast) · `thread_id` (tùy chọn — suối → `golden_axe`).

### 3.3 OBJECTS
`obj_id` (iron_axe / starfruit_tree / three_span_bag…) · `kind` (`tool` / `treasure` / `tale_prop` / `soul_bound` — vật theo soul xuyên kiếp, doc 06 §3) · `effect` (tùy chọn).

### 3.4 STORYLETS — mỗi dòng = một tình huống (một "lá")
| cột | nghĩa |
|---|---|
| `id` | vd `drop_axe_in_stream` |
| `pack` | pack sở hữu lá (§3.11) — mọi bảng content đều có cột này; lá dùng chung để ở `common_human` |
| `type` | `choice` / `skill_check` / `passive` / `tale_step` |
| `hook` | (tùy chọn) lá phản hồi sự kiện thời thế nào (`famine` / `war_draft`…) — chỉ được bốc khi engine nổ hook đó (§3.11) |
| `conditions` | precondition: age_range/life_stage, origin (sex/birth_order), location, life-state, flags_required/forbidden, (tùy chọn) stat, loadout, era, cross_life |
| `thread_id` | (tùy chọn) mắt xích của thread nào |
| `tone` | chỉ dẫn giọng cho người viết (doc 06 §5) — engine không cần hiểu |
| `weight` | xác suất tương đối khi nhiều lá cùng đủ điều kiện |
| `text` | văn tình huống (tiếng Việt) |
| `text_variants` | (tùy chọn) list `{ conditions, text }` — văn thay thế khi khớp điều kiện (vd đeo danh hiệu nhớ kiếp) |
| `character` | (tùy chọn) `soul_id` xuất hiện trong lá — gán vai/tên lúc chạy; nhận placeholder `"{creditor}"` từ quét sổ |
| `props` | (tùy chọn) list `obj_id` |
| `payoff` | (tale_step cuối) `{ tale_title }` — ghi vào Sổ Truyện |
| `one_time` | true = chỉ bốc một lần mỗi kiếp |
| `weave_level` | `flat` / `reactive` / `deep` (doc 06 §6) |

### 3.5 CHOICES — mỗi dòng = một lựa chọn, trỏ về một storylet
| cột | nghĩa |
|---|---|
| `id` | id lựa chọn trong lá (vd `run`, `tame`) |
| `storylet_id` | lá cha |
| `kind` | `fixed` (lựa chọn cứng) / `slot` (động — engine lấp lúc chạy, §8.1) |
| `text` / `text_template` | `fixed` dùng `text`; `slot` dùng `text_template` với `{name}`/`{place}` |
| `slot params` | (chỉ `slot`) `source` · `take` · `priority` |
| `check` | (nếu skill_check) `{ stat, difficulty }` |
| `effects` / `on_success` / `on_fail` | list effect theo **Effects DSL §3.10** |
| `result_text` | cảnh sau khi chọn ("kết quả là cảnh, không phải thông báo" — doc 06 §3) |
| `seed` | (tùy chọn) câu vọng-sang-sau + flag cho lá tương lai hái lại |
| `leads_to` | (tùy chọn) mở mắt xích thread tiếp theo |

> 1 lá — 2–4 lựa chọn. Trong file authoring (tale-maker / YAML mẫu doc 06) choices viết lồng trong storylet cho dễ đọc; khi import DB tách thành bảng CHOICES — cùng một dữ liệu, hai hình thức.

### 3.6 TALE_THREADS
Giữ schema doc 03 §7: `pack`, `ignition`, `steps`, `moral_fork`, `payoff`. Thread thuộc pack; cùng một truyện có thể có bản riêng ở pack khác (pack thương nhân trải *Ăn Khế* từ góc người anh). Thread = xâu storylet nối bằng `leads_to` + flag. **Twist = storylet thay thế trong cùng thread, gate bằng `conditions`** (doc 03 §5.1) — không cần cột mới.

### 3.7 TITLES & CHARMS — Loadout
Mỗi title/charm khai: `archetype` (1 trong 6 — doc 02 §6) + tham số hook (vd `{ archetype: draw_rule, draw_count: 2, pick: 1 }`). Storylet/Choice đọc loadout qua `conditions.requires_title` / `requires_charm`.

### 3.8 DEATHS — túi lá tử ✅ MVP
Schema đầy đủ ở doc 03 §3: `death_id` · `pack` · `stage_range` (theo `stage_index` 0–10) · `draw_weight` · `lethality` · `modifiers` (đèn/chỉ số nắn tỉ lệ) · `choice` (tùy chọn) · `text` / `survive_text` / `death_text`. Túi tử một kiếp = lá phổ quát (`common_human`) + lá đặc thù pack (hoàng thất: bị đầu độc; nông dân: lao dịch). Là collectible (*Bách Kiểu Tử*).

### 3.9 Entity phụ
- **STATS**: bảng định nghĩa 4 chỉ số. ✅ MVP.
- **TRAITS** ✅ MVP: `trait_id` · `name` (VN hiển thị) · `source` (`tale_reward` / `loadout` / `hidden`) · `rule` (đổi luật gì / gate lá nào). Đích của `reward_trait` (phần thưởng Tale Thread — doc 03 §5) và của tính cách ẩn (§9 cơ chế 3).
- **CONFIG** ✅ MVP: các bảng tune không đụng code — `death_rate` theo stage (doc 03 §3) · trọng số `life_score` (doc 02 §4) · ngưỡng `life_karma_band` · delta action tagging (doc 02 §2) · ngưỡng `karmic_bond` giữ soul qua kiếp · **định nghĩa 2 đèn sinh tồn theo realm** (id + 3 bậc chữ; human: `health`/`wealth` — realm DLC dùng đèn khác, backlog #5) · luật nổ hook theo era.
- **FLAGS**: không cần bảng — đẻ tự do khi viết lá (`skipped_school`, `in_debt`…), bật/tắt, vô hạn.
- **ERAS**: ⚠️ bake sớm cột `era` trong STORYLET (§11) dù MVP chưa dùng nhiều thời đại.

> **Life-state tách khỏi flag:** life-state có miền giá trị và đổi qua lại; flag chỉ bật/tắt và vô hạn. Hai đèn sinh tồn (`health`, `wealth`) chính là 2 life-state được nâng lên luôn-hiển-thị (doc 03 §2).

### 3.10 Effects DSL — cú pháp hệ quả duy nhất

`effects` (và `on_success`/`on_fail`) **luôn là một LIST**; mỗi phần tử một op; **key đầu tiên xác định op**. Không dùng dạng map gộp. Placeholder `"{soul}"` / `"{creditor}"` / `"{name}"` do engine lấp từ slot/quét sổ.

| Op | Cú pháp | Nghĩa |
|---|---|---|
| stat | `{ stat: intellect, delta: +1 }` | ± chỉ số kỹ năng |
| light | `{ light: wealth, delta: -1 }` | ± bậc đèn sinh tồn (health/wealth) |
| life-state | `{ set: marital, value: married }` | đổi life-state |
| flag | `{ flag: escaped }` | bật flag (tắt: `value: false`) |
| nghiệp | `{ life_karma: +5 }` | ± Cân Thiện–Ác kiếp này |
| quan hệ | `{ affection: "{soul}", delta: +2 }` | ± tình cảm với một soul |
| ghi nợ | `{ log_debt: "{soul}", kind: betrayal, direction: owed_to_me }` | ghi tương tác mạnh (thường engine tự log; content chỉ dùng khi cần ép) |
| gỡ nợ | `{ settle_debt: "{creditor}" }` | hóa giải oan gia (§8.2) |
| leo thang | `{ escalate_debt: "{creditor}" }` | oan gia mạnh hơn kiếp sau |
| trait | `{ reward_trait: honest_blade }` | tặng trait (bảng TRAITS §3.9) |
| thread | `{ unlock_thread: beast_companion }` | mở Tale Thread |
| rẽ | `{ branch: cautionary_ending }` | nhảy thẳng tới một storylet |
| vật | `{ gain_item: golden_axe }` / `{ lose_item: iron_axe }` | thêm/bớt OBJECTS |

Engine validate mọi effect lúc import content: op lạ / id không tồn tại → báo lỗi, không nhận lá.

### 3.11 PACKS — thân phận là một gói content khép kín ✅ MVP

**Mỗi thân phận = một pack**: vài trăm lá chia đủ 11 stage, lá tử đặc thù, tale thread riêng. Vào kiếp là chơi trong pool của pack (+ thư viện `include`) tới chết — **không trộn pool giữa các thân phận**. Pack là **đơn vị sản xuất, QC và phát hành**; realm mới (ngạ quỷ, súc sinh…) = pack với `realm` khác — bán dạng DLC (backlog #5).

```yaml
pack:
  id: farmer
  realm: human                   # human | hungry_ghost | animal… (realm khác: DLC)
  name: "Nông Dân"
  origins:                       # roll lúc sinh → set thành life-state
    sex:         { values: [male, female], arc_defining: true }   # được gate cả nhánh đời
    birth_order: { values: [eldest, middle, youngest] }           # gia vị + gate cục bộ
  start_state:
    base: { wealth: poor, health: healthy }
    by_origin:
      "{sex: female}": { flags: [daughter_duties] }
  weight_by_karma_tier: { blessed: 2, neutral: 5, fallen: 8 }     # nắn 3 ô đầu thai (doc 02 §8)
  include: [common_human]        # thư viện lá chung — opt-in tường minh, không tự động
  coverage:                      # QC máy-kiểm lúc import — định nghĩa "pack hoàn thành"
    min_cards_per_stage: 20
    origin_childhood_cards: 5    # mỗi origin × stage 0–2
    core_hooks: [famine, war_draft, epidemic, flood, tet_festival, tax_collector]
    cross_life_hooks: [i_owe, owed_to_me]
  deaths: [...]                  # lá tử đặc thù, cộng vào lá tử common_human
  threads: [golden_axe, golden_starfruit]
```

**Luật hội tụ origin:** origin phân hóa mạnh ở stage 0–2 (mỗi origin có tuổi thơ riêng), rồi **hội tụ dần về pool chung của pack** — nghề nghiệp, hôn nhân, thời thế lái cuộc đời nhiều hơn thứ tự sinh. Riêng chiều `arc_defining` (vd `sex` trong bối cảnh phong kiến) được phép gate nhánh đời dài (arc gả chồng của con gái nhà nông).

**Hook thời thế — hook chung, lá riêng:** CORE giữ danh sách hook; engine nổ hook theo era + CONFIG; **lá phản hồi thuộc pack** — cùng hook `famine`, nông dân "mất mùa, chủ nợ gõ cửa", hoàng thất "mở kho chẩn tế hay giữ ngân khố". Pack thiếu lá cho hook bắt buộc = lỗi import.

**Ranh giới sở hữu (luật cứng):**

| CORE sở hữu (xuyên pack) | PACK sở hữu |
|---|---|
| engine · SOULS registry · ERAS · danh sách hook · nghiệp/`karma` · sổ nhân duyên · công thức `life_score` · thư viện `common_human` | storylet · choices · tale thread · lá tử đặc thù · origins · start_state |

Pack tự chế soul/era ngoài registry = lỗi import — nếu không, oan gia và thời thế đứt mạch giữa các kiếp.

**QC một pack — 4 lớp, đều chạy bằng máy/agent:** (a) schema + Effects DSL (§3.10) → (b) ma trận coverage (bảng trên) → (c) phân bố `tone` theo route → (d) agent review content theo checklist doc 06 §10.

---

## 4. Cách các bảng trỏ nhau

```
STORYLET drop_axe_in_stream
   ├─ conditions.location → LOCATIONS: stream
   ├─ thread_id           → TALE_THREADS: golden_axe
   ├─ character           → SOULS: S_river_god   (gán tên lúc chạy)
   └─ props               → OBJECTS: iron_axe, golden_axe
        ↑ nhiều CHOICES trỏ về storylet_id
```

Trỏ bằng id, không nhúng tên cứng → sửa "thủy thần" một chỗ, mọi lá cập nhật theo. Ba quan hệ chính: STORYLET 1—n CHOICE · TALE_THREAD 1—n STORYLET · STORYLET/CHOICE n—n SOUL/LOCATION/OBJECT.

---

## 5. Ba lớp kiến trúc

```
CONTENT (bảng — anh + Claude soạn):  pack, storylet, choice, thread, soul,
  location, object, title, charm, death — tĩnh, đọc được như văn, không chứa
  logic; tổ chức theo PACK thân phận (§3.11)
        ↓ engine đọc
ENGINE (code — dựng 1 lần):  lọc pool, roll death, bốc theo weight, render,
  phán định, áp effect, quét sổ nhân duyên, luân hồi, màn Diêm Vương
  — biết LUẬT, không chứa NỘI DUNG
        ↓ engine ghi/đọc
STATE (sinh lúc chơi — không ai soạn tay):  chỉ số, đèn, flag, life-state,
  sổ nhân duyên, life_karma, karma meta, life_score — "bộ nhớ" một kiếp & xuyên kiếp
```

Anh chạm lớp Content; Claude lo Engine; State engine tự sinh.

---

## 6. State lúc chơi

- **Chỉ số** (4 stat) + **đèn** (`health`, `wealth`) · **flag** · **life-state** · **`life_karma`** (kiếp này).
- **Sổ nhân duyên** — `(soul_id → affection, karmic_bond, debts[])`. **Sống xuyên kiếp** (§7–8).
- **`karma`** meta 0–10 + **`life_score`** components (doc 02 §2, §4).

**Đầu thai:** chọn pack (3 ô hé theo `weight_by_karma_tier`) → roll origin → áp `start_state`; reset chỉ số/đèn/flag/life-state; **giữ sổ nhân duyên** (lọc theo `karmic_bond`) + `karma`. Soul giữ lại được gán vai + tên mới, giữ nguyên `soul_id` + biến cũ.

---

## 7. Sổ nhân duyên — hai biến + nợ hai chiều

Mỗi cặp `(nhân vật ↔ soul)`:

| Biến | Miền | Luật | Phai? | Dùng cho |
|---|---|---|---|---|
| `affection` | 0–10 (5 trung tính, 0 cực hận, 10 cực thương) | mỗi tương tác đẩy lên/xuống; **mỗi kiếp kéo về 5 một bậc** | có | sắc thái yêu/ghét; render "cảm giác không tên" (sương mù — doc 02 §10) |
| `karmic_bond` | ≥ 0, **chỉ tăng** | +1 mỗi **tương tác mạnh** | không | lọc ai được tái xuất kiếp sau |
| `debts[]` | list record | mỗi tương tác mạnh ghi `{ kind, direction: i_owe \| owed_to_me, life_index, settled }` | không (tới khi `settled`) | oan gia hai chiều: ai đòi ai, tha hay leo thang |

**Vì sao hai biến:** yêu và hận có thể **cùng sâu** (oan gia "vừa yêu vừa hận") — một trục đơn sẽ triệt tiêu thành trung tính (sai). Tri kỷ = affection cao + bond cao; oan gia = affection thấp + bond cao; người dưng = bond thấp → bị quên khi sang kiếp.

**Phai gắn cường độ tự nhiên:** yêu/hận nhẹ (6 hoặc 4) phai một kiếp là hết; cực (0 hoặc 10) phải 5 kiếp mới nguôi. Luật `karma` hysteresis của doc 02 §2 dùng cùng triết lý — hệ thống nhất quán.

> Người viết content gần như không chạm các biến này — thỉnh thoảng gắn `effects: [{ affection: "{soul}", delta: +2 }]` (DSL §3.10). Kéo-về-5, +1 bond, ghi debt, chọn ai tái xuất là **luật engine chạy ngầm**.

---

## 8. Quét sổ — một cơ chế, nhiều bộ lọc

Động tác luôn là: **quét sổ → lọc theo luật → rút ra soul**. Chỉ khác luật lọc và cách dùng:

| | Lựa chọn động | Nghiệp quả liên-kiếp |
|---|---|---|
| Phạm vi | soul quanh nhân vật **kiếp này** | soul tái xuất **từ kiếp trước** |
| Luật lọc | vd `affection >= 6` | vd `debts` chưa settled (chiều nào cũng được) |
| Rút ra | vài người lấp **slot lựa chọn** | một soul để **châm ngòi lá** oan gia / trả ơn |

### 8.1 Slot động
```yaml
slot: friend_to_hang_out
  source: affection >= 6      # lọc từ sổ
  take: 2                     # tối đa 2 ứng viên
  priority: closest
  text_template: "Đi chơi với {name}"     # {name} engine lấp
```
Mỗi kiếp slot lấp khác nhau → đa dạng tự nhiên từ một lá. Slot trống → lá rơi về chỉ còn lựa chọn cứng. `text_template` phải "chèn được" — đọc trơn với bất kỳ {name} nào (doc 06).

### 8.2 Nghiệp quả liên-kiếp
Khi đầu thai, engine giữ soul có `karmic_bond > ngưỡng`, cho một số đầu thai vào kiếp mới. Lá nghiệp-quả khai `conditions.cross_life` (vd `has_unsettled_debt: i_owe`) → đủ điều kiện thì châm ngòi. Hai chiều nợ cho hai vị thế lá (bị đòi / cầm quyền phán quyết — doc 02 §10). Trong kiếp chỉ render **cảm giác** từ `affection` cũ; reveal đầy đủ ở màn Diêm Vương.

**Ba ràng buộc bi-kịch-lành (doc 06 §1):** truy được nguồn từ soul có thật · có dấu hiệu nhận ra dù mờ · luôn mở đường hóa giải.

---

## 9. Cơ chế tạo chiều sâu

| # | Cơ chế | Mô tả | MVP? |
|---|---|---|---|
| 1 | **Hệ quả trễ** | lựa chọn stage 2 nảy mầm stage 5 (flag + condition). Linh hồn của QBN | ✅ |
| 2 | **Nhân vật tái xuất có tiến triển** | cùng soul: bạn thơ ấu → đối tác → kẻ phản bội | ✅ |
| 3 | **Tính cách ẩn** | 1–2 chiều vô hình (nhẫn tâm ↔ nhân hậu) tích thầm, gate lá | ✅ |
| 4 | **Đánh đổi đa trục** | lợi mặt này hại mặt kia; không có lựa chọn "đúng tuyệt đối" | ✅ |
| 5 | **Death model + đèn sinh tồn** | sức ép sống còn thường trực (doc 03 §2–3) | ✅ |
| 6 | **Mạch đời tự nhiên** | sinh→học→làm→cưới→con→già; anchor Việt: Tết, giỗ, làng, mùa màng | ✅ (khung) |
| 7 | Stress / đi ngược bản tính | trait là hành vi; bị ép làm trái → trả giá tâm lý | Sau |
| 8 | Tài nguyên khan theo thời thế | mất mùa/loạn → cùng lá, khó & hệ quả đổi | Sau |
| 9 | Bí mật & đòn bẩy | biết bí mật người khác → mở lựa chọn dọa/giúp | Sau |
| 10 | Gia đình ràng buộc | phụng dưỡng cha mẹ, dạy con — nghĩa vụ giằng tham vọng | Sau |

---

## 10. Vòng đời engine — theo stage (khớp doc 03 §1)

```
Đầu kiếp: hé 3 ô pack (theo weight_by_karma_tier) → chọn → roll origin
  → áp start_state. Pool cả kiếp = lá của pack + thư viện include (§3.11).

Mỗi kiếp = tối đa 11 stage. Mỗi stage:
  1. Render KHÚC DẠO (1 câu theo giai đoạn + era + tone)
  2. Xác định số beat (2–4 theo giai đoạn); đảm bảo ≥1 lá choice nếu còn sống.
     Era + CONFIG có thể NỔ HOOK thời thế (famine, war_draft…) → một beat
     của stage ưu tiên bốc lá mang hook đó trong pack
  3. Mỗi beat:
     a. ROLL effective_death_rate = death_rate(stage) × (1 − k × fortune)
        (k mẫu = 0.05, clamp sàn 1% — hằng số ở bảng CONFIG) → trúng: bốc túi
        DEATHS (common_human + pack) → resolve lethality theo đèn/chỉ số/lựa chọn
        → chết → bước cuối
     b. Không trúng: LỌC pool STORYLET theo conditions (gồm origin, stat,
        flag, loadout, era, cross_life) → BỐC theo weight (thread mở được ghim)
     c. LẤP slot động (quét sổ §8.1) → RENDER văn + lựa chọn
     d. Người chơi CHỌN → PHÁN ĐỊNH (nếu có check) → ÁP effects
        (stat/đèn/life-state/flag/affection/debts) → ghi seed / leads_to
     e. Cập nhật life_karma + life_score components → render result_text

Khi chết:
  • Xu hướng kiếp → karma hysteresis ±1 (doc 02 §2)
  • Màn Diêm Vương 6 nhịp (doc 02 §5) — gồm reveal nhân duyên + thẻ share
  • Lọc sổ theo karmic_bond → soul nào theo sang kiếp sau
  • Nắn trọng số pack theo karma → hé 3 ô pack kiếp sau → kiếp mới
```

Engine biết **luật**; nội dung nằm ở lớp Content — đổi/thêm content không đụng vòng lặp.

---

## 11. Lộ trình dữ liệu & cái phải "bake" sớm

**Giai đoạn 1 — bảng phẳng** (YAML/JSON): engine đọc thẳng file; đủ cho prototype + validate cái vui. **Giai đoạn 2 — DB thật** khi content hàng trăm–nghìn lá: chỉ đổi chỗ chứa, không viết lại nội dung.

| Bake sớm | Lý do |
|---|---|
| **English identifier toàn bộ** (§2) | đổi tên sau khi content phình = đập migration khắp nơi |
| **`soul_id`** trên mọi nhân vật tái dùng | nền cho slot động, tái xuất, oan gia |
| **Sổ nhân duyên xuyên kiếp** (2 biến + `debts[]` có `direction`) | nền mọi cơ chế liên-kiếp; thêm chiều nợ sau = quét lại lịch sử không được |
| **`era`** trong STORYLET | thêm cột muộn phải gắn lại từng lá |
| **`tone`** trong STORYLET | giữ giọng đúng route khi gen hàng loạt (doc 06 §5) |
| **Túi DEATHS + `death_rate` theo stage** | death model là MVP — nhịp và độ khó của cả game tune quanh nó |
| **Cột `pack` trên mọi bảng content** (§3.11) | pack là ranh giới pool, QC và DLC; thêm cột muộn = gắn lại từng lá |
| **Đèn sinh tồn định nghĩa trong CONFIG theo realm** | realm DLC (ngạ quỷ, súc sinh) dùng đèn khác — hardcode `health`/`wealth` rồi gỡ rất đắt |
| **Origin (`sex`, `birth_order`) roll lúc sinh** | nhánh trong pack (con trưởng/út, trai/gái) dựa hết vào đây |
| **Quan hệ non-binary** (slot keyed theo soul_id, giới linh hoạt) | gần như free nếu làm từ đầu; ép nam-nữ rồi gỡ rất đắt |

**Làm sau:** cơ chế chiều sâu 7–10, hệ triệu hồi phù hộ đầy đủ, UGC.

---

## 12. Liên kết

Meta (nghiệp 0–10, Điểm Cuộc Đời, Diêm Vương, loadout 6 archetype, oan gia 2 chiều): **doc 02** · Một-kiếp (stage, đèn, death model, twist): **doc 03** · Giọng kể: **doc 06** · Nghiên cứu: **doc 01** · Backlog: **doc 07**.
