import { Link } from "react-router-dom";

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <section className="text-center mb-10">
        <h1 className="text-4xl font-extrabold">Hi, I'm Justice 👋</h1>
        <p className="text-gray-600 mt-3">
          Software Engineering student. I build playful UI and logic-heavy games.
        </p>
        <div className="mt-6">
          <Link
            to="/game"
            className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-5 py-3 text-sm shadow"
          >
            ▶️ Play 729 (power-of-3)
          </Link>
        </div>
      </section>

      <section className="grid sm:grid-cols-2 gap-6">
        {/* Project card */}
        <div className="bg-white rounded-2xl p-5 shadow">
          <h3 className="text-lg font-bold">729 (React)</h3>
          <p className="text-sm text-gray-600 mt-1">
            A 2048-style game using powers of 3 (3/9/27 spawns, x3 merges, goal 729).
          </p>
          <div className="mt-4 flex gap-2">
            <Link
              to="/game"
              className="bg-gray-900 text-white rounded-lg px-3 py-1 text-sm"
            >
              Play
            </Link>
            {/* If you host on GitHub later, add: */}
            {/* <a href="https://github.com/you/your-repo" target="_blank" className="border rounded-lg px-3 py-1 text-sm">Code</a> */}
          </div>
        </div>

        {/* Add more cards later */}
        <div className="bg-white rounded-2xl p-5 shadow">
          <h3 className="text-lg font-bold">Portfolio Site</h3>
          <p className="text-sm text-gray-600 mt-1">
            Built with React + Tailwind. Simple, fast, and responsive.
          </p>
        </div>
      </section>
    </main>
  );
}
