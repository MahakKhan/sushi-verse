import { DishProvider } from "@/lib/store";
import SmoothScroll from "@/components/SmoothScroll";
import Loader from "@/components/Loader";
import Hero from "@/components/Hero";
import Lift from "@/components/Lift";
import Assembly from "@/components/Assembly";
import Craft from "@/components/Craft";
import Menu from "@/components/Menu";
import Builder from "@/components/Builder";
import Waterfall from "@/components/Waterfall";
import Collection from "@/components/Collection";
import Restaurant from "@/components/Restaurant";
import Finale from "@/components/Finale";
import Footer from "@/components/Footer";

export default function Page() {
  return (
    <DishProvider>
      <SmoothScroll />
      <Loader />
      <main>
        <Hero />
        <Lift />
        <Assembly />
        <Craft />
        <Menu />
        <Builder />
        <Waterfall />
        <Collection />
        <Restaurant />
        <Finale />
      </main>
      <Footer />
    </DishProvider>
  );
}
