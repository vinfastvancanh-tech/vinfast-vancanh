# Push và pull mã VinFast Vân Canh

Repo công khai dùng cho cả hai chiều là [vinfastvancanh-tech/vinfast-vancanh](https://github.com/vinfastvancanh-tech/vinfast-vancanh). Nhánh mặc định là `main`.

Mặc định làm việc trong bản Git mới trên VM. Đọc `docs/vm-access.local.md` trên máy đang dùng để tìm đường dẫn. Bản tải ZIP trên Windows có thể cũ hơn production. Không tự đưa bản này lên thay thế mã trên GitHub.

## Kiểm tra trước khi đồng bộ

```sh
git status -sb
git remote get-url origin
git remote get-url --push origin
git fetch origin
git log --oneline --left-right HEAD...origin/main
```

Cả hai URL phải là `https://github.com/vinfastvancanh-tech/vinfast-vancanh.git`. Nếu khác, kiểm tra lại thư mục và lịch sử trước khi đổi remote.

- **Pull** trên nhánh `main` với thư mục làm việc sạch bằng `git pull --ff-only origin main`. Nếu lịch sử phân kỳ, kiểm tra các commit riêng của mỗi bên trước khi hợp nhất.
- **Push** sau khi kiểm tra thay đổi, chọn từng file, xem `git diff --cached` và commit. Dùng `git push -u origin main` khi có quyền ghi. Nếu VM thiếu quyền, dùng kết nối GitHub có quyền ghi và đối chiếu lại với `origin/main`.
- **Bảo mật** Giữ file môi trường chứa bí mật, khóa SSH, bản sao lưu và tài liệu truy cập nội bộ ngoài Git.

Đồng bộ Git không tự cập nhật container production. Chỉ triển khai khi có yêu cầu.
