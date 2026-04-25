import prisma from '@/lib/prisma';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [empCount, branchCount, clientCount, salesAgg] = await Promise.all([
    prisma.employee.count(),
    prisma.branch.count(),
    prisma.client.count(),
    prisma.worksWith.aggregate({ _sum: { total_sales: true } }),
  ]);

  const cards = [
    { label: 'Employees', value: empCount,    href: '/employees', color: 'bg-brand-600' },
    { label: 'Branches',  value: branchCount, href: '/branches',  color: 'bg-emerald-600' },
    { label: 'Clients',   value: clientCount, href: '/clients',   color: 'bg-amber-600' },
    { label: 'Total Sales', value: '$' + (salesAgg._sum.total_sales || 0).toLocaleString(), href: '#', color: 'bg-rose-600' },
  ];

  return (
    <div>
      <header className="mb-8">
        <h1 className="text-4xl font-bold text-brand-900">CorpNexus EDMS</h1>
        <p className="text-slate-600 mt-1">Connect Your People. Command Your Data. Conquer Your Goals.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className={`${c.color} text-white rounded-2xl p-6 shadow hover:shadow-lg hover:-translate-y-0.5 transition`}>
            <div className="text-sm opacity-80">{c.label}</div>
            <div className="text-3xl font-bold mt-2">{c.value}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
