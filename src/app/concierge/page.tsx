import ConciergeChat from "@/components/concierge-chat";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Delray Beach & Boca Raton concierge",
  "Ask Madison, your free pocket concierge, for dinner spots, happy hours, beaches, live music and things to do tonight in Delray Beach and Boca Raton.",
  "/concierge",
);

export default function ConciergePage() {
  return <ConciergeChat />;
}
