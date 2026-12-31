-- Bảng màu mặc định (idempotent — an toàn nếu 0012 đã INSERT hoặc bảng trống).
INSERT INTO "vehicle_color_palette" ("color_key", "name", "color_code", "sort_order", "is_active")
VALUES
	('do-tuoi', 'Đỏ Tươi', '#E4002B', 1, true),
	('trang-ngoc-trai', 'Trắng Ngọc Trai', '#E8E8E8', 2, true),
	('xanh-ngoc', 'Xanh Ngọc', '#8FBCBB', 3, true),
	('den-bong', 'Đen Bóng', '#1A1A1A', 4, true),
	('xam-xi-mang', 'Xám Xi Măng', '#9AA0A6', 5, true),
	('xanh-duong', 'Xanh Dương', '#1E88E5', 6, true),
	('vang', 'Vàng', '#F5C400', 7, true),
	('nau', 'Nâu', '#6D4C41', 8, true),
	('tim', 'Tím', '#7B1FA2', 9, true)
ON CONFLICT ("color_key") DO NOTHING;