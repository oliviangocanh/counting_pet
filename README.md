# 🐾 Game Đếm Thú Cưng

Game học sinh đếm số chó và mèo trong ảnh, thi đấu với AI dùng YOLOv8.

## Cấu trúc

```
pet_counting_game/
├── web_server.py        # Flask backend + AI
├── ai_player.py         # YOLOv8 detection
├── requirements.txt     # Dependencies
├── anh_test/            # Ảnh gốc cho AI đọc
│   └── *.jpg
└── web/                 # Frontend
    ├── index.html
    ├── style.css
    ├── game.js
    └── anh_test/
        ├── labels.json  # Đáp án đúng mỗi ảnh
        └── *.jpg
```

## Cài đặt

**Yêu cầu:** Python 3.9+

```bash
pip install -r requirements.txt
```

## Chạy

```bash
python web_server.py
```

Mở trình duyệt tại: **http://localhost:5000**

## Cách chơi

1. Bấm **Bắt Đầu Chơi** (lần đầu chờ ~20 giây để AI load model)
2. Nhìn ảnh, đếm số chó và mèo, nhập vào ô và bấm **Xác Nhận**
3. Xem kết quả — ảnh có bounding box của AI, điểm số cả hai
4. Chơi 3 vòng, ai nhiều điểm hơn thắng

## Thêm ảnh mới

1. Thêm ảnh vào `anh_test/` và `web/anh_test/`
2. Cập nhật `web/anh_test/labels.json` với số con vật đúng:
```json
{
  "ten_anh.jpg": 5
}
```

## Yêu cầu môi trường

- Cần kết nối internet lần đầu để tải YOLOv8 weights (~140MB)
- Sau lần đầu model được cache lại tự động
