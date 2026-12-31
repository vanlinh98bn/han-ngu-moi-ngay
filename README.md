# Hán Ngữ Mỗi Ngày – 每日汉语

Web app học tiếng Trung giao tiếp cho người Việt: 80 chủ đề, 8 cấp độ, 1200 từ vựng.
Giao diện tiếng Việt, nội dung chữ Hán giản thể kèm pinyin. Mọi câu có giọng đọc lấy từ file có sẵn trong app, nên máy tính và điện thoại nghe giống nhau. App không dùng micro.

## Chạy trên máy

Cần Node.js 20 trở lên.

```
npm install
npm run build
npm run start
```

Mở http://localhost:3080. Khi sửa mã nguồn, dùng `npm run dev` (dừng `start` trước vì chung cổng).

Không cần cấu hình gì thêm. Tiến độ học lưu trong trình duyệt đang dùng; đổi máy hoặc xóa dữ liệu trình duyệt thì mất.
Trang Hồ sơ có nút xuất và nhập bản sao lưu.

## Sửa nội dung bài học

- `content/danh-muc.txt`: tên 8 cấp và 80 chủ đề.
- `content/chu-de/01.txt` đến `80.txt`: mỗi chủ đề một tệp chữ thường, các cột cách nhau bằng dấu `|`.
- `content/HUONG-DAN-SOAN.md`: cách viết từng phần của một chủ đề.
- `content/pinyin-sua.json` và `scripts/phien-am.mjs`: sửa cách đọc chữ đa âm.

Sửa xong chạy:

```
npm run noi-dung          # kiểm tra và ghi vào src/data
npm run noi-dung -- 12    # chỉ xem lỗi của bài 12
npm run pinyin -- 得 还    # xem app đang đọc các chữ này thế nào
```

`LỖI` là chưa ghi gì, phải sửa. `TRÙNG` là bị lặp với bài khác. `nhắc` chỉ để tham khảo.
Không sửa tay trong `src/data`, vì lần đóng gói sau sẽ ghi đè. Sau đó build lại.

## Giao tiếp hằng ngày (40 tình huống)

Học trước 80 chủ đề. Nội dung ở `content/co-ban.txt`, cách ghi nằm ngay đầu tệp. `npm run noi-dung` báo lỗi nếu câu dài quá mức của chặng.
Cách soạn câu hỏi: `src/lib/co-ban.ts`. Trang: `src/components/trang/CoBan.tsx`. B luôn là người học (giọng nữ), A là người kia (giọng nam). Tiến độ lưu với mã `c01`–`c40`, bài ôn `o1`–`o5`.

## Chạm để tra từ

Chạm vào bất kỳ chữ Hán nào (giữ lâu nếu chữ nằm trên nút đáp án) để xem pinyin và nghĩa. Khung hiện ở `src/components/TraTu.tsx`, cách tách từ ở `src/lib/tach-tu.ts`.

Từ và cụm của bài lấy thẳng từ `content/chu-de`. Các từ còn lại nằm trong `content/tu-dien.txt` (chữ|pinyin|nghĩa). Thêm câu mới có từ lạ thì `npm run noi-dung` báo `CHƯA CÓ NGHĨA`; thêm dòng vào tệp đó rồi chạy lại.

## Giọng đọc

File tiếng được đọc sẵn đúng nhịp nói chuyện (khoảng 4,2 âm mỗi giây, hằng số `NHIP` trong `tao2.mjs` của kho tao-tieng), app phát nguyên bản. Mức "Đọc chậm" chỉnh ở hàm `tocDoc` trong `src/lib/ma-am.ts`. Muốn đổi nhịp hay đổi giọng thì chạy `npm run tieng -- het` để xuất mọi câu rồi đọc lại.

File tiếng nằm trong `public/am`, tên suy ra từ chính câu chữ. `scripts/giong/doc-theo.json` ghi mỗi file được đọc theo pinyin nào, và `npm test` báo lỗi nếu có câu thiếu tiếng hoặc tiếng đọc theo pinyin cũ.

Sửa câu chữ hoặc pinyin xong thì tạo tiếng lại:

```
npm run noi-dung
npm run tieng                          # xuất câu cần tạo ra .giong/kho/cau.json
# đẩy .giong/kho lên kho tao-tieng, chạy "tao-tieng-2", tải kết quả về
npm run tieng -- nhap <thư mục tải về>
```

