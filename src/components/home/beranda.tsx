import type { ReactNode } from "react";
import { BottomBar } from "@/components/shell/bottom-bar";
import { Navbar } from "@/components/shell/navbar";
import { buildBerandaSlides, findInitialSlideIndex } from "@/domain/learning/beranda-carousel";
import type { CourseOverview } from "@/domain/learning/learner-path";
import { BerandaCarousel } from "./beranda-carousel";
import { Belajar } from "./kelas-views";
import { NewGelar } from "./new-gelar";
import "./beranda.css";

export { Belajar };

export function AppScreen({ isAdmin, children }: { isAdmin: boolean; children: ReactNode }) {
  return (
    <div className="screen">
      <NewGelar />
      <div className="app-frame">
        <Navbar isAdmin={isAdmin} />
        <main className="board-panel">
          <div className="bd-page">{children}</div>
        </main>
      </div>
      <BottomBar />
    </div>
  );
}

export function Beranda({ overview }: { readonly overview: CourseOverview }) {
  const slides = buildBerandaSlides(overview);
  const initialIndex = findInitialSlideIndex(slides);

  return <BerandaCarousel slides={slides} initialIndex={initialIndex} />;
}
