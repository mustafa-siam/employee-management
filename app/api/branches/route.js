import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  const branches = await prisma.branch.findMany({ orderBy: { id: 'asc' } });
  return NextResponse.json(branches);
}

export async function POST(req) {
  try {
    const body = await req.json();
    const data = {
      id: parseInt(body.id, 10),
      name: body.name,
      creation_date: body.creation_date ? new Date(body.creation_date) : null,
      manager_id: body.manager_id ? parseInt(body.manager_id, 10) : null,
      mgr_start_date: body.mgr_start_date ? new Date(body.mgr_start_date) : null,
    };
    const branch = await prisma.branch.create({ data });
    return NextResponse.json(branch, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
