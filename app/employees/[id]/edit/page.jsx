import prisma from '@/lib/prisma';
import EmployeeForm from '@/components/EmployeeForm';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function EditEmployeePage({ params }) {
  const { id } = await params;
  const empId = parseInt(id, 10);
  const [employee, branches, supervisors] = await Promise.all([
    prisma.employee.findUnique({ where: { id: empId } }),
    prisma.branch.findMany({ orderBy: { id: 'asc' } }),
    prisma.employee.findMany({ where: { NOT: { id: empId } }, orderBy: { id: 'asc' } }),
  ]);
  if (!employee) notFound();
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Edit Employee</h1>
      <EmployeeForm employee={employee} branches={branches} supervisors={supervisors} />
    </div>
  );
}
