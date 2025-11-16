import * as UiReact from "tinybase/ui-react/with-schemas";
import {
  Content,
  MergeableStore,
  OptionalSchemas,
} from "tinybase/with-schemas";
import { createClientPersister } from "./createClientPersister";

export const useCreateClientPersisterAndStart = <
  Schemas extends OptionalSchemas
>(
  storeId: string,
  store: MergeableStore<Schemas>,
  initialValues?: string,
  then?: () => void
) => {
  return (UiReact as UiReact.WithSchemas<Schemas>).useCreatePersister(
    store,
    (store: MergeableStore<Schemas>) => createClientPersister(storeId, store),
    [storeId],
    async (persister) => {
      let initialContent: Content<Schemas> | undefined = undefined;

      if (initialValues) {
        try {
          initialContent = [{}, JSON.parse(initialValues)];
        } catch (e) {
          console.warn("Failed to parse initialValues:", e);
        }
      }

      // Start persister
      await persister.load(initialContent);
      await persister.startAutoSave();

      then?.(); // callback setelah persister siap
    },
    [initialValues]
  );
};