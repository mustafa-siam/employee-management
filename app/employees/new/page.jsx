import prisma from '@/lib/prisma';
import EmployeeForm from '@/components/EmployeeForm';

export const dynamic = 'force-dynamic';

export default async function NewEmployeePage() {
  const [branches, supervisors] = await Promise.all([
    prisma.branch.findMany({ orderBy: { id: 'asc' } }),
    prisma.employee.findMany({ orderBy: { id: 'asc' } }),
  ]);
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Add Employee</h1>
      <EmployeeForm branches={branches} supervisors={supervisors} />
    </div>
  );
}
