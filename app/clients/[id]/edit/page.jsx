import prisma from '@/lib/prisma';
import ClientForm from '@/components/ClientForm';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function EditClientPage({ params }) {
  const { id } = await params;
  const cId = parseInt(id, 10);
  const [client, branches] = await Promise.all([
    prisma.client.findUnique({ where: { id: cId } }),
    prisma.branch.findMany({ orderBy: { id: 'asc' } }),
  ]);
  if (!client) notFound();
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Edit Client</h1>
      <ClientForm client={client} branches={branches} />
    </div>
  );
}
