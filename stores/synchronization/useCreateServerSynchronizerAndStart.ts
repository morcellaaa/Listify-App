import ReconnectingWebSocket from "reconnecting-websocket";
import { createWsSynchronizer } from "tinybase/synchronizers/synchronizer-ws-client/with-schemas";
import * as UiReact from "tinybase/ui-react/with-schemas";
import { MergeableStore, OptionalSchemas } from "tinybase/with-schemas";

const SYNC_SERVER_URL = "wss://server.fatiknurimamah17.workers.dev/main";

export const useCreateServerSynchronizerAndStart = <
  Schemas extends OptionalSchemas
>(
  storeId: string,
  store: MergeableStore<Schemas>
) => {
  const uiReact = UiReact as UiReact.WithSchemas<Schemas>;

  return uiReact.useCreateSynchronizer(
    store,
    async (store: MergeableStore<Schemas>) => {
      const url = `${SYNC_SERVER_URL}/${storeId}`;

      console.log("🔗 Connecting to TinyBase WS:", url);

      const ws = new ReconnectingWebSocket(url, [], {
        maxReconnectionDelay: 1000,
        connectionTimeout: 1000,
      });

      const synchronizer = await createWsSynchronizer(store, ws);

      await synchronizer.startSync();

      ws.addEventListener("open", () => {
        console.log("✅ WS connected, syncing...");
        synchronizer.load().then(() => synchronizer.save());
      });

      return synchronizer;
    },
    [storeId]
  );
};