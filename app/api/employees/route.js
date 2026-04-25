import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  const employees = await prisma.employee.findMany({ orderBy: { id: 'asc' } });
  return NextResponse.json(employees);
}

export async function POST(req) {
  try {
    const body = await req.json();
    const data = {
      id: parseInt(body.id, 10),
      first_name: body.first_name,
      last_name: body.last_name,
      birth_date: body.birth_date ? new Date(body.birth_date) : null,
      sex: body.sex || null,
      salary: parseInt(body.salary, 10),
      supervisor_id: body.supervisor_id ? parseInt(body.supervisor_id, 10) : null,
      branch_id: body.branch_id ? parseInt(body.branch_id, 10) : null,
    };
    const employee = await prisma.employee.create({ data });
    return NextResponse.json(employee, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 400 });
  }
}
