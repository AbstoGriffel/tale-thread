# Nghiên cứu thể loại "Game Đầu Thai" — Teardown & Luật thiết kế

> **Mục tiêu file này:** rút ra từ ~12 game tham chiếu các *luật thiết kế bắt buộc* để game đầu thai bối cảnh Việt Nam không chết vì 2 bệnh người chơi đã tự thấy (chán vì lặp / lười vì tương tác).
> **Phương pháp:** đào review "mê-nhưng-bỏ" + mổ cơ chế. Nguồn ở cuối mỗi phần.
> **Ngày:** 25/06/2026.

---

## 0. TL;DR — đọc cái này là đủ

**Một câu chốt toàn bộ research:**

> **Ngừng ship item/nhân vật làm "cùng một kiếp to hơn". Ship item/nhân vật làm "một kiếp KHÁC đi".**
> Nếu người chơi không mô tả được item này đổi *việc họ nên làm năm sau* như thế nào ("từ giờ X cũng gây ra Y" / "nhân đôi mọi Z") → đó là item +5 stat, và đó *chính xác* là lý do chơi lại thấy nhạt.

**Hai bệnh & thuốc (chi tiết Phần 1):**

| Bệnh | Triệu chứng | Game chết vì nó | Thuốc |
|---|---|---|---|
| **A — Chán vì lặp** | Chơi lại thấy y chang; gacha chỉ +stat | 人生重开模拟器 (1.767 event nhưng là 1 túi random vô hồn, talent = delta chỉ số) | Item phải *đổi luật chơi*; death *nhớ kiếp trước*; meta-story có đích |
| **B — Lười vì tương tác** | Mỗi năm bấm cày stat → mệt → bỏ | BitLife (Activities cày vô hạn) | ≤1 quyết định bắt buộc/năm; bỏ hẳn click cày; stat trôi thụ động |

**7 luật bắt buộc (chi tiết Phần 5):**
1. Collectible đổi **luật**, không đổi **số**.
2. Trần tương tác: **≤1 quyết định bắt buộc/năm**, phần lớn năm = 0 click.
3. Death = **màn chuyển cảnh có kịch bản, NHỚ kiếp trước**.
4. Mang **linh hồn (karma/soul) qua kiếp**, không mang chỉ số.
5. Content = **engine storylet/QBN**, không phải kịch bản tay-viết tuyến tính.
6. Nhân vật = **kit/trait-lens**, ưu tiên enabler hơn sát thương thuần.
7. **Death & ending là bộ sưu tập** ("chết kiểu mới" = thành tựu, không phải Game Over).

---

## 1. Hai căn bệnh — kèm bằng chứng từ chính các game

### Bệnh A — "Chán vì lặp" (repetition fatigue)
Chơi lại thấy giống nhau; gacha item khác nhau chỉ ở con số (+5), không đổi *cách một ván diễn ra*.

**Bằng chứng chí mạng (人生重开模拟器 / Life Restart):**
- Game có **1.767 event** (đếm từ file data GitHub mã nguồn mở) nhưng tổ chức thành **một túi random vô hồn, không có mạch xuyên suốt**; talent (thiên phú) chỉ là *delta chỉ số*.
- Review churn nặng nhất: một talent **chưa bao giờ kích hoạt** suốt cả ván → collectible không đổi gì cuộc chơi. Đây *đúng là* bệnh A.

### Bệnh B — "Lười vì tương tác" (interaction fatigue)
Mỗi năm bắt bấm/cày để tăng chỉ số → người chơi mệt → bỏ.

**Bằng chứng (BitLife):**
- Bảo trì gym/thư viện để giữ chỉ số bị review gọi là *"tedious… boring after a while"*.
- Người chơi *"skipping through years just to get to the end"* — tức là tương tác bắt buộc đã trở thành gánh nặng, họ chỉ muốn tua qua.

