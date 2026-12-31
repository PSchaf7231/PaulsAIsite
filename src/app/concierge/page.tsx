import type { Metadata, Viewport } from "next";
import ConciergeChat from "@/components/concierge-chat";

const description = "Ask Madison, your free local concierge, for dinner spots, happy hours, beaches, live music and things to do tonight in Delray Beach and Boca Raton.";
const home = "https://justaskmadison.com/";

export const metadata: Metadata = {
  title: { absolute: "Just Ask Madison · Delray & Boca concierge" },
  description,
  alternates: { canonical: home },
  manifest: "/concierge.webmanifest",
  icons: { apple: "/images/madison-app-180.png" },
  appleWebApp: { capable: true, title: "Madison", statusBarStyle: "black-translucent" },
  openGraph: { title: "Just Ask Madison", description, url: home, siteName: "Just Ask Madison", images: [{ url: "/images/madison-app-512.png", width: 512, height: 512 }], type: "website" },
  twitter: { card: "summary", title: "Just Ask Madison", description, images: ["/images/madison-app-512.png"] },
};

export const viewport: Viewport = { themeColor: "#0b1f44" };

export default function ConciergePage() {
  return <ConciergeChat />;
}
