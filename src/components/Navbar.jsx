import { Link, NavLink } from "react-router-dom";

export default function Navbar() {
  return (
    <header className="bg-white border-b">
      <nav className="mx-auto max-w-5xl px-4 py-3 flex items-center justify-between">
        <Link to="/" className="font-extrabold text-xl">Justice.dev</Link>
        <div className="flex items-center gap-4 text-sm">
          <NavLink to="/" className={({isActive}) => isActive ? "font-semibold" : ""}>Home</NavLink>
          <NavLink to="/game" className={({isActive}) => isActive ? "font-semibold" : ""}>Play</NavLink>
        </div>
      </nav>
    </header>
  );
}