**Nghịch lý vàng cần nhớ:** Life Restart **giải được bệnh B** (auto-play, không cày, meta "giữ 1 talent") nhưng **chết vì bệnh A**. BitLife thì ngược lại — **chống bệnh A** bằng Ribbons-as-archetype + các subsystem DLC, nhưng là **kẻ mang bệnh B kinh điển**. → Công thức của bạn = lấy *phần auto-play + giữ-1-talent của Life Restart* ghép với *nguyên tắc "collectible mở verb/playstyle mới, không +5 stat" của BitLife*.

---

## 2. Bảng tổng: Bệnh → Game chữa → Cơ chế → Luật cho game mình

| Bệnh | Game chữa | Cơ chế cụ thể (named) | Luật dịch sang game đầu thai VN |
|---|---|---|---|
| A | **Slay the Spire** | *Snecko Eye*: +2 lá nhưng random cost; *Dead Branch*: exhaust → đẻ lá mới; *Runic Pyramid*: không bỏ bài cuối lượt | "Số Mệnh": ẩn kết quả tới khi chọn xong nhưng +2 lựa chọn/năm; "Nghiệp": mỗi cánh cửa đời đóng lại → mở 1 cơ hội random |
| A | **Hades** | Death = chuyển cảnh; Hypnos bình luận đúng *cách bạn vừa chết*; arc cha-con tiến 1 bước mỗi lần về; ~22.000 voice line qua hàng đợi ưu tiên | Cõi trung giới/Diêm Vương nói 1 câu *keyed vào kiếp vừa rồi* (chết vì làm việc quá sức năm 34, hay già có cháu chắt). Rẻ nhất, đánh thẳng bệnh A |
| A | **Balatro** | Score = chips × +mult × ×mult; *Baron* (×1.5/lá King giữ tay) lật ngược cách chơi; layer ×mult khiến +5 vô dụng cuối game | Tách item thành Chips→+Mult→**×Mult ("Nhân đôi cuộc đời")**; ngưỡng cuối thập kỷ scale *cấp số nhân* → ép tìm item đổi-luật |
| B | **Reigns** | 1 vuốt = 1 quyết định; 4 thanh *chết ở cả 2 cực*; kết quả mờ; phe này vui phe kia giận | 3-4 thanh đời (Tiền/Sức khỏe/Quan hệ/Danh tiếng) đối kháng, mỗi chọn lựa là đánh đổi, magnitude ẩn một phần |
| B + content | **80 Days** | Storylet gắn vào *mỗi thành phố & tuyến đường*, gate bằng IF trên state; 750k chữ nhưng 1 ván thấy ~2% | Author ~200-400 storylet, mỗi kiếp surface ~30-50; biến thiên = *coverage khan hiếm + gate theo state*, không phải cây nhánh khổng lồ |
| content | **60 Seconds** | Event được *gõ kiểu*: Yes/No, Items, Send-Someone; effect = thêm/bớt item, đổi trạng thái thành viên | Taxonomy event chuẩn để bê thẳng vào schema (Phần 4) |
| death-as-fun | **Long Live the Queen** | "Deaths Checklist" như danh sách thành tựu; chết = thiếu skill X ở tuần N → kiếp sau biết đường | Bộ sưu tập cái chết/ending; "chết kiểu mới" = badge, không phải sỉ nhục |
| emergent | **Crusader Kings 3** | Trait *hành vi* (Brave/Greedy) fork event + tốn stress khi làm trái bản tính; relationship typed (love/rival/hook/secret) gate hành động; ~100 event trait-aware = cảm giác hàng nghìn | Mỗi nhân vật có trait fork event; relationship giữa nhân vật trong team sinh event năm sau; hidden stress/sin → bi kịch bất ngờ |
| anti-grind gacha | **AFK Journey** | Seasonal reset mỗi 4 tháng làm phẳng power → hero cũ vẫn relevant; D60 7% vs 4% | "Mỗi kiếp = reset" vốn là native với fantasy của bạn — nhân vật yêu thích không bao giờ lỗi thời |

---

## 3. Teardown từng game (nhóm theo bài học)

### 3.1 — Genre gốc: Life Restart + BitLife

