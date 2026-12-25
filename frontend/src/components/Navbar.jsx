const LINKS = [{ label: "Home", href: "#home" }];

export default function Navbar() {
  return (
    <header className="sticky top-3 z-30 px-4">
      <nav className="mx-auto flex max-w-6xl items-center gap-6 rounded-full border border-white/60 bg-white/80 px-6 py-3 shadow-lg shadow-purple-900/10 backdrop-blur">
        <a href="#home" className="brand text-xl sm:text-2xl">FileSure Discover</a>
        <ul className="flex gap-4">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} aria-current="page" className="font-semibold text-brand">{l.label}</a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}