# Cách soạn nội dung một chủ đề

Mỗi chủ đề là một file `content/chu-de/NN.txt`. Sửa xong chạy `npm run noi-dung`; script sẽ kiểm tra
và báo lỗi theo từng file. Dấu `|` ngăn các cột, dấu `/` ngăn các lựa chọn, dấu `;` ngăn các mục nhỏ.
Dòng bắt đầu bằng `#` là ghi chú.

    @muctieu        mỗi dòng một mục tiêu giao tiếp (>= 3)
    @tinhhuong      đoạn văn mô tả tình huống
    @ketqua         mỗi dòng một kết quả học tập (>= 3)
    @tuvung         từ | từ loại | nghĩa | cụm = nghĩa ; cụm = nghĩa | câu ví dụ | dịch | ghi chú | than/thuong/trong   (>= 15)
    @maucau         câu | nghĩa | hoàn cảnh dùng | phần thay được | ví dụ thay = nghĩa ; ... | phân biệt cách nói gần giống   (>= 10)
    @hoithoai       tên Trung | tên Việt | bối cảnh | nhân vật A | nhân vật B     (2 mục; lượt nói "A: Trung | Việt")
                    dòng "* câu | giải thích" là câu đáng chú ý
    @khaungu        "? ý muốn nói" rồi các dòng "- nhãn | câu | dịch | khi nào dùng"
                    nhãn: sach, thuong, khau, lichsu, thanmat, congso
    @nguphap        "= cấu trúc | ý nghĩa | cách dùng", "+ ví dụ | dịch" (>= 2), "x câu sai | câu đúng | vì sao"
    @baitap         loại | ...   (đủ 10 loại)
        chon   | câu có ___ | đúng / sai / sai / sai | giải thích
        dien   | câu có ___ | đáp án / đáp án khác | gợi ý tiếng Việt | giải thích
        xep    | cụm / cụm / cụm (theo thứ tự đúng) | dịch | giải thích     (thứ tự khác cũng đúng: thêm " // " rồi viết lại)
        sua    | câu sai | câu đúng / câu đúng khác | giải thích
        vt     | câu Việt | bản dịch / bản dịch khác | giải thích
        tv     | câu Trung | bản dịch Việt | giải thích
        tunhien| hoàn cảnh | câu tự nhiên / kém tự nhiên / kém tự nhiên | giải thích
        ht     | A: ... ## B: ___ | câu đúng / câu sai / câu sai | giải thích
        tl     | câu hỏi tình huống | câu trả lời mẫu | tiêu chí ; tiêu chí
        viet   | đề bài | bài mẫu | tiêu chí ; tiêu chí
    @thucchien      tên | bối cảnh | vai của bạn | vai của app | mục tiêu
        "= n1 | lời app | dịch" rồi các lựa chọn "> + | câu | dịch | nhận xét | n2"
        dấu đầu lựa chọn: + hay, = tạm được, - dễ hỏng việc. Kết thúc: "! k1 | tot/vua/xau | tiêu đề | nhận xét"