**人生重开模拟器 / Life Restart Simulator (web, viral 2021)**
- *Core loop:* phân bổ điểm 4 chỉ số → random talent (gacha) → bấm next qua từng năm → chết → xem tổng kết → chơi lại. **Auto-play, zero grind** — đây là điểm bạn nên học để trị bệnh B.
- *Meta:* "giữ lại 1 talent" qua các ván — đủ để tạo cảm giác tiến bộ nhẹ mà không nặng.
- *Vì sao chết (bệnh A):* 1.767 event nhưng là túi random không mạch; talent = delta chỉ số; có talent cả ván không kích hoạt.
- *Bài học:* giữ auto-play + meta giữ-talent, NHƯNG talent/item phải đổi *luật chơi* và phải có *mạch xuyên kiếp*.

**BitLife**
- *Core loop:* mỗi năm có thể vào các Activities (gym, thư viện, bác sĩ…) cày chỉ số, rồi Age Up.
- *Vì sao thú vị lúc đầu:* Ribbons (danh hiệu cuối đời) đóng vai *archetype* → có mục tiêu chơi-vai; nhiều subsystem (DLC) tạo bề rộng → chống bệnh A khá tốt.
- *Vì sao chết (bệnh B):* Activities cày *vô hạn* mỗi năm → "tedious", người chơi "skip years to get to the end". Monetization bị mang tiếng "scummiest".
- *Bài học:* lấy ý tưởng "collectible/ribbon mở *verb & playstyle mới*", vứt phần cày chỉ số.

> *Nguồn:* file data GitHub mã nguồn mở của Life Restart (số liệu event/talent chắc chắn); review App Store/Reddit r/BitLifeApp/TapTap/Zhihu (một phần là snippet do site chặn fetch tự động — cần spot-check khi trích nguyên văn).

---

### 3.2 — Chữa "chán vì lặp": item đổi LUẬT, không đổi SỐ

Bài học chung: **gần như không game nào trong nhóm này ship item "+5 stat".** Item mạnh nhất luôn trả lời *"nó viết lại LUẬT nào của ván chơi?"* chứ không phải *"con số to cỡ nào?"*.

**Slay the Spire** — relic viết lại luật:
- *Snecko Eye:* +2 lá/lượt nhưng cost random 0-3 → **đảo ngược deckbuilding**, lá đắt thành tốt.
- *Dead Branch:* exhaust 1 lá → thêm 1 lá random vào tay → biến exhaust từ *chi phí* thành *động cơ*.
- *Runic Pyramid:* không bỏ tay cuối lượt → "dùng hoặc mất" thành "tích để bung".
- *Velvet Choker:* +1 energy nhưng tối đa 6 lá/lượt → cùng 1 relic, ván này là phúc ván kia là họa.
- Doctrine: *"chơi bộ bài mà Spire đưa cho, không phải bộ bạn muốn"*. Dev **cố tình chặn** combo nào sẽ định nghĩa mọi ván → bảo vệ sự khác biệt.

**Hades** — narrative xuyên cái chết (góc quan trọng nhất cho game bạn):
- Death = **màn chuyển cảnh giữa các chương**, không phải Game Over. Mục tiêu thiết kế công khai: *"lấy nỗi đau ra khỏi việc chết và phải bắt đầu lại"*.
- Run thất bại là **chính sử**: Hypnos bình luận đúng *cách bạn vừa chết*; boss nhớ tỉ số.
- Arc cha-con **tiến 1 bước mỗi lần trở về** (~10+ lần thoát mới xong).
- Kỹ thuật sản xuất: **~22.000 voice line / ~300k chữ** chạy qua **hàng đợi ưu tiên/điều kiện** (mỗi câu gắn tag: cách chết, boss đã thắng, boon đã dùng, số lần thoát) → luôn nổi câu *chưa thấy* có ưu tiên cao nhất. Người chơi nói 40-50h vẫn không nghe lại câu cũ.
- Boon = đổi *cách chơi* không phải stat; Duo Boon (28 cái) *hợp nhất cơ chế 2 vị thần* → cảm giác *khám phá*.
- Mọi run đều trả công (Mirror of Night, Heat/Pact of Punishment tự thêm khó sau khi thắng) → "không có cái chết lãng phí".

