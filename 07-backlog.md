# Backlog — các mục đã chốt hướng nhưng chưa làm

> Cập nhật 03/07/2026. Mỗi mục khi làm thật sẽ chuyển vào doc/spec tương ứng.

## 1. Kiếp đầu semi-scripted (onboarding)
Kiếp đầu tiên phải được bảo hành khoảnh khắc "ồ": đảm bảo trúng 1–2 Tale Thread quen thuộc (Rìu Vàng Rìu Bạc là ứng viên số 1), một cái chết đáng nhớ, và màn Diêm Vương đầy đủ — trong ~10 phút đầu. Cách làm: ghim pool bốc bài của kiếp 1 (thread + death card chọn sẵn), từ kiếp 2 thả random. Đưa vào spec khi làm onboarding.

## 2. Bộ verb riêng cho route Ác (hoãn — sau core loop)
Route ác có động từ riêng (dọa, đoạt, mưu hại, mua chuộc…) thay vì chỉ chịu độ khó cao. Hoãn vì tốn công dev; trước mắt route ác dùng chung verb, khác biệt bằng `tone: dark` (doc 06 §5) + nội dung nhánh tối độc quyền (doc 02 §3). Xem lại sau vertical slice.

## 3. Migrate tale-maker sang schema English
Bộ doc đã chuyển toàn bộ identifier sang English snake_case (bảng migrate: doc 05 §2). Tool `tale-maker/` (form + JSON keys trong `app.js`, `content/*.json`) vẫn đang dùng tên tiếng Việt cũ (`van`, `tong`, `muc_det`…) → cần cập nhật khi quay lại dùng tool, kèm script convert content cũ nếu đã có dữ liệu.

## ~~4. Đồng bộ thang nghiệp doc 02~~ ✅ Xong 02/07/2026
Doc 02 §2–§3 đã viết lại theo thang 0–10, khởi đầu 5, luật hysteresis (thử ác 1 kiếp → kiếp sau về 5; chỉ giữ 4 nếu tiếp tục route ác).

## 5. Pack lục đạo — realm khác làm DLC (scale-up sau)
Khung pack thân phận (manifest, origin, hook thời thế, coverage QC, ranh giới CORE/PACK) đã chuyển vào **doc 05 §3.11** (03/07/2026) — mỗi thân phận người là một pack khép kín ngay từ v1. Còn lại cho scale-up: **thiết kế chi tiết từng realm** (ngạ quỷ, súc sinh…) = pack với manifest `realm` riêng — số stage & `death_rate` curve riêng, 2 đèn sinh tồn riêng (định nghĩa trong CONFIG, đã bake), trọng số `life_score` riêng; cửa vào theo `karma_tier` (`demonic`/`fallen` → cõi thấp). Engine không đổi; mỗi realm bán dạng DLC.
