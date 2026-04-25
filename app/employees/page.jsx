import prisma from '@/lib/prisma';
import Link from 'next/link';
import DeleteButton from '@/components/DeleteButton';

export const dynamic = 'force-dynamic';

export default async function EmployeesPage() {
  const employees = await prisma.employee.findMany({
    orderBy: { id: 'asc' },
    include: { branch: true, supervisor: true },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Employees</h1>
        <Link href="/employees/new" className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg shadow">+ Add Employee</Link>
      </div>

      <div className="bg-white rounded-2xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-left">
            <tr>
              <th className="p-3">ID</th>
              <th className="p-3">Name</th>
              <th className="p-3">Sex</th>
              <th className="p-3">Salary</th>
              <th className="p-3">Branch</th>
              <th className="p-3">Supervisor</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((e) => (
              <tr key={e.id} className="border-t hover:bg-slate-50">
                <td className="p-3">{e.id}</td>
                <td className="p-3 font-medium">{e.first_name} {e.last_name}</td>
                <td className="p-3">{e.sex || '-'}</td>
                <td className="p-3">${e.salary.toLocaleString()}</td>
                <td className="p-3">{e.branch?.name || '-'}</td>
                <td className="p-3">{e.supervisor ? `${e.supervisor.first_name} ${e.supervisor.last_name}` : '-'}</td>
                <td className="p-3 text-right space-x-2">
                  <Link href={`/employees/${e.id}/edit`} className="text-brand-600 hover:underline">Edit</Link>
                  <DeleteButton endpoint={`/api/employees/${e.id}`} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