**Balatro** — joker viết lại engine tính điểm:
- Score = `chips × (+mult) × (×mult)`, áp trái-sang-phải → `30+30=60` vs `30×2×3=360` cùng base. Item "+5" là +Chips, *vô dụng cuối game* khi ngưỡng tăng theo cấp số nhân.
- *Baron:* ×1.5 mult mỗi lá King giữ trên tay → **lật ngược poker**, giờ chơi bài *nhỏ nhất* để giữ King.
- *Obelisk:* +mult mỗi khi chơi hand *khác* hand hay dùng nhất, reset nếu lặp → **cấm tối ưu một bài**, ép đa dạng.
- *Bí mật của LocalThunk (tính dễ đọc):* khi tính điểm, mỗi joker **sáng lên trái-sang-phải khoe đóng góp** → người chơi *thấy vì sao* điểm bùng nổ → cảm giác xứng đáng & muốn đuổi lại.

> *Nguồn:* GDC "Metrics Driven Design" (StS), GDC "Breathing Life into Greek Myth" + phỏng vấn Kasavin (Hades), phỏng vấn LocalThunk Rolling Stone/TouchArcade (Balatro). Wiki/Steam thường 403 fetch tự động; cơ chế đã chéo-xác nhận qua nhiều nguồn.

---

### 3.3 — Interaction economy + Content reuse: Reigns + 80 Days + 60 Seconds

**Reigns** — chuẩn mực kinh tế tương tác:
- 1 vuốt trái/phải = 1 quyết định. Sức nặng đến từ ngoài cử chỉ: **4 thanh chết ở CẢ HAI cực** (Church/People/Army/Treasury) → không thể tối đa hóa gì; **kết quả mờ** (chỉ telegraph bằng kích thước vòng tròn); **căng thẳng liên-phe** (quân đội vui thì ngân khố cạn).
- *Vòng đầu thai:* chết → ngay lập tức làm vua mới, **deck KHÔNG reset**; meta-story lời nguyền Quỷ hàn vào timeline cái chết (Quỷ xuất hiện năm 666, 1332, 1998). Đúng fantasy "mỗi New Game = đầu thai".
- **Card bag (bài học quan trọng nhất cho scaling):** mỗi lượt → (1) *lọc* bỏ card không hợp state, (2) *bốc có trọng số* theo "size" tác giả gán. Bắt đầu chiến tranh → ~10 card chiến tranh phình to chiếm túi; hết chiến tranh → chúng rời đi. **Cùng 1 bộ bài hữu hạn cảm giác khác nhau mỗi ván, không cần viết thêm content.**
- *Volume:* ~770 card lúc ra mắt (→887). *Tooling:* Her Majesty viết script trong **spreadsheet** + plugin đẩy live vào Unity → content-as-data.
- *Ngưỡng mệt:* ~3-4h / khi đã thấy ~80% bộ bài. Failure mode thứ 2: *lựa chọn vô nghĩa* → người chơi ngừng đọc chữ, chỉ canh thanh HUD.

**80 Days (Inkle)** — bậc thầy kiến trúc content:
- Storylet gắn vào *mỗi thành phố VÀ mỗi tuyến đường*, mỗi mảnh gate bằng IF trên world-state. Thành phố *episodic, tự chứa* → viết được *không theo thứ tự*, mảnh nào cũng xuất hiện ở mọi ván thỏa điều kiện.
- **ink** (ngôn ngữ mã nguồn mở) = mô hình copy được: knot/stitch (section), divert (nhảy), conditional choice `* { stamina > 20 } [Run]`, biến/LIST. Tính quyết định: ink **nhớ mọi lựa chọn ở mọi đoạn** → mảnh sau test được "đã thăm X / chọn Y / mang Z".
- Một mảnh → nhiều text bề mặt: sequence `{"Three!"|"Two!"|"One!"}`, cycle `{&Mon|Tue|Wed}`, once-only `{!cười|mỉm cười|nhăn mặt}` (tự biến mất khi cạn = chống lặp built-in), inline `{ mood>0: tích cực | không chịu nổi }`.
- **Con số headline:** 750k chữ tổng, **1 ván chỉ thấy ~2%** (~15k chữ). Biến thiên = *bản đồ tổ hợp* (~150 thành phố, 400+ hành trình, mỗi ván chỉ ~21 chặng) + *gate theo state* + *biến thể text* + *chỉ số tính cách ẩn* người chơi không bao giờ thấy.
- *Rủi ro họ cảnh báo:* các hub bắt buộc gần London/Âu (mọi ván đều qua) lộ lặp nhanh nhất → **front-load biến thiên ở nơi người chơi không tránh được.**

