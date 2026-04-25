import prisma from '@/lib/prisma';
import BranchForm from '@/components/BranchForm';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function EditBranchPage({ params }) {
  const { id } = await params;
  const bId = parseInt(id, 10);
  const [branch, employees] = await Promise.all([
    prisma.branch.findUnique({ where: { id: bId } }),
    prisma.employee.findMany({ orderBy: { id: 'asc' } }),
  ]);
  if (!branch) notFound();
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Edit Branch</h1>
      <BranchForm branch={branch} employees={employees} />
    </div>
  );
}
