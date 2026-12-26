"use client";

import { useEffect, useRef } from "react";
import { Provider } from "react-redux";
import { makeStore } from "@/lib/store";
import { hydrate, loadPersisted, savePersisted } from "@/lib/researchSlice";

export default function Providers({ children }) {
  const storeRef = useRef(null);
  if (!storeRef.current) storeRef.current = makeStore();

  useEffect(() => {
    const store = storeRef.current;
    store.dispatch(hydrate(loadPersisted()));
    const unsubscribe = store.subscribe(() => {
      savePersisted(store.getState().research);
    });
    return unsubscribe;
  }, []);

  return <Provider store={storeRef.current}>{children}</Provider>;
}
