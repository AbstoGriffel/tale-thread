# Tale Thread — bản web playtest

Giao diện "trang truyện cuộn" (option 1). Load content YAML **thật** từ `../content` — sửa YAML là refresh thấy ngay, không cần build.

## Chạy local

Phải chạy qua HTTP server **từ thư mục gốc repo** (`Game dev/`), vì web đọc `../content`:

```bash
# từ thư mục Game dev
python -m http.server 8000
# hoặc: npx serve
```

Mở: `http://localhost:8000/web/`

## Push lên web

Push **cả repo** (cần `web/` + `content/`) lên GitHub Pages / Netlify / Vercel (static, không cần build). URL game: `https://<host>/web/`.

## Tham số URL

- `?auto=1` — tự chơi liên tục (soak test content, xem starvation)
- `?content=<path>` — đổi đường dẫn content base (mặc định `../content`)

## Ghi chú

- Nút `≫` trên thanh công cụ: tua nhanh delay giữa các beat.
- Nút `☰`: xem căn cơ (chỉ số ẩn), người đã gặp, bộ sưu tập.
- Meta (karma, sổ nhân duyên, sưu tập) lưu `localStorage` — nút "xóa luân hồi" ở màn hình đầu để reset.
- Engine JS port 1:1 từ `engine/simulate.py`; dòng `(pool cạn lá...)` xuất hiện trong truyện = content starvation.
