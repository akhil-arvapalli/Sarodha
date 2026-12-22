import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { SmoothScroll } from "@/components/smooth-scroll";
import { ScrollProgress } from "@/components/scroll-progress";
import { FlowerCursor } from "@/components/flower-cursor";
import { TapBloom } from "@/components/tap-bloom";

export default function StorefrontLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <SmoothScroll>
      <div className="flex min-h-screen flex-col">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <ScrollProgress />
        <FlowerCursor />
        <TapBloom />
        <Header />
        <main id="main" tabIndex={-1} className="flex-1 pt-[var(--header-h)]">
          {children}
        </main>
        <Footer />
      </div>
    </SmoothScroll>
  );
}
