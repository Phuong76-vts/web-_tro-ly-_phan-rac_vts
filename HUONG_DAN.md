# GREEN AI – Trợ lý phân loại rác thông minh
## Hướng dẫn từng bước: huấn luyện – kết nối – chạy thử – đưa lên mạng

Ứng dụng chạy hoàn toàn trên trình duyệt, **miễn phí, không cần API key**. Mô hình do chính em huấn luyện bằng Google Teachable Machine, ứng dụng không hề giả lập kết quả.

---

## Phần 0. Bộ file gồm những gì?

```
green-ai/
├── index.html     ← giao diện (khung trang)
├── style.css      ← màu sắc, bố cục (đổi màu ở khối :root đầu file)
├── config.js      ← CẤU HÌNH: đường dẫn mô hình, ngưỡng tin cậy, tên nhóm, hướng dẫn xử lý rác
├── app.js         ← mã chính (camera, nhận diện, thống kê)
├── HUONG_DAN.md   ← file này
└── model/         ← (em tự tạo ở Phần 3, chứa 3 file mô hình)
```

---

## Phần 1. Chuẩn bị ảnh và vật mẫu

Chuẩn bị mỗi nhóm **5–10 món khác nhau** (càng đa dạng càng tốt):

| Nhóm | Ví dụ vật mẫu |
|---|---|
| Rác nhựa | chai nước, hộp nhựa, ly nhựa, ống hút, túi ni lông, vỏ bánh kẹo |
| Giấy | vở cũ, tờ giấy nháp, hộp giấy, bìa carton, giấy gói |
| Rác hữu cơ | vỏ chuối, vỏ cam, lá cây, rau củ, vỏ trứng |

Chuẩn bị thêm một khung nền sạch (bàn học, tường) để chụp lớp “Nền”.

**Lưu ý an toàn:** chỉ dùng rác sạch, không dùng vật sắc nhọn, thủy tinh vỡ, pin, đồ ăn hỏng nặng. Rửa tay sau khi thao tác.

---

## Phần 2. Huấn luyện mô hình bằng Teachable Machine

### Bước 1. Tạo dự án
1. Mở **https://teachablemachine.withgoogle.com**
2. Bấm **Get Started** (Bắt đầu) → chọn **Image Project** → chọn **Standard image model**.

### Bước 2. Tạo 4 lớp (class) và đặt tên
Bấm vào tên “Class 1”, “Class 2”… để đổi tên, bấm **Add a class** để thêm lớp. Em tạo đúng 4 lớp:

| Lớp | Tên đặt trong Teachable Machine |
|---|---|
| 1 | `Rác nhựa` |
| 2 | `Giấy` |
| 3 | `Rác hữu cơ` |
| 4 | `Nền` (không có rác) |

> Vì sao cần lớp **Nền**? Nếu không có lớp này, khi camera không thấy rác, AI vẫn “ép” chọn một trong 3 loại và đoán bừa. Lớp Nền không bị tính vào thống kê.
>
> Ứng dụng nhận tên lớp **không phân biệt hoa thường và dấu**, nên “Rác nhựa”, “rac nhua”, “Plastic” đều được.

### Bước 3. Thu thập ảnh mẫu
Với mỗi lớp, bấm **Webcam** → cho phép camera → **giữ nút “Hold to Record”** để chụp liên tục.

Quy tắc để mô hình chính xác:
- Mỗi lớp **ít nhất 100–150 ảnh** (lớp Nền cũng vậy).
- Mỗi món đồ chụp **nhiều góc**: xoay, nghiêng, lật, gần – xa.
- Đổi **nền** (bàn, tay cầm, tờ giấy trắng…), đổi **ánh sáng** (gần cửa sổ, trong lớp).
- Mỗi lớp nên có **nhiều món khác nhau**, không chỉ một món.
- Cầm vật **ở giữa khung hình**, chiếm phần lớn khung (giống lúc dùng thật).
- Đừng để mặt người hoặc thông tin cá nhân lọt vào khung hình mẫu.
- Lớp **Nền**: chụp bàn trống, tường, bàn tay không cầm gì, khung cảnh lớp học.