**60 Seconds** — taxonomy event chuẩn để bê thẳng:
- Mỗi event được *gõ kiểu*: **Yes/No** / **Items** (chọn 1 đồ để giải) / **Send-Someone** (cử 1 thành viên làm chi phí). Effect = thêm/bớt item, đổi trạng thái thành viên.
- *Cảnh báo:* pool nhỏ → "thấy hết content trong 30 phút đầu"; than phiền số 1 là **RNG tách rời kỹ năng** ("tung đồng xu, người chơi không kiểm soát được gì"). → Đừng để quyết định năm thành máy kéo xèng.

> *Nguồn:* Reigns deep-dive Alliot (gamedeveloper.com), Reigns-as-storylet (videlais.com), ink syntax (github.com/inkle/ink), 80 Days postmortem (gamedeveloper.com), Storylets/QBN (emshort.blog), 60 Seconds taxonomy (fandom).

---

### 3.4 — Raise-sim + Gacha + Emergent: LLtQ + Princess Maker + AFK + CK3

**Long Live the Queen** — death-as-learning:
- Nuôi công chúa 40 tuần (đúng cấu trúc "bấm next, mỗi chu kỳ 1 quyết định"). Phân bổ học 4 nhóm skill → event gate bằng skill-check → fail sai lúc = permadeath. **11+ kiểu chết**, nhiều ending.
- **Cái chết là collectible:** menu chính có "Deaths Checklist" format y như danh sách thành tựu → chết = "tìm ra cách chết mới", không phải sỉ nhục.
- **Fail dễ hiểu khi nhìn lại:** chết vì thiếu skill cụ thể ở tuần cụ thể → bài học hành động được "kiếp sau raise X trước tuần N".
- *Điểm yếu cần tránh:* fail *nhị phân* (sống/chết), không *rẽ nhánh* sang câu chuyện khác-mà-hợp-lệ → **fail đôi khi nên chuyển hướng, không chỉ kết thúc.**

**Princess Maker 2** — ending emergent từ ngưỡng:
- Hàng chục ending **mọc ra từ tổ hợp ngưỡng stat**, không phải cây nhánh tay-viết → rẻ-viết, replay-cao, *hệ thống* sinh outcome.
- **Internal parameter ẩn** (sin/stress) → nuôi "tốt" vẫn ra ending tối → bất ngờ emergent.
- Benchmark "săn ending": người chơi replay để *khám phá* ending chưa mở → coi ending là bộ sưu tập.

**AFK Arena / AFK Journey** — chẩn đoán bệnh "item không khác nhau":
- *Bẫy:* **power là trục duy nhất** → hero mới chỉ là số to hơn. Power creep **làm vô hiệu collection cũ** (hero hôm qua thành lỗi thời "qua sự lỗi thời, không qua nerf") → collection thành treadmill.
- *Trần cấu trúc:* khi rarity *quyết định* power tối đa (6★ > 5★ tuyệt đối) → mọi nhân vật rarity thấp "vô dụng dù kit hay" → dev kẹt trong scaling dọc vĩnh viễn → "tự kiệt sức".
- *Vì sao bỏ:* mốc D30 — chuyển từ khám phá (vui) sang "nhiệm vụ ngày + gom tài nguyên idle" (cày). Story không gánh được vì unit không có sức nặng narrative.
- **Thuốc giải các dev giỏi dùng:** (1) nhân vật **enabler/support** chống power-creep (Merlin/Skadi FGO top 2-3 năm vì *kích hoạt* người khác chứ không *out-stat*); (2) Genshin coi mỗi nhân vật là *kit* mở *option space* (reaction/team combo) chứ không phải ceiling sát thương; (3) **seasonal reset** làm phẳng power (AFK Journey D60 7% vs 4%); (4) **rank/dupe progression** thay vì rarity-locked → "cá nhân hơn", power nhân vật bạn *thích*.

