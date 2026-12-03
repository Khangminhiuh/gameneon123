# Neon Duel

[Bản chơi online](https://neon-duel-khang.engagingshrew2.chatgpt.site)

## Vào trận

Xoay điện thoại ngang. Chọn Đấu với máy hoặc Mời bạn đấu, xem trước Miku, Rex, Naruto và Faker rồi xác nhận võ sĩ. Với chế độ online, gửi đường dẫn phòng cho đối thủ. Người nhận chọn võ sĩ và bấm Sẵn sàng. Hai người có thể dùng hai mạng khác nhau.

Một trận dài 60 giây. Hạ hết máu đối thủ để thắng. Hết giờ, võ sĩ nhiều máu hơn thắng. Hai người được chọn cùng võ sĩ. Lúc đó người chơi 2 có màu khác.

| Thao tác | Bàn phím |
|---|---|
| Di chuyển | A/D hoặc ←/→ |
| Nhảy | Space |
| Đấm, đá | J, L |
| Đỡ | K |
| Chiêu riêng | I |

Nối liên tiếp các đòn khác loại trong khoảng 0,83 giây để tạo combo tối đa 3 hit. Đòn bị đỡ làm mất chuỗi.

Miku có Lướt âm để áp sát. Rex có Chấn quyền với tầm đánh xa hơn cú đấm thường. Naruto dùng Rasengan đẩy lùi đối thủ. Faker dùng Quỷ Vương đánh ở tầm trung. Lướt âm gây 9 sát thương, hồi 3 giây. Chấn quyền gây 14, hồi 4,5 giây. Rasengan gây 12, hồi 4 giây. Quỷ Vương gây 8, hồi 3,5 giây. Đấm gây 6 và đá gây 8. Combo giảm sát thương từng hit kế tiếp xuống 80% và 65%, làm tròn. Đỡ đòn thường mất 0 máu, đỡ chiêu riêng mất 1. Trên màn hình cảm ứng, kéo cần trái sang hai bên để đi, nhấn nút Nhảy riêng để bật lên. Giữ hướng trong khi nhảy để nhảy tiến hoặc lùi. Kéo xuống để đỡ. Bốn nút bên phải xếp hình thoi: I trên là chiêu riêng, J trái là đấm, K phải là đỡ và L dưới là đá. Nút dưới đồng hồ dừng được trận với máy. Ở trận online, menu cho phép rời phòng trong khi trận vẫn tiếp tục.

## Chạy source

Giải nén, cài Node.js 22.13 trở lên, mở terminal trong thư mục chứa README.md rồi chạy:

```sh
npm start
```

Mở http://localhost:8080. Không cần cài thư viện npm. Máy chủ thử nghiệm dùng SQLite trong bộ nhớ, phòng sẽ mất khi tắt máy chủ. Để thử hai người ngay trên máy, mở link mời trong một tab hoặc cửa sổ khác.

## Các tệp chính

- public/index.html và style.css: màn hình ngang, phòng chờ, chọn võ sĩ và HUD.
- public/client.js: xử lý bàn phím/cảm ứng, AI, phòng online và vẽ trận.
- public/arena.js: luật mô phỏng chung cho cả hai chế độ.
- public/motion.js: chọn khung hình có sẵn cho từng trạng thái, giữ nguyên tỉ lệ pixel.
- public/*-frames.png: mỗi võ sĩ có 21 khung 80 × 80. Ảnh chân dung và hình chọn võ sĩ dùng cùng bảng màu.
- art/draw_sprites.py: bản vẽ trên lưới nguyên, bảng màu và tọa độ từng tư thế. Chạy bằng Python có Pillow để xuất lại toàn bộ ảnh.
- worker.mjs: máy chủ phòng đấu và đồng bộ trạng thái.
- drizzle/: lược đồ phòng đấu SQLite/D1.
- build.mjs: đóng gói giao diện, ảnh và Worker vào dist/server/index.js.
- dev.mjs: máy chủ Node để chạy cùng game trên máy cá nhân.

Bản online dùng Worker và cơ sở dữ liệu D1 với binding DB. Khi tự host trên nền tảng tương thích, tạo binding DB và áp dụng drizzle/0000_rooms.sql trước khi triển khai Worker do npm run build tạo ra.

## Deploy Vercel

Chọn thư mục chứa vercel.json làm Root Directory. Vercel phục vụ giao diện từ public và chuyển bốn API phòng đấu đến máy chủ Neon Duel. Giữ nguyên public, vercel.json và địa chỉ máy chủ khi upload.