### Bước 4. Huấn luyện
1. Bấm **Train Model** (giữ nguyên thông số mặc định: Epochs 50, Batch size 16, Learning rate 0.001).
2. **Không đóng hoặc chuyển tab** cho đến khi hiện “Model Trained”.

### Bước 5. Thử nghiệm và cải thiện
- Ở khung **Preview**, đưa từng món lên camera, quan sát phần trăm.
- Món nào bị nhầm → chụp **thêm 30–50 ảnh** món đó vào đúng lớp → **Train Model** lại.
- Mục tiêu: các món quen thuộc đạt từ **90% trở lên**.

### Bước 6. Tự kiểm tra độ chính xác (nên làm để ghi vào báo cáo)
Lấy 10 món mới (chưa chụp mẫu) cho mỗi nhóm, thử từng món và ghi bảng:

| Nhóm | Số lần thử | Số lần đúng | Độ chính xác |
|---|---|---|---|
| Rác nhựa | 10 | … | …% |
| Giấy | 10 | … | …% |
| Rác hữu cơ | 10 | … | …% |

---

## Phần 3. Xuất mô hình và kết nối vào ứng dụng

Bấm **Export Model** → thẻ **Tensorflow.js**. Có hai cách, chọn **một** cách:

### Cách A – Dùng link chia sẻ (nhanh nhất)
1. Chọn **Upload (shareable link)** → bấm **Upload my model**.
2. Chép đường link hiện ra, dạng: `https://teachablemachine.withgoogle.com/models/AbCdEfG12/`
3. Mở file **`config.js`**, sửa dòng:
   ```js
   MODEL_URL: "https://teachablemachine.withgoogle.com/models/AbCdEfG12/",
   ```
   (nhớ giữ dấu `/` ở cuối)

Ưu điểm: không cần chép file. Nhược điểm: phụ thuộc Internet và máy chủ Google.

### Cách B – Tải mô hình về để cùng thư mục web (ổn định, khuyên dùng khi đi thi hoặc trình diễn)
1. Chọn **Download** → bấm **Download my model** → được file `.zip`.
2. Giải nén, trong đó có 3 file: `model.json`, `metadata.json`, `weights.bin`.
3. Trong thư mục `green-ai`, tạo thư mục con tên **`model`** và chép đủ 3 file vào đó.
4. `config.js` giữ nguyên: `MODEL_URL: "./model/",`

---

## Phần 4. Chạy thử trên máy tính

> ⚠️ **Không bấm đúp mở file `index.html` trực tiếp.** Trình duyệt sẽ chặn đọc mô hình và camera. Phải chạy qua máy chủ cục bộ (localhost). Có 3 cách, chọn một:

**Cách 1 – Visual Studio Code (dễ nhất)**
1. Cài tiện ích **Live Server**.
2. Mở thư mục `green-ai` trong VS Code → chuột phải `index.html` → **Open with Live Server**.

**Cách 2 – Python (nếu máy có cài Python)**
Mở Terminal/CMD trong thư mục `green-ai`, gõ:
```
python -m http.server 8000
```
Mở trình duyệt vào **http://localhost:8000**

**Cách 3 – Node.js**
```
npx serve
```

### Thử chạy
1. Đợi dòng trạng thái báo **“✅ Mô hình sẵn sàng. Các lớp: …”**.
2. Bấm **Bật camera** → cho phép camera.
3. Đưa một chai nhựa vào giữa khung:
   - Tên loại rác, **độ tin cậy** và **hướng dẫn xử lý** hiện bên phải.
   - Giữ vật yên 1–2 giây, thanh tiến trình đầy → **Bảng thống kê** tăng 1 lần.
4. Muốn đếm tiếp: bỏ vật ra (hoặc đổi vật khác) rồi đưa vào lại.
5. Điện thoại hoặc máy không có camera: dùng nút **Chọn ảnh**.

---

## Phần 5. Đưa lên mạng để dùng trên điện thoại (miễn phí)

Camera trên điện thoại **bắt buộc dùng địa chỉ https://**, nên cần đưa lên mạng.

