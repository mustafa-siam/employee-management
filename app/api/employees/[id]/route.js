import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(_req, { params }) {
  const { id } = await params;
  const employee = await prisma.employee.findUnique({ where: { id: parseInt(id, 10) } });
  if (!employee) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(employee);
}

export async function PUT(req, { params }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const data = {
      first_name: body.first_name,
      last_name: body.last_name,
      birth_date: body.birth_date ? new Date(body.birth_date) : null,
      sex: body.sex || null,
      salary: parseInt(body.salary, 10),
      supervisor_id: body.supervisor_id ? parseInt(body.supervisor_id, 10) : null,
      branch_id: body.branch_id ? parseInt(body.branch_id, 10) : null,
    };
    const employee = await prisma.employee.update({ where: { id: parseInt(id, 10) }, data });
    return NextResponse.json(employee);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}

export async function DELETE(_req, { params }) {
  try {
    const { id } = await params;
    await prisma.employee.delete({ where: { id: parseInt(id, 10) } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
