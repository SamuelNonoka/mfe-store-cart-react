import { useSyncExternalStore } from "react";
import type { ICartStore } from "@mfe-store/contracts";

export const useCart = (store: ICartStore) =>
  useSyncExternalStore(store.subscribe, store.get);
