import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { Backdrop } from "@/components/bala/Backdrop";
import { BagDrawer } from "@/components/bala/BagDrawer";
import { DropBar } from "@/components/bala/DropBar";
import { Footer } from "@/components/bala/Footer";
import { Header } from "@/components/bala/Header";
import { Hero } from "@/components/bala/Hero";
import { HowItWorks } from "@/components/bala/HowItWorks";
import { PieceSheet } from "@/components/bala/PieceSheet";
import { Racks } from "@/components/bala/Racks";
import { RailNav } from "@/components/bala/RailNav";
import { Toasts } from "@/components/bala/Toast";
import { useBala } from "@/lib/store";

const TITLE = "bala · la frippe en ligne, chaque pièce existe une seule fois";
const DESCRIPTION =
  "Coupe la ficelle et fouille la bala de la semaine : vestes, jeans, chemises et robes de seconde main, une seule pièce de chaque. Livraison partout en Tunisie, paiement cash.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const init = useBala((s) => s.init);
  useEffect(() => init(), [init]);

  return (
    <div className="relative isolate min-h-screen">
      <Backdrop />
      <DropBar />
      <Header />
      <main>
        <Hero />
        <RailNav />
        <Racks />
        <HowItWorks />
      </main>
      <Footer />
      <PieceSheet />
      <BagDrawer />
      <Toasts />
    </div>
  );
}
