import ReconnectingWebSocket from "reconnecting-websocket";
import { createWsSynchronizer } from "tinybase/synchronizers/synchronizer-ws-client/with-schemas";
import * as UiReact from "tinybase/ui-react/with-schemas";
import { MergeableStore, OptionalSchemas } from "tinybase/with-schemas";

// 🔹 Ambil URL sinkronisasi dari .env
const SYNC_SERVER_URL = process.env.EXPO_PUBLIC_SYNC_SERVER_URL;

if (!SYNC_SERVER_URL) {
  throw new Error(
    "Please set EXPO_PUBLIC_SYNC_SERVER_URL in .env to the URL of the sync server"
  );
}

export const useCreateServerSynchronizerAndStart = <
  Schemas extends OptionalSchemas
>(
  storeId: string,
  store: MergeableStore<Schemas>
) =>
  (UiReact as UiReact.WithSchemas<Schemas>).useCreateSynchronizer(
    store,
    async (store: MergeableStore<Schemas>) => {
      // ✅ Pastikan URL punya slash di antara base dan storeId
      const url = `${SYNC_SERVER_URL.replace(/\/$/, "")}/${storeId}`;

      console.log("🔗 Connecting to:", url);

      // 🔹 Buat WebSocket dengan auto reconnect
      const synchronizer = await createWsSynchronizer(
        store,
        new ReconnectingWebSocket(url, [], {
          maxReconnectionDelay: 1000,
          connectionTimeout: 1000,
        })
      );

      // 🔹 Jalankan sinkronisasi pertama kali
      await synchronizer.startSync();
      console.log("✅ Synchronizer started");

      // 🔹 Kalau WS reconnect, sync ulang data
      synchronizer.getWebSocket().addEventListener("open", () => {
        console.log("🔁 WebSocket reconnected, syncing again...");
        synchronizer.load().then(() => synchronizer.save());
      });

      return synchronizer;
    },
    [storeId]
  );
