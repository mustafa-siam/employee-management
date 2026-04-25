import prisma from '@/lib/prisma';
import BranchForm from '@/components/BranchForm';

export const dynamic = 'force-dynamic';

export default async function NewBranchPage() {
  const employees = await prisma.employee.findMany({ orderBy: { id: 'asc' } });
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Add Branch</h1>
      <BranchForm employees={employees} />
    </div>
  );
}
