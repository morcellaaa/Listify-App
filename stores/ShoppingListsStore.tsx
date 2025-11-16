// stores/ShoppingListsStore.tsx
import React, { useCallback, useMemo } from "react";
import { randomUUID } from "expo-crypto";
import * as UiReact from "tinybase/ui-react/with-schemas";
import { createMergeableStore, NoValuesSchema } from "tinybase/with-schemas";
import { useCreateClientPersisterAndStart } from "@/stores/persistence/useCreateClientPersisterAndStart";
import { useUser } from "@clerk/clerk-expo";
import ShoppingListStore from "./ShoppingListStore";
import { useCreateServerSynchronizerAndStart } from "./synchronization/useCreateServerSynchronizerAndStart";

// ---------- SCHEMA ----------
const STORE_ID_PREFIX = "shoppingListsStore-";

const TABLES_SCHEMA = {
  lists: {
    id: { type: "string" },
    valuesCopy: { type: "string" },
  },
} as const;

// Extract TinyBase hooks
const {
  useCell,
  useDelRowCallback,
  useProvideStore,
  useRowIds,
  useSetCellCallback,
  useStore,
  useTable,
} = UiReact as UiReact.WithSchemas<[typeof TABLES_SCHEMA, NoValuesSchema]>;

// ---------- STORE ID (stable) ----------
const useStoreId = () => {
  const { user } = useUser();
  return STORE_ID_PREFIX + (user?.id ?? "guest");
};

// ---------- MAIN HOOKS ----------
export const useAddShoppingListCallback = () => {
  const storeId = useStoreId();
  const store = useStore(storeId);

  return useCallback(
    (name: string, description: string, emoji: string, color: string) => {
      const id = randomUUID();

      store.setRow("lists", id, {
        id,
        valuesCopy: JSON.stringify({
          id,
          name,
          description,
          emoji,
          color,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }),
      });

      return id;
    },
    [store]
  );
};

export const useJoinShoppingListCallback = () => {
  const storeId = useStoreId();
  const store = useStore(storeId);

  return useCallback(
    (listId: string) => {
      store.setRow("lists", listId, {
        id: listId,
        valuesCopy: "{}",
      });
    },
    [store]
  );
};

// ---------- VALUES COPY ----------
export const useValuesCopy = (id: string) => {
  const storeId = useStoreId();

  return [
    useCell("lists", id, "valuesCopy", storeId),
    useSetCellCallback(
      "lists",
      id,
      "valuesCopy",
      (valuesCopy: string) => valuesCopy,
      [],
      storeId
    ),
  ];
};

export const useDelShoppingListCallback = (id: string) =>
  useDelRowCallback("lists", id, useStoreId());

export const useShoppingListIds = () => useRowIds("lists", useStoreId());

export const useShoppingListsValues = () => {
  const storeId = useStoreId();
  return Object.values(useTable("lists", storeId)).map(({ valuesCopy }) => {
    try {
      return JSON.parse(valuesCopy);
    } catch {
      return {};
    }
  });
};

// ---------- MAIN PROVIDER ----------
export default function ShoppingListsStore() {
  const storeId = useStoreId();

  // Store must be stable per user
  const store = useMemo(() => {
    const s = createMergeableStore();
    s.setTablesSchema(TABLES_SCHEMA);
    return s;
  }, [storeId]);

  // Start persistence + sync
  useCreateClientPersisterAndStart(storeId, store);
  useCreateServerSynchronizerAndStart(storeId, store);

  // Provide the store
  useProvideStore(storeId, store);

  const lists = useTable("lists", storeId);

  return (
    <>
      {Object.entries(lists).map(([listId]) => (
        <ShoppingListStore
          key={listId}
          listId={listId}
          useValuesCopy={useValuesCopy}
        />
      ))}
    </>
  );
}
