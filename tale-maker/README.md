# Tale Maker

Công cụ soạn lá truyện (storylet) cho game đầu thai. Soạn dạng card/form → xuất JSON
sạch khớp schema doc 05/06 → Claude đọc/chuẩn hóa → lên game.

## Chạy

**Cách 1 — có server (khuyến nghị, có tự lưu vào file):**
```bash
node server.js
# mở http://localhost:7799
```
Nội dung tự lưu vào `content/*.json` (git theo dõi được, Claude sửa thẳng).
Đổi cổng: `PORT=8080 node server.js`.

**Cách 2 — không cần server:** mở thẳng `index.html` bằng trình duyệt.
Tự lưu ở localStorage. Dùng nút **Xuất JSON / Nhập JSON** để mang dữ liệu ra/vào.

## Vòng cộng tác (Thịnh ↔ Claude)

Mỗi lá có **trạng thái**:
`Nháp` → `Chờ Claude` → `Claude đã chuẩn hóa` → `Chốt`.

- Thịnh viết `Văn` + `Lựa chọn` (phần sáng tạo), bật trạng thái sang **Chờ Claude**.
- Claude điền `Điều kiện` + hệ quả + cờ + 2 biến quan hệ + đánh mức dệt → **Claude đã chuẩn hóa**.
- Thịnh proofread → **Chốt**.

## Cấu trúc

```
tale-maker/
  server.js     # server tí hon (Node, không thư viện)
  index.html    # vỏ giao diện
  styles.css    # giao diện sạch, màu theo tông
  app.js        # toàn bộ logic
  content/      # dữ liệu JSON (tự tạo khi chạy lần đầu)
    storylets.json  threads.json  souls.json
    locations.json  objects.json  loadout.json
```

## Tab

- **Lá truyện** — soạn storylet (văn, tông/loại/mức dệt, lựa chọn cứng/slot động, phán định, điều kiện).
- **Tale Thread** — chuỗi mắt xích cổ tích (ignition, steps, moral_fork, payoff).
- **Nhân vật / Địa điểm / Vật phẩm / Loadout** — bảng thực thể để dropdown có cái mà chọn.

## Chưa có (Phase 2)

Nút **▶ Chơi thử** (playtest 1 kiếp) — sẽ thêm sau; nó chính là engine game.
