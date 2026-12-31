"use client";

import { useEffect, useState } from "react";
import {
  CONSENT_KEY, consentExpiresAt, currentConsent, gaMeasurementId, saveConsent,
  gaNoticeHref, verifyAnalyticsNotice, startAnalytics, stopAnalytics, type AnalyticsConsent,
} from "@/features/marketing/lib/marketing-analytics";

export function AnalyticsConsentControl() {
  const [verified, setVerified] = useState<boolean | null>(null);
  const [ready, setReady] = useState(false);
  const [consent, setConsent] = useState<AnalyticsConsent | null>(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(false);
  const [selectionVersion, setSelectionVersion] = useState(0);

  useEffect(() => {
    if (!gaMeasurementId) return;
    let active = true;
    void verifyAnalyticsNotice().then(ok => {
      if (active) setVerified(ok);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!gaMeasurementId || verified === null) return;
    let expiryTimer: number | undefined;
    function sync() {
      window.clearTimeout(expiryTimer);
      const value = currentConsent();
      setConsent(value);
      if (verified && value === "granted") startAnalytics();
      else stopAnalytics();
      const expiresAt = consentExpiresAt();
      // setTimeout is limited to a signed 32-bit delay. Re-arm if the
      // deadline is further away, and recheck when the page becomes active.
      if (expiresAt) expiryTimer = window.setTimeout(sync, Math.min(2_147_000_000, Math.max(1, expiresAt - Date.now())));
    }
    const timer = window.setTimeout(() => { sync(); setReady(true); }, 0);
    function onStorage(event: StorageEvent) {
      if (event.key === CONSENT_KEY || event.key === null) sync();
    }
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", sync);
    window.addEventListener("pageshow", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(expiryTimer);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", sync);
      window.removeEventListener("pageshow", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [selectionVersion, verified]);

  if (!gaMeasurementId || !gaNoticeHref || !ready) return null;

  function choose(choice: AnalyticsConsent) {
    if (!saveConsent(choice)) {
      setError(true);
      stopAnalytics(false);
      setConsent("denied");
      setOpen(true);
      return;
    }
    setSelectionVersion(v => v + 1);
    setConsent(choice);
    setOpen(false);
    setError(false);
    if (choice === "granted") startAnalytics();
    else stopAnalytics();
  }

  return (
    <div className="bg-[#eceff3] px-4 pb-5 text-center">
      <button type="button" className="text-sm text-muted-foreground underline underline-offset-2 hover:text-foreground focus-visible:ring-2"
        onClick={() => setOpen(true)}>
        Tùy chọn đo lường website
      </button>
      {((verified && consent === null) || open) && (
        <section role="region" aria-label="Tùy chọn đo lường website"
          className="fixed bottom-24 left-4 right-4 z-[60] max-w-md rounded-xl border border-slate-300 bg-white p-4 text-left shadow-xl sm:bottom-6">
          <h2 className="text-base font-semibold text-slate-900">Bạn có đồng ý đo lường website?</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            Nếu bạn đồng ý, chúng tôi dùng Google Analytics để thống kê lượt tương tác với website.
            Không gửi thông tin bạn điền vào biểu mẫu tư vấn, không dùng cho quảng cáo. Bạn có thể đổi lựa chọn bất cứ lúc nào. Lựa chọn mới có hiệu lực tối đa 90 ngày.
          </p>
          <a className="text-sm underline" href={gaNoticeHref} target="_blank" rel="noopener noreferrer">
            Thông báo quyền riêng tư về đo lường
          </a>
          {!verified && <p role="alert">Không xác minh được thông báo. Đo lường đang tắt.</p>}
          <p className="mt-1 text-xs text-slate-600">Tắt đo lường có thể tải lại trang.</p>
          {error && <p role="alert" className="mt-2 text-sm text-red-700">Không lưu được lựa chọn này. Đo lường đã dừng trên trang hiện tại. Chưa thể bảo đảm lựa chọn được lưu cho các lần truy cập hoặc tab khác.</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="rounded-md border border-slate-400 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 focus-visible:ring-2"
              onClick={() => choose("denied")}>Không đồng ý</button>
            <button type="button" disabled={!verified} className="rounded-md bg-slate-900 disabled:opacity-50 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-700 focus-visible:ring-2"
              onClick={() => choose("granted")}>Đồng ý đo lường</button>
            {(consent !== null || !verified) && <button type="button" className="px-2 py-2 text-sm underline"
              onClick={() => setOpen(false)}>Đóng</button>}
          </div>
        </section>
      )}
    </div>
  );
}
