import Header from "./components/Header";
import Hero from "./components/Hero";
import About from "./components/About";
import Skills from "./components/Skills";
import Projects from "./components/Projects";
import Experience from "./components/Experience";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import Cursor from "./components/Cursor";
import { useReveal } from "./hooks/useReveal";
import { useSmoothAnchors } from "./hooks/useSmoothAnchors";

function App() {
  useReveal();
  useSmoothAnchors();

  return (
    <>
      <Header />
      <main>
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Experience />
        <Contact />
      </main>
      <Footer />
      <Cursor />
    </>
  );
}

export default App;
