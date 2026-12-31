"use client";

import { useCallback, useState } from "react";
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

type AskOptions = {
  title: string;
  description: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
};

export function useAdminConfirm() {
  const [pending, setPending] = useState<AskOptions | null>(null);

  const ask = useCallback((options: AskOptions) => {
    setPending(options);
  }, []);

  const confirmDialog = (
    <AlertDialog
      open={pending !== null}
      onOpenChange={(open) => {
        if (!open) setPending(null);
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{pending?.title}</AlertDialogTitle>
          <AlertDialogDescription>
            {pending?.description}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel type="button">Không</AlertDialogCancel>
          <AlertDialogAction
            type="button"
            className={
              pending?.destructive !== false
                ? "bg-destructive text-white hover:bg-destructive/90"
                : undefined
            }
            onClick={(e) => {
              e.preventDefault();
              pending?.onConfirm();
              setPending(null);
            }}
          >
            {pending?.confirmLabel ?? "Xóa"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  return { ask, confirmDialog };
}