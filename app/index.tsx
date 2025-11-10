import { useRouter } from "expo-router";
import { useEffect } from "react";

export default function Index() {
  const router = useRouter();

  useEffect(() => {
    // Arahkan langsung ke halaman login
    router.replace("/(auth)");
  }, [router]);

  return null; // Tidak tampilkan apa pun di layar sementara redirect
}
