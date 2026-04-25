import prisma from '@/lib/prisma';
import ClientForm from '@/components/ClientForm';

export const dynamic = 'force-dynamic';

export default async function NewClientPage() {
  const branches = await prisma.branch.findMany({ orderBy: { id: 'asc' } });
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Add Client</h1>
      <ClientForm branches={branches} />
    </div>
  );
}
