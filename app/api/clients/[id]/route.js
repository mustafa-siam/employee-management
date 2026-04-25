import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(_req, { params }) {
  const { id } = await params;
  const client = await prisma.client.findUnique({ where: { id: parseInt(id, 10) } });
  if (!client) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(client);
}

export async function PUT(req, { params }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const data = {
      name: body.name,
      branch_id: body.branch_id ? parseInt(body.branch_id, 10) : null,
    };
    const client = await prisma.client.update({ where: { id: parseInt(id, 10) }, data });
    return NextResponse.json(client);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}

export async function DELETE(_req, { params }) {
  try {
    const { id } = await params;
    await prisma.client.delete({ where: { id: parseInt(id, 10) } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
