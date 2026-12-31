"use client";

import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type Props = {
  isDirty: boolean;
  /** Sau khi bấm Đồng ý (bỏ sửa) luôn về đây — vd. danh sách blog */
  exitHref: string;
  /** Điều hướng trong prefix này không hỏi xác nhận (vd. đổi tab PDP cùng xe). */
  allowedPathPrefix?: string;
  children: (requestLeave: (action?: () => void) => void) => ReactNode;
};

function isPathUnderPrefix(pathname: string, prefix: string): boolean {
  const normalized = prefix.endsWith("/") ? prefix.slice(0, -1) : prefix;
  return pathname === normalized || pathname.startsWith(`${normalized}/`);
}

export function UnsavedChangesGuard({
  isDirty,
  exitHref,
  allowedPathPrefix,
  children,
}: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const allowLeaveRef = useRef(false);
  const confirmingRef = useRef(false);

  const navigateAway = useCallback(() => {
    allowLeaveRef.current = true;
    router.push(exitHref);
  }, [router, exitHref]);

  const requestLeave = useCallback(
    (action?: () => void) => {
      if (!isDirty || allowLeaveRef.current) {
        if (action) action();
        else navigateAway();
        return;
      }
      setOpen(true);
    },
    [isDirty, navigateAway],
  );

  function confirmLeave() {
    confirmingRef.current = true;
    allowLeaveRef.current = true;
    setOpen(false);
    queueMicrotask(() => {
      navigateAway();
      confirmingRef.current = false;
    });
  }

  function cancelLeave() {
    setOpen(false);
  }

  useEffect(() => {
    if (!isDirty) {
      allowLeaveRef.current = false;
      return;
    }

    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);

    const onPopState = () => {
      if (allowLeaveRef.current) return;
      window.history.pushState(null, "", window.location.href);
      setOpen(true);
    };

    window.history.pushState(null, "", window.location.href);
    window.addEventListener("popstate", onPopState);

    const onDocumentClick = (event: MouseEvent) => {
      if (allowLeaveRef.current || !isDirty) return;
      if (event.defaultPrevented) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const el = (event.target as Element).closest("a");
      if (!el) return;
      const href = el.getAttribute("href");
      if (!href || href.startsWith("#")) return;
      if (el.getAttribute("target") === "_blank") return;
      let url: URL;
      try {
        url = new URL(href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      const path = url.pathname + url.search + url.hash;
      const here =
        window.location.pathname +
        window.location.search +
        window.location.hash;
      if (path === here) return;
      if (
        allowedPathPrefix &&
        isPathUnderPrefix(url.pathname, allowedPathPrefix)
      ) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      setOpen(true);
    };

    document.addEventListener("click", onDocumentClick, true);

    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      window.removeEventListener("popstate", onPopState);
      document.removeEventListener("click", onDocumentClick, true);
    };
  }, [isDirty, allowedPathPrefix]);

  return (
    <>
      {children(requestLeave)}
      <AlertDialog
        open={open}
        onOpenChange={(v) => {
          if (v) setOpen(true);
          else if (!confirmingRef.current) cancelLeave();
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Huỷ thay đổi?</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn đã chỉnh sửa nhưng chưa lưu. Thoát sẽ bỏ hết nội dung vừa sửa và
              quay về danh sách.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel type="button" onClick={cancelLeave}>
              Huỷ
            </AlertDialogCancel>
            <AlertDialogAction
              type="button"
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={(e) => {
                e.preventDefault();
                confirmLeave();
              }}
            >
              Đồng ý
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}