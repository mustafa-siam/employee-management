import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(_req, { params }) {
  const { id } = await params;
  const branch = await prisma.branch.findUnique({ where: { id: parseInt(id, 10) } });
  if (!branch) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(branch);
}

export async function PUT(req, { params }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const data = {
      name: body.name,
      creation_date: body.creation_date ? new Date(body.creation_date) : null,
      manager_id: body.manager_id ? parseInt(body.manager_id, 10) : null,
      mgr_start_date: body.mgr_start_date ? new Date(body.mgr_start_date) : null,
    };
    const branch = await prisma.branch.update({ where: { id: parseInt(id, 10) }, data });
    return NextResponse.json(branch);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}

export async function DELETE(_req, { params }) {
  try {
    const { id } = await params;
    await prisma.branch.delete({ where: { id: parseInt(id, 10) } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
