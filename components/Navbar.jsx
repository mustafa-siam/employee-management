import Link from 'next/link';

export default function Navbar() {
  const links = [
    { href: '/',          label: 'Dashboard' },
    { href: '/employees', label: 'Employees' },
    { href: '/branches',  label: 'Branches' },
    { href: '/clients',   label: 'Clients' },
  ];
  return (
    <nav className="bg-brand-900 text-white shadow">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="font-bold text-xl tracking-tight">CorpNexus<span className="text-brand-100"> EDMS</span></Link>
        <ul className="flex gap-6 text-sm">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="hover:text-brand-100">{l.label}</Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
