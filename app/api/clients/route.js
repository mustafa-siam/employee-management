import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  const clients = await prisma.client.findMany({ orderBy: { id: 'asc' } });
  return NextResponse.json(clients);
}

export async function POST(req) {
  try {
    const body = await req.json();
    const data = {
      id: parseInt(body.id, 10),
      name: body.name,
      branch_id: body.branch_id ? parseInt(body.branch_id, 10) : null,
    };
    const client = await prisma.client.create({ data });
    return NextResponse.json(client, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