**Crusader Kings 2/3** — story emergent không tay-viết:
- Bạn LÀ một nhân vật, có **trait / stress / relationship / ambition**; chết → kế vị cho người thừa kế (trait thừa hưởng một phần) → câu chuyện tiếp qua dòng tộc. Đây là "đầu thai = ván mới" dưới dạng huyết thống liên tục.
- **Trait là HÀNH VI, không chỉ modifier:** Brave/Greedy/Wrathful đổi event & option bạn thấy; Wrathful chọn "bình tĩnh" phải **trả stress vì làm trái bản tính** → trait *chống lại* người chơi.
- **Stress = engine bi kịch:** làm trái trait → stress → mental break (nghiện rượu, hoang tưởng) → quyết định "tối ưu" có thể làm vỡ nhân vật.
- **Relationship typed & directional** (love/rival/**hook** blackmail/**secret**) *gate hành động* → rivalry mở scheme giết người; secret thành hook. Relationship → event → relationship = vòng tự nuôi.
- **Nguyên tắc vàng (Fåhraeus, GDC 2014):** event nên *liên quan/tác động/đắm chìm trong sim bên dưới* để người chơi nhớ **câu chuyện của CHÍNH HỌ, không phải của dev**. Author ~100 event *đọc trait/relationship/stress rồi rẽ* → tổ hợp khiến mỗi kiếp độc nhất từ pool nhỏ.

> *Nguồn:* Wikipedia/Fandom LLtQ & Princess Maker; naavik.co (AFK Journey), medium illumination-gaming (power creep), gamedeveloper.com (Study on Gacha Progression); GDC Vault "Emergent Stories in CK2", acoup.blog, Springer "What Makes a Successful Emergent Narrative: CK2".

---

## 4. Kiến trúc content — câu trả lời cho bài toán scaling

Đây là phần "make-or-break". Bạn KHÔNG tay-viết vô hạn năm. Cả Reigns (800 card), 80 Days (750k chữ), CK (~100 event) đều giải bằng cùng một mô hình: **storylet / quality-based narrative (QBN)**.

### 4.1 — Trần tương tác (thuốc cho bệnh B)
- **Cứng: ≤1 quyết định bắt buộc/năm.** Phần lớn năm = **0 quyết định** → bấm "next", một câu hệ quả tự resolve (stat trôi, event *kể* nhưng không đòi input). Chỉ bung quyết định thật ở năm có storylet đủ điều kiện kích hoạt.
- **KHÔNG click cày stat. Bao giờ.** Thay grinding bằng **stat trôi thụ động + lựa chọn có trọng số thưa thớt** làm stat đổi như *hệ quả phụ* của quyết định narrative.
- **Làm 1 input nặng kiểu Reigns:** 3-4 thanh đời đối kháng dual-bounded, mỗi chọn lựa đánh đổi, magnitude ẩn một phần.
- **Hình dạng session: thiết kế cho "kiếp 10 phút"** — chơi trọn 1 kiếp trong 1 burst ngắn (driver giữ chân số 1 của Reigns).

### 4.2 — Schema event (đề xuất bê thẳng vào code)

> ⚠️ **Schema dưới đây là bản nháp lịch sử của vòng research.** Schema chính thức (English identifier, Effects DSL, đầy đủ entity) ở **doc 05** — agent dev/content chỉ theo doc 05.
Author mỗi event MỘT lần thành storylet, thả vào pool phẳng, để engine ráp lại một kiếp khác mỗi ván. Spreadsheet-friendly:

```yaml
event:
  id: ban_be_ru_re_nghi_hoc
  type: yes_no            # yes_no | pick_item | commit_relationship | passive
  character: "Bạn thân"   # chân dung/người nói
  precondition:           # "cái IF béo" — boolean trên life-state
    age: [15, 18]
    money: ">= 0"
    flags_required: [dang_di_hoc]
    flags_forbidden: [da_bo_hoc]
  weight: 5               # size trong túi: to hơn = dễ bốc hơn khi đủ điều kiện
  text:                   # hỗ trợ biến thể text theo state
    "{ money < 100: ... | ... }"
  choices:
    left:  { text: "Đi",    effects: [{money: -50}, {relationship: +10}, {reputation: -5}], set_flags: [tron_hoc] }
    right: { text: "Không", effects: [{relationship: -5}], set_flags: [] }
  one_time: true          # tiêu thụ sau khi fire (chống lặp)
```

**Engine mỗi năm:** lọc pool theo precondition → bốc random có trọng số → render (text biến thể theo state) → áp effect → ghi flag. Event mới chỉ cần khai báo precondition rồi nhập pool — không phải đi dây lại.

### 4.3 — Chiến thuật tái dùng content (cảm giác vô hạn từ pool hữu hạn)
1. **Card bag (quan trọng nhất):** eligibility + trọng số bốc là *hàm của life-state* → cùng pool ra kiếp khác mỗi ván. "Nghèo + bệnh" tuổi 40 bốc từ phân phối khác hẳn "giàu + độc thân" — miễn phí.
2. **Coverage scarcity, không phải cây nhánh:** nhắm như 80 Days — 1 kiếp chỉ surface một lát mỏng. Author ~200-400 storylet, hiện ~30-50/kiếp. Không cần vô hạn năm — cần pool đủ sâu để 2 kiếp rẽ khác nhau.
3. **Text biến thể theo state** (sequence/conditional kiểu ink): 1 event, nhiều text theo tuổi/giàu/thời đại.
4. **Flag one-time / sticky** để event tác động không lặp y nguyên.
5. **Nhân vật tái xuất có state:** bạn thân, kẻ thù, cha mẹ tái xuất qua các giai đoạn đời với stake tiến triển. *VN-specific:* gia đình/họ hàng, làng, Tết, mạch học→làm→cưới là anchor tự nhiên.
6. **Hidden stat** (kiểu 80 Days/CK): 1-2 chiều tính cách vô hình gate event → content lặp cảm giác phi-tất-định.
7. **Tránh 2 kẻ giết người đã biết:** (i) **thứ tự event cố định** (Yes Your Grace) → luôn random/weight; (ii) **RNG tách rời kỹ năng** (60 Seconds) → outcome phải telegraph đủ để người chơi *làm chủ* kết quả.

---

## 5. Bảy luật thiết kế BẮT BUỘC

1. **Collectible đổi LUẬT, không đổi SỐ.** Test: đổi item/nhân vật này lấy cái cùng-power, năm sau / trận sau có chơi *khác* đi không? Không → đó là số AFK Arena, bạn vừa tái tạo bệnh A.
2. **Trần tương tác ≤1 quyết định bắt buộc/năm**, phần lớn năm 0 click; bỏ hẳn cày stat; làm 1 quyết định nặng kiểu Reigns.
3. **Death = màn chuyển cảnh có kịch bản, NHỚ kiếp trước.** Cõi trung giới/Diêm Vương/bà tổ nói 1 câu keyed vào *cách bạn vừa sống & chết*, qua hàng đợi ưu tiên có điều kiện (kiểu Hypnos). Rẻ nhất, đánh thẳng bệnh A.
4. **Mang LINH HỒN qua kiếp, không mang chỉ số.** Meta-layer Nghiệp/Phúc (kiểu Mirror of Night) cho unlock vĩnh viễn, respec được; **đảm bảo không kiếp nào lãng phí** (đứa trẻ chết yểu vẫn nạp tiến độ). Seed vài "linh hồn vướng nghiệp" (tri kỷ/kẻ thù/chủ nợ) tái sinh cùng, nhớ mơ hồ kiếp trước, arc tiến 1 nhịp mỗi lần đầu thai.
5. **Content = engine storylet/QBN** (Phần 4), không phải kịch bản tuyến tính.
6. **Nhân vật = kit/trait-lens, ưu tiên enabler.** Trait *hành vi* fork event + tốn stress khi làm trái bản tính (CK); relationship typed gate hành động; nhân vật chung-rarity có thể best-in-slot cho một tình huống đời Việt cụ thể (cô bán hàng là người duy nhất qua được năm "sống sót kinh tế thị trường").
7. **Death & ending là bộ sưu tập** (LLtQ Deaths Checklist): "chết kiểu mới" = badge → reframe thất bại thành khám phá, đẩy replay. Thêm **tính dễ đọc** (Balatro): cuối thập kỷ, từng trait *sáng lên tuần tự* khoe đóng góp vào điểm-cuộc-đời.

**Guardrail từ Hades:** cho meta-story một **đích thật, tới được** qua nhiều kiếp (thoát luân hồi / hội tụ đủ linh hồn vướng nghiệp / giác ngộ) → mỗi đầu thai là tiến tới điều gì đó, không phải treadmill vô tận.

---

## 6. Hàm ý cho bối cảnh Việt Nam (dùng làm input cho research tiếp theo)

- **Anchor tái xuất tự nhiên:** gia đình/họ hàng, làng quê, Tết, mạch đời học→làm→cưới→có con→già. Đây là chỗ đặt nhân vật tái xuất + relationship loop (luật 6).
- **Engine cảm xúc kiểu Hades dịch sang VN:** cõi trung giới / ông lái đò / Diêm Vương phán xử / hồn bà ngoại — nơi delivery 1 câu keyed vào kiếp vừa rồi.
- **Trait/biến thể hợp văn hóa:** "Con một / Trưởng tộc" (×1.5 mỗi người phụ thuộc bạn nuôi), "Người hoài cổ" (+mult mỗi năm chọn khác năm trước), "Nghiệp" (cửa đóng → cơ hội mở).
- **Difficulty opt-in kiểu Pact of Punishment:** tự chọn thời chiến / bệnh mãn / gia đình đông để mở nhánh story hiếm + karma tốt hơn.
- **Engine tăng trưởng:** thẻ tổng kết cuộc đời *chia sẻ được* ("Tôi đầu thai làm gánh hàng rong Sài Gòn 1975, chết năm 34 vì lao lực, để lại 3 con") = công cụ viral bản địa.
- **CẦN research riêng (chưa làm trong vòng này):** (a) thời kỳ × giai tầng × sự kiện đặc trưng Việt; (b) **bản đồ vùng nhạy cảm** (chiến tranh/chính trị) — chỗ nào chơi vui được, chỗ nào né. → đây là Track 4 trong plan gốc.

---

## 7. Caveat nguồn & việc tiếp theo

**Độ tin nguồn:**
- *Chắc chắn:* số liệu Life Restart (file data GitHub mã nguồn mở); cơ chế các game (chéo-xác nhận nhiều nguồn độc lập + GDC talk/phỏng vấn dev).
- *Cần spot-check khi trích nguyên văn:* một phần review từ Reddit/Zhihu/TapTap/Fandom/App Store/Steam là **snippet search** (các site này 403 fetch tự động). Schema card Reigns là *tái dựng* từ dev deep-dive, không phải source code công khai.

**Việc tiếp theo đề xuất (theo plan gốc):**
1. **Track 2 — validate "cái vui":** paper prototype 1 kiếp Việt 80 năm, ~80-120 event trên Google Sheet, tự "chơi" random để cảm nhận chỗ nhạt. (Trước khi code.)
2. **Track 4 — content Việt:** thư viện "thân phận × thời đại" + bản đồ vùng nhạy cảm.
3. **Track 3 — chốt schema:** chuẩn hóa schema event ở Phần 4 thành format thật + tính số lượng content cần.
4. **Sprint build:** vertical slice 1 thân phận, 80 năm, ~100 event, bấm-next-tới-chết + màn tổng kết → tự chơi 20 ván. Nếu không muốn chơi ván 21 → quay lại Track 2.

> **Quy tắc đo lường xuyên suốt:** mở Life Restart chơi 5 ván, ghi 10 event làm bạn "ồ" hoặc bật cười. Đó là chuẩn chất lượng tối thiểu mỗi event của bạn phải đạt.
