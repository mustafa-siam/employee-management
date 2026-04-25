import prisma from '@/lib/prisma';
import Link from 'next/link';
import DeleteButton from '@/components/DeleteButton';

export const dynamic = 'force-dynamic';

export default async function BranchesPage() {
  const branches = await prisma.branch.findMany({
    orderBy: { id: 'asc' },
    include: { manager: true, _count: { select: { employees: true, clients: true } } },
  });
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Branches</h1>
        <Link href="/branches/new" className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg shadow">+ Add Branch</Link>
      </div>
      <div className="bg-white rounded-2xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-left">
            <tr>
              <th className="p-3">ID</th>
              <th className="p-3">Name</th>
              <th className="p-3">Manager</th>
              <th className="p-3">Employees</th>
              <th className="p-3">Clients</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {branches.map((b) => (
              <tr key={b.id} className="border-t hover:bg-slate-50">
                <td className="p-3">{b.id}</td>
                <td className="p-3 font-medium">{b.name}</td>
                <td className="p-3">{b.manager ? `${b.manager.first_name} ${b.manager.last_name}` : '-'}</td>
                <td className="p-3">{b._count.employees}</td>
                <td className="p-3">{b._count.clients}</td>
                <td className="p-3 text-right space-x-2">
                  <Link href={`/branches/${b.id}/edit`} className="text-brand-600 hover:underline">Edit</Link>
                  <DeleteButton endpoint={`/api/branches/${b.id}`} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