Câu được đọc theo pinyin, ngắt theo từ và cuốn lưỡi chữ 儿 (trường `noi` trong `can-tieng.mjs`). Mỗi câu được đọc thử nhiều lần, hai máy nghe (SenseVoice, Paraformer) chấm, giữ bản khớp pinyin nhất.

- Khoảng 500 từ đơn do người Trung Quốc đọc: [Audio-CMN](https://github.com/hugolpz/audio-cmn), Chen Wang, Yue Tan, Nicolas Vion, Hugo Pierre Lopez, CC BY-SA 4.0. Bản trong app đã cắt lặng và chỉnh độ to, giữ cùng giấy phép.
- Còn lại: [Kokoro v1.1-zh](https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh), Apache 2.0.

Cả hai đều cho dùng thương mại, miễn là giữ phần ghi tên ở trang Hồ sơ.

## Kiểm tra

```
npm run typecheck
npm run lint
npm test
```

## Đồng bộ điện thoại và máy tính bằng mã

Trang Hồ sơ, mục "Đồng bộ điện thoại và máy tính". Bật trên máy đang có tiến độ, rồi mở link (hoặc nhập mã 16 ký tự) trên máy kia một lần. Không cần tài khoản.

- Phần chạy trên máy: `src/lib/dong-bo/ma.ts`. Hai máy cùng học lúc mất mạng thì tiến độ được gộp (`tronTienDo`).
- Máy chủ: hàm `/api/dong-bo-han-ngu` của app HSK 4 trên Netlify, kho lưu riêng, chỉ nhận trang GitHub Pages này và `localhost:3080`. Đổi địa chỉ web thì phải thêm địa chỉ mới ở hàm đó.
- Ai có mã hoặc link đều đọc và sửa được tiến độ, nên phải giữ kín.

## Màu giao diện

Bảng 8 màu nằm trong `src/app/globals.css` (lớp `mau-…`: `--m` chính, `--d` đậm, `--n` nhạt) và `src/lib/mau.ts`. Mỗi cấp và mỗi phần của chủ đề có một màu cố định; xanh dương là màu chủ đạo.

## Đăng nhập bằng email (không bắt buộc)

1. Tạo một dự án Supabase (có gói miễn phí).
2. Mở SQL Editor, chạy toàn bộ `supabase/thiet-lap.sql`.
3. Chép `.env.example` thành `.env.local`, điền `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Trong Supabase, phần Authentication, thêm địa chỉ web vào danh sách được phép.
5. Build lại.

## AI (không bắt buộc, TỐN TIỀN)

Mặc định tắt. Tắt AI thì cả 80 chủ đề, bài tập, hội thoại phân nhánh và ôn tập vẫn dùng được.

Muốn bật, điền trong `.env.local`: `AI_ENABLED=true`, `ANTHROPIC_API_KEY`, và khi chạy bản build thì cần cả `AI_ACCESS_CODE`.

- Tiền tính theo lượng chữ gửi và nhận, trả thẳng cho Anthropic theo khóa API của bạn. Xem giá hiện hành trên trang của Anthropic trước khi bật.
- `AI_DAILY_LIMIT` là số lượt tối đa mỗi ngày (mặc định 40), `AI_MONTHLY_BUDGET_USD` là trần chi mỗi tháng (mặc định 2 USD).
- Sổ chi tiêu cần `SUPABASE_SERVICE_ROLE_KEY` để không mất khi máy chủ khởi động lại. Nên đặt thêm hạn mức chi ngay trong tài khoản Anthropic.
- Khóa chỉ nằm ở máy chủ. Không thêm `NEXT_PUBLIC_` vào các biến AI và không đưa `.env.local` lên mạng.

## Bản trên GitHub Pages

Mỗi lần đẩy lên nhánh `main`, GitHub tự kiểm tra, build và đăng web (`.github/workflows/dang-web.yml`). Bản này không có AI và đăng nhập.
Tiến độ lưu trong trình duyệt của từng máy, giống bản chạy trên máy.

## Đưa lên mạng (Vercel, khi cần AI hoặc đăng nhập)

1. Đưa thư mục này lên một kho GitHub (nên để riêng tư).
2. Trong Vercel chọn Import, giữ nguyên thiết lập Next.js.
3. Nếu dùng Supabase hoặc AI, nhập các biến trong `.env.example` ở mục Environment Variables.
