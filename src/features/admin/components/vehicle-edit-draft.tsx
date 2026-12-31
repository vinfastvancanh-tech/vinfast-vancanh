"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

export type VehicleEditTab =
  | "catalog"
  | "pdp-summary"
  | "pdp-features"
  | "pdp-highlights"
  | "pdp-specs";

type DraftStore = Map<string, unknown>;

type VehicleEditDraftContextValue = {
  get: <T>(tab: VehicleEditTab) => T | undefined;
  set: (tab: VehicleEditTab, value: unknown) => void;
};

const VehicleEditDraftContext =
  createContext<VehicleEditDraftContextValue | null>(null);

function draftKey(vehicleId: string, tab: VehicleEditTab) {
  return `${vehicleId}:${tab}`;
}

export function VehicleEditDraftProvider({
  vehicleId,
  children,
}: {
  vehicleId: string;
  children: ReactNode;
}) {
  const storeRef = useRef<DraftStore>(new Map());
  const vehicleIdRef = useRef(vehicleId);

  useEffect(() => {
    if (vehicleIdRef.current === vehicleId) return;
    storeRef.current.clear();
    vehicleIdRef.current = vehicleId;
  }, [vehicleId]);

  const api = useMemo<VehicleEditDraftContextValue>(
    () => ({
      get<T>(tab: VehicleEditTab) {
        return storeRef.current.get(draftKey(vehicleId, tab)) as T | undefined;
      },
      set(tab: VehicleEditTab, value: unknown) {
        storeRef.current.set(draftKey(vehicleId, tab), value);
      },
    }),
    [vehicleId],
  );

  return (
    <VehicleEditDraftContext.Provider value={api}>
      {children}
    </VehicleEditDraftContext.Provider>
  );
}

/**
 * Giữ draft tab khi có `VehicleEditDraftProvider` (sửa xe + PDP).
 * Không có provider (vd. Thêm xe) → chỉ `useState` local như form thường.
 */
export function useHydratedTabDraft<T>(
  tab: VehicleEditTab,
  buildInitial: () => T,
): [T, Dispatch<SetStateAction<T>>] {
  const store = useContext(VehicleEditDraftContext);
  const [state, setState] = useState<T>(() => {
    const stored = store?.get<T>(tab);
    return stored ?? buildInitial();
  });

  useEffect(() => {
    if (!store) return;
    store.set(tab, state);
  }, [store, tab, state]);

  return [state, setState];
}