### Cách 1 – Vercel qua GitHub (phù hợp quy trình sẵn có)
1. Tạo kho (repository) mới trên GitHub, tải toàn bộ thư mục `green-ai` lên, **nhớ có cả thư mục `model/`** (nếu dùng Cách B).
2. Vào vercel.com → **Add New → Project** → chọn kho vừa tạo.
3. Framework chọn **Other**, không cần build → bấm **Deploy**.
4. Nhận link `https://tên-dự-án.vercel.app` → mở bằng điện thoại, cho phép camera.

### Cách 2 – Kéo thả (Netlify Drop)
Vào app.netlify.com/drop, kéo thả thư mục `green-ai` vào là có link https.

---

## Phần 6. Tùy chỉnh (chỉ cần sửa `config.js`)

| Muốn đổi | Sửa ở đâu |
|---|---|
| Đường dẫn mô hình | `MODEL_URL` |
| Độ tin cậy tối thiểu để ghi thống kê (mặc định 85%) | `CONFIDENCE_THRESHOLD` (0.80–0.95) |
| Thời gian giữ vật trước khi ghi (mặc định ~1,2 giây) | `STABLE_FRAMES` (tăng = chậm và chắc hơn) |
| Tên, biểu tượng, màu từng nhóm | `CLASSES → name / icon / color` |
| Hướng dẫn xử lý rác theo quy định của trường, địa phương | `CLASSES → bin / tips` |
| Tên lớp khác trong Teachable Machine | thêm vào `aliases` |
| Màu chủ đạo của trang | `style.css`, khối `:root` |

---

## Phần 7. Khắc phục sự cố

| Hiện tượng | Nguyên nhân và cách xử lý |
|---|---|
| “Không tải được mô hình” | Sai `MODEL_URL`; thiếu file trong `model/`; hoặc mở file trực tiếp (không qua máy chủ). Kiểm tra lại Phần 3–4. |
| Camera không bật | Chưa cho phép camera (bấm ổ khóa cạnh địa chỉ); đang dùng `http://` thay vì `https://`/localhost; camera đang bị ứng dụng khác dùng. |
| “Nhãn … chưa khớp” | Tên lớp trong Teachable Machine không giống nhóm nào. Đổi tên lớp hoặc thêm vào `aliases`. |
| Hay nhận nhầm | Chụp thêm ảnh đa dạng cho lớp bị nhầm, huấn luyện lại; đảm bảo đủ sáng; giữ vật ở giữa khung. |
| Luôn báo “Độ tin cậy thấp” | Thêm ảnh mẫu, hoặc hạ nhẹ `CONFIDENCE_THRESHOLD` xuống 0.80. |
| Thống kê không tăng | Cần giữ vật yên đủ lâu, độ tin cậy ≥ ngưỡng; và bỏ vật ra trước khi đếm lần tiếp. |
| Điện thoại hiện camera trước | Bấm **Đổi camera**. |

---

## Phần 8. Lưu ý khi dùng sản phẩm này trong cuộc thi

Theo Kế hoạch 5171/KH-SGDĐT (Phụ lục IV), khi thi Nội dung 4 học sinh phải **tự thực hiện tại chỗ** trong 90 phút và nộp sản phẩm lên cổng của BTC, đồng thời nhóm phải khai báo công cụ AI và prompt. Vì vậy:

- Bộ mã này dùng để **luyện tập và thuyết trình ý tưởng**, không nên mang sản phẩm dựng sẵn vào phòng thi.
- Trong buổi luyện, cho các em **tự dựng lại** quy trình: thu ảnh tại chỗ → huấn luyện → ghi độ chính xác trước và sau khi bổ sung dữ liệu → xuất bản link.
- Hãy chờ **thể lệ chính thức (tuần 4 tháng 2/2027)** để biết chính xác công cụ nào được phép và cách nộp bài.

**Tính ứng dụng và an toàn dữ liệu:** ảnh từ camera chỉ được xử lý ngay trong trình duyệt, không gửi lên máy chủ; số liệu thống kê chỉ lưu trên thiết bị đang dùng.
