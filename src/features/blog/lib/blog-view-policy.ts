/** Ở lại bài ít nhất 5s (tab đang hiển thị) mới gửi đếm lượt xem. */
export const BLOG_VIEW_DWELL_MS = 5_000;

/**
 * Cùng trình duyệt + cùng bài: không đếm lại trong 30 phút (localStorage).
 * Server cũng chặn trùng theo viewerId + slug trong cửa sổ này.
 */
export const BLOG_VIEW_COOLDOWN_MS = 30 * 60 * 1000;

export const BLOG_VIEW_LS_PREFIX = "vf_blog_view:";