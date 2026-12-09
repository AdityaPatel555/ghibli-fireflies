import { Fireflies } from "ghibli-fireflies";

export function App() {
  return (
    <main className="stage">
      <Fireflies count={55} color="#c8ff70" />
      <section className="hero">
        <span className="eyebrow">MIDNIGHT EDITION</span>
        <h1 className="headline">Quiet corners of the web.</h1>
        <p className="subtitle">
          Drifting nocturnal light crafted for calm digital spaces.
        </p>
      </section>
    </main>
  );
}

export default App;
