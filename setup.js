// setup.js
// CorpNexus EDMS - Full Project Scaffolder + Seeder
// Run with: node setup.js
//
// What this does:
// 1. Creates folder structure for a Next.js 15 App Router + Tailwind project
// 2. Writes all source files (pages, components, API routes, lib, styles, configs)
// 3. Installs dependencies
// 4. Generates Prisma client
// 5. Pushes schema to Neon
// 6. Seeds the database
//
// Prerequisites:
//   - Node.js 18+
//   - DATABASE_URL set in environment OR .env will be created (you must edit it)
//   - Run inside an EMPTY directory (or accept overwrites)

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = process.cwd();

// ============================================================
// FILE TREE
// ============================================================
const files = {
  // ---------- package.json ----------
  'package.json': JSON.stringify(
    {
      name: 'corpnexus-edms',
      version: '1.0.0',
      private: true,
      scripts: {
        dev: 'next dev',
        build: 'next build',
        start: 'next start',
        lint: 'next lint',
        seed: 'node prisma/seed.js',
        'db:push': 'prisma db push',
        'db:studio': 'prisma studio',
      },
      dependencies: {
        '@prisma/client': '^5.22.0',
        next: '^15.0.3',
        react: '^19.0.0',
        'react-dom': '^19.0.0',
      },
      devDependencies: {
        '@types/node': '^22.9.0',
        '@types/react': '^19.0.0',
        autoprefixer: '^10.4.20',
        postcss: '^8.4.49',
        prisma: '^5.22.0',
        tailwindcss: '^3.4.15',
      },
    },
    null,
    2
  ),

  // ---------- next.config.js ----------
  'next.config.js': `/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
};
module.exports = nextConfig;
`,

  // ---------- tailwind.config.js ----------
  'tailwind.config.js': `/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#eff6ff',
          100: '#dbeafe',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          900: '#1e3a8a',
        },
      },
    },
  },
  plugins: [],
};
`,

  // ---------- postcss.config.js ----------
  'postcss.config.js': `module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
`,

  // ---------- jsconfig.json ----------
  'jsconfig.json': JSON.stringify(
    {
      compilerOptions: {
        baseUrl: '.',
        paths: { '@/*': ['./*'] },
      },
    },
    null,
    2
  ),

  // ---------- .env (placeholder) ----------
  '.env': `# Replace with your Neon connection string
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require"
`,

  // ---------- .gitignore ----------
  '.gitignore': `node_modules
.next
.env
.DS_Store
*.log
`,

  // ============================================================
  // PRISMA
  // ============================================================
  'prisma/schema.prisma': `generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Employee {
  id            Int       @id
  first_name    String
  last_name     String
  birth_date    DateTime?
  sex           String?
  salary        Int

  supervisor_id Int?
  supervisor    Employee?  @relation("EmployeeSupervisor", fields: [supervisor_id], references: [id], onDelete: NoAction, onUpdate: NoAction)
  subordinates  Employee[] @relation("EmployeeSupervisor")

  branch_id     Int?
  branch        Branch?    @relation("EmployeeBranch", fields: [branch_id], references: [id], onDelete: SetNull)

  managedBranch Branch?    @relation("BranchManager")
  works_with    WorksWith[]
}

model Branch {
  id             Int       @id
  name           String
  creation_date  DateTime?

  manager_id     Int?      @unique
  manager        Employee? @relation("BranchManager", fields: [manager_id], references: [id], onDelete: SetNull)
  mgr_start_date DateTime?

  employees      Employee[] @relation("EmployeeBranch")
  clients        Client[]
  suppliers      BranchSupplier[]
}

model Client {
  id         Int    @id
  name       String
  branch_id  Int?
  branch     Branch? @relation(fields: [branch_id], references: [id], onDelete: SetNull)
  works_with WorksWith[]
}

model WorksWith {
  employee_id Int
  client_id   Int
  total_sales Int
  employee    Employee @relation(fields: [employee_id], references: [id], onDelete: Cascade)
  client      Client   @relation(fields: [client_id], references: [id], onDelete: Cascade)

  @@id([employee_id, client_id])
}

model BranchSupplier {
  branch_id     Int
  supplier_name String
  supply_type   String
  branch        Branch @relation(fields: [branch_id], references: [id], onDelete: Cascade)

  @@id([branch_id, supplier_name])
}
`,

  // ---------- prisma/seed.js ----------
  'prisma/seed.js': `const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Connecting to database...');
  await prisma.$connect();

  console.log('Seeding branches...');
  const branches = [
    { id: 1, name: 'Corporate', creation_date: new Date('2000-01-15') },
    { id: 2, name: 'Scranton',  creation_date: new Date('1992-04-06') },
    { id: 3, name: 'Stamford',  creation_date: new Date('1998-02-13') },
    { id: 4, name: 'Buffalo',   creation_date: new Date('2005-09-21') },
  ];
  for (const b of branches) {
    await prisma.branch.upsert({ where: { id: b.id }, update: b, create: b });
  }

  console.log('Seeding employees...');
  const employees = [
    { id: 100, first_name: 'David',   last_name: 'Wallace',    birth_date: new Date('1965-11-22'), sex: 'M', salary: 120000 },
    { id: 101, first_name: 'Jan',     last_name: 'Levinson',   birth_date: new Date('1967-08-10'), sex: 'F', salary: 110000 },
    { id: 102, first_name: 'Michael', last_name: 'Scott',      birth_date: new Date('1964-03-15'), sex: 'M', salary:  95000 },
    { id: 103, first_name: 'Josh',    last_name: 'Porter',     birth_date: new Date('1969-09-25'), sex: 'M', salary:  92000 },
    { id: 104, first_name: 'Andy',    last_name: 'Bernard',    birth_date: new Date('1973-07-22'), sex: 'M', salary:  75000 },
    { id: 105, first_name: 'Jim',     last_name: 'Halpert',    birth_date: new Date('1978-10-01'), sex: 'M', salary:  70000 },
    { id: 106, first_name: 'Pam',     last_name: 'Beesly',     birth_date: new Date('1979-03-25'), sex: 'F', salary:  55000 },
    { id: 107, first_name: 'Dwight',  last_name: 'Schrute',    birth_date: new Date('1970-01-20'), sex: 'M', salary:  78000 },
    { id: 108, first_name: 'Stanley', last_name: 'Hudson',     birth_date: new Date('1958-02-19'), sex: 'M', salary:  69000 },
    { id: 109, first_name: 'Karen',   last_name: 'Filippelli', birth_date: new Date('1976-08-05'), sex: 'F', salary:  72000 },
    { id: 110, first_name: 'Phyllis', last_name: 'Lapin',      birth_date: new Date('1958-07-10'), sex: 'F', salary:  68000 },
    { id: 111, first_name: 'Kelly',   last_name: 'Kapoor',     birth_date: new Date('1980-02-05'), sex: 'F', salary:  45000 },
  ];
  for (const e of employees) {
    await prisma.employee.upsert({ where: { id: e.id }, update: e, create: e });
  }

  console.log('Assigning employees...');
  const assignments = [
    { id: 100, supervisor_id: null, branch_id: 1 },
    { id: 101, supervisor_id: 100,  branch_id: 1 },
    { id: 102, supervisor_id: 100,  branch_id: 2 },
    { id: 103, supervisor_id: 100,  branch_id: 3 },
    { id: 104, supervisor_id: 102,  branch_id: 2 },
    { id: 105, supervisor_id: 102,  branch_id: 2 },
    { id: 106, supervisor_id: 102,  branch_id: 2 },
    { id: 107, supervisor_id: 102,  branch_id: 2 },
    { id: 108, supervisor_id: 102,  branch_id: 2 },
    { id: 109, supervisor_id: 103,  branch_id: 3 },
    { id: 110, supervisor_id: 102,  branch_id: 2 },
    { id: 111, supervisor_id: 102,  branch_id: 4 },
  ];
  for (const a of assignments) {
    await prisma.employee.update({
      where: { id: a.id },
      data: { supervisor_id: a.supervisor_id, branch_id: a.branch_id },
    });
  }

  const branchManagers = [
    { id: 1, manager_id: 100, mgr_start_date: new Date('2000-01-15') },
    { id: 2, manager_id: 102, mgr_start_date: new Date('1992-04-06') },
    { id: 3, manager_id: 103, mgr_start_date: new Date('1998-02-13') },
    { id: 4, manager_id: 111, mgr_start_date: new Date('2005-09-21') },
  ];
  for (const bm of branchManagers) {
    await prisma.branch.update({ where: { id: bm.id }, data: bm });
  }

  console.log('Seeding clients...');
  const clients = [
    { id: 400, name: 'Dunmore Highschool',   branch_id: 2 },
    { id: 401, name: 'Lackawana Country',    branch_id: 2 },
    { id: 402, name: 'FedEx',                branch_id: 3 },
    { id: 403, name: 'John Daly Law, LLC',   branch_id: 3 },
    { id: 404, name: 'Scranton Whitepages',  branch_id: 2 },
    { id: 405, name: 'Times Newspaper',      branch_id: 3 },
    { id: 406, name: 'FedEx Scranton',       branch_id: 2 },
    { id: 407, name: 'Buffalo Wild Wings',   branch_id: 4 },
  ];
  for (const c of clients) {
    await prisma.client.upsert({ where: { id: c.id }, update: c, create: c });
  }

  console.log('Seeding sales...');
  const sales = [
    { employee_id: 105, client_id: 400, total_sales:  55000 },
    { employee_id: 105, client_id: 401, total_sales: 267000 },
    { employee_id: 106, client_id: 402, total_sales:  22500 },
    { employee_id: 107, client_id: 403, total_sales: 132000 },
    { employee_id: 107, client_id: 405, total_sales:  81000 },
    { employee_id: 108, client_id: 406, total_sales:  42000 },
    { employee_id: 109, client_id: 404, total_sales:  33000 },
    { employee_id: 109, client_id: 405, total_sales: 184000 },
    { employee_id: 110, client_id: 400, total_sales:  76000 },
    { employee_id: 111, client_id: 407, total_sales: 295000 },
  ];
  for (const w of sales) {
    await prisma.worksWith.upsert({
      where: { employee_id_client_id: { employee_id: w.employee_id, client_id: w.client_id } },
      update: { total_sales: w.total_sales },
      create: w,
    });
  }

  console.log('Seeding suppliers...');
  const suppliers = [
    { branch_id: 2, supplier_name: 'Hammer Mill',          supply_type: 'Paper' },
    { branch_id: 2, supplier_name: 'Uni-ball',             supply_type: 'Writing Utensils' },
    { branch_id: 3, supplier_name: 'Patriot Paper',        supply_type: 'Paper' },
    { branch_id: 2, supplier_name: 'J.T. Forms & Labels',  supply_type: 'Custom Forms' },
    { branch_id: 3, supplier_name: 'Uni-ball',             supply_type: 'Writing Utensils' },
    { branch_id: 1, supplier_name: 'Stamford Labels',      supply_type: 'Custom Forms' },
    { branch_id: 4, supplier_name: 'Buffalo Bulk Paper',   supply_type: 'Paper' },
    { branch_id: 4, supplier_name: 'Uni-ball',             supply_type: 'Writing Utensils' },
  ];
  for (const s of suppliers) {
    await prisma.branchSupplier.upsert({
      where: { branch_id_supplier_name: { branch_id: s.branch_id, supplier_name: s.supplier_name } },
      update: { supply_type: s.supply_type },
      create: s,
    });
  }

  console.log('Setup completed successfully');
}

main()
  .catch((e) => { console.error('Seed failed:', e); process.exitCode = 1; })
  .finally(async () => { await prisma.$disconnect(); });
`,

  // ============================================================
  // LIB
  // ============================================================
  'lib/prisma.js': `const { PrismaClient } = require('@prisma/client');

const globalForPrisma = global;
const prisma = globalForPrisma.prisma || new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

module.exports = prisma;
module.exports.default = prisma;
`,

  // ============================================================
  // STYLES
  // ============================================================
  'app/globals.css': `@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --bg: #f8fafc;
}
body {
  background: var(--bg);
  color: #0f172a;
}
`,

  // ============================================================
  // APP ROUTER LAYOUT + ROOT
  // ============================================================
  'app/layout.jsx': `import './globals.css';
import Navbar from '@/components/Navbar';

export const metadata = {
  title: 'CorpNexus EDMS',
  description: 'Connect Your People. Command Your Data. Conquer Your Goals.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <Navbar />
        <main className="max-w-7xl mx-auto p-6">{children}</main>
      </body>
    </html>
  );
}
`,

  'app/page.jsx': `import prisma from '@/lib/prisma';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [empCount, branchCount, clientCount, salesAgg] = await Promise.all([
    prisma.employee.count(),
    prisma.branch.count(),
    prisma.client.count(),
    prisma.worksWith.aggregate({ _sum: { total_sales: true } }),
  ]);

  const cards = [
    { label: 'Employees', value: empCount,    href: '/employees', color: 'bg-brand-600' },
    { label: 'Branches',  value: branchCount, href: '/branches',  color: 'bg-emerald-600' },
    { label: 'Clients',   value: clientCount, href: '/clients',   color: 'bg-amber-600' },
    { label: 'Total Sales', value: '$' + (salesAgg._sum.total_sales || 0).toLocaleString(), href: '#', color: 'bg-rose-600' },
  ];

  return (
    <div>
      <header className="mb-8">
        <h1 className="text-4xl font-bold text-brand-900">CorpNexus EDMS</h1>
        <p className="text-slate-600 mt-1">Connect Your People. Command Your Data. Conquer Your Goals.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className={\`\${c.color} text-white rounded-2xl p-6 shadow hover:shadow-lg hover:-translate-y-0.5 transition\`}>
            <div className="text-sm opacity-80">{c.label}</div>
            <div className="text-3xl font-bold mt-2">{c.value}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
`,

  // ============================================================
  // EMPLOYEES PAGES
  // ============================================================
  'app/employees/page.jsx': `import prisma from '@/lib/prisma';
import Link from 'next/link';
import DeleteButton from '@/components/DeleteButton';

export const dynamic = 'force-dynamic';

export default async function EmployeesPage() {
  const employees = await prisma.employee.findMany({
    orderBy: { id: 'asc' },
    include: { branch: true, supervisor: true },
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Employees</h1>
        <Link href="/employees/new" className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg shadow">+ Add Employee</Link>
      </div>

      <div className="bg-white rounded-2xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-left">
            <tr>
              <th className="p-3">ID</th>
              <th className="p-3">Name</th>
              <th className="p-3">Sex</th>
              <th className="p-3">Salary</th>
              <th className="p-3">Branch</th>
              <th className="p-3">Supervisor</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((e) => (
              <tr key={e.id} className="border-t hover:bg-slate-50">
                <td className="p-3">{e.id}</td>
                <td className="p-3 font-medium">{e.first_name} {e.last_name}</td>
                <td className="p-3">{e.sex || '-'}</td>
                <td className="p-3">\${e.salary.toLocaleString()}</td>
                <td className="p-3">{e.branch?.name || '-'}</td>
                <td className="p-3">{e.supervisor ? \`\${e.supervisor.first_name} \${e.supervisor.last_name}\` : '-'}</td>
                <td className="p-3 text-right space-x-2">
                  <Link href={\`/employees/\${e.id}/edit\`} className="text-brand-600 hover:underline">Edit</Link>
                  <DeleteButton endpoint={\`/api/employees/\${e.id}\`} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
`,

  'app/employees/new/page.jsx': `import prisma from '@/lib/prisma';
import EmployeeForm from '@/components/EmployeeForm';

export const dynamic = 'force-dynamic';

export default async function NewEmployeePage() {
  const [branches, supervisors] = await Promise.all([
    prisma.branch.findMany({ orderBy: { id: 'asc' } }),
    prisma.employee.findMany({ orderBy: { id: 'asc' } }),
  ]);
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Add Employee</h1>
      <EmployeeForm branches={branches} supervisors={supervisors} />
    </div>
  );
}
`,

  'app/employees/[id]/edit/page.jsx': `import prisma from '@/lib/prisma';
import EmployeeForm from '@/components/EmployeeForm';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function EditEmployeePage({ params }) {
  const { id } = await params;
  const empId = parseInt(id, 10);
  const [employee, branches, supervisors] = await Promise.all([
    prisma.employee.findUnique({ where: { id: empId } }),
    prisma.branch.findMany({ orderBy: { id: 'asc' } }),
    prisma.employee.findMany({ where: { NOT: { id: empId } }, orderBy: { id: 'asc' } }),
  ]);
  if (!employee) notFound();
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Edit Employee</h1>
      <EmployeeForm employee={employee} branches={branches} supervisors={supervisors} />
    </div>
  );
}
`,

  // ============================================================
  // BRANCHES PAGES
  // ============================================================
  'app/branches/page.jsx': `import prisma from '@/lib/prisma';
import Link from 'next/link';
import DeleteButton from '@/components/DeleteButton';

export const dynamic = 'force-dynamic';

export default async function BranchesPage() {
  const branches = await prisma.branch.findMany({
    orderBy: { id: 'asc' },
    include: { manager: true, _count: { select: { employees: true, clients: true } } },
  });
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Branches</h1>
        <Link href="/branches/new" className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg shadow">+ Add Branch</Link>
      </div>
      <div className="bg-white rounded-2xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-left">
            <tr>
              <th className="p-3">ID</th>
              <th className="p-3">Name</th>
              <th className="p-3">Manager</th>
              <th className="p-3">Employees</th>
              <th className="p-3">Clients</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {branches.map((b) => (
              <tr key={b.id} className="border-t hover:bg-slate-50">
                <td className="p-3">{b.id}</td>
                <td className="p-3 font-medium">{b.name}</td>
                <td className="p-3">{b.manager ? \`\${b.manager.first_name} \${b.manager.last_name}\` : '-'}</td>
                <td className="p-3">{b._count.employees}</td>
                <td className="p-3">{b._count.clients}</td>
                <td className="p-3 text-right space-x-2">
                  <Link href={\`/branches/\${b.id}/edit\`} className="text-brand-600 hover:underline">Edit</Link>
                  <DeleteButton endpoint={\`/api/branches/\${b.id}\`} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
`,

  'app/branches/new/page.jsx': `import prisma from '@/lib/prisma';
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
`,

  'app/branches/[id]/edit/page.jsx': `import prisma from '@/lib/prisma';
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
`,

  // ============================================================
  // CLIENTS PAGES
  // ============================================================
  'app/clients/page.jsx': `import prisma from '@/lib/prisma';
import Link from 'next/link';
import DeleteButton from '@/components/DeleteButton';

export const dynamic = 'force-dynamic';

export default async function ClientsPage() {
  const clients = await prisma.client.findMany({
    orderBy: { id: 'asc' },
    include: { branch: true },
  });
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Clients</h1>
        <Link href="/clients/new" className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg shadow">+ Add Client</Link>
      </div>
      <div className="bg-white rounded-2xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-100 text-left">
            <tr>
              <th className="p-3">ID</th>
              <th className="p-3">Name</th>
              <th className="p-3">Branch</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {clients.map((c) => (
              <tr key={c.id} className="border-t hover:bg-slate-50">
                <td className="p-3">{c.id}</td>
                <td className="p-3 font-medium">{c.name}</td>
                <td className="p-3">{c.branch?.name || '-'}</td>
                <td className="p-3 text-right space-x-2">
                  <Link href={\`/clients/\${c.id}/edit\`} className="text-brand-600 hover:underline">Edit</Link>
                  <DeleteButton endpoint={\`/api/clients/\${c.id}\`} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
`,

  'app/clients/new/page.jsx': `import prisma from '@/lib/prisma';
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
`,

  'app/clients/[id]/edit/page.jsx': `import prisma from '@/lib/prisma';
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
`,

  // ============================================================
  // API ROUTES - EMPLOYEES
  // ============================================================
  'app/api/employees/route.js': `import { NextResponse } from 'next/server';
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
`,

  'app/api/employees/[id]/route.js': `import { NextResponse } from 'next/server';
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
`,

  // ============================================================
  // API ROUTES - BRANCHES
  // ============================================================
  'app/api/branches/route.js': `import { NextResponse } from 'next/server';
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
`,

  'app/api/branches/[id]/route.js': `import { NextResponse } from 'next/server';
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
`,

  // ============================================================
  // API ROUTES - CLIENTS
  // ============================================================
  'app/api/clients/route.js': `import { NextResponse } from 'next/server';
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
`,

  'app/api/clients/[id]/route.js': `import { NextResponse } from 'next/server';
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
`,

  // ============================================================
  // COMPONENTS
  // ============================================================
  'components/Navbar.jsx': `import Link from 'next/link';

export default function Navbar() {
  const links = [
    { href: '/',          label: 'Dashboard' },
    { href: '/employees', label: 'Employees' },
    { href: '/branches',  label: 'Branches' },
    { href: '/clients',   label: 'Clients' },
  ];
  return (
    <nav className="bg-brand-900 text-white shadow">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="font-bold text-xl tracking-tight">CorpNexus<span className="text-brand-100"> EDMS</span></Link>
        <ul className="flex gap-6 text-sm">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="hover:text-brand-100">{l.label}</Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
`,

  'components/DeleteButton.jsx': `'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function DeleteButton({ endpoint }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function onDelete() {
    if (!confirm('Are you sure you want to delete this item?')) return;
    setLoading(true);
    try {
      const res = await fetch(endpoint, { method: 'DELETE' });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        alert('Delete failed: ' + (j.error || res.statusText));
        return;
      }
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <button onClick={onDelete} disabled={loading} className="text-rose-600 hover:underline disabled:opacity-50">
      {loading ? 'Deleting…' : 'Delete'}
    </button>
  );
}
`,

  'components/EmployeeForm.jsx': `'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function EmployeeForm({ employee, branches, supervisors }) {
  const router = useRouter();
  const isEdit = !!employee;
  const [form, setForm] = useState({
    id: employee?.id ?? '',
    first_name: employee?.first_name ?? '',
    last_name: employee?.last_name ?? '',
    birth_date: employee?.birth_date ? employee.birth_date.toString().slice(0, 10) : '',
    sex: employee?.sex ?? '',
    salary: employee?.salary ?? '',
    supervisor_id: employee?.supervisor_id ?? '',
    branch_id: employee?.branch_id ?? '',
  });
  const [submitting, setSubmitting] = useState(false);

  function setField(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  async function onSubmit() {
    setSubmitting(true);
    try {
      const url = isEdit ? \`/api/employees/\${employee.id}\` : '/api/employees';
      const method = isEdit ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        alert('Save failed: ' + (j.error || res.statusText));
        return;
      }
      router.push('/employees');
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow p-6 max-w-2xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="ID" disabled={isEdit}>
          <input type="number" value={form.id} disabled={isEdit} onChange={(e) => setField('id', e.target.value)} className="input" />
        </Field>
        <Field label="Salary">
          <input type="number" value={form.salary} onChange={(e) => setField('salary', e.target.value)} className="input" />
        </Field>
        <Field label="First Name">
          <input value={form.first_name} onChange={(e) => setField('first_name', e.target.value)} className="input" />
        </Field>
        <Field label="Last Name">
          <input value={form.last_name} onChange={(e) => setField('last_name', e.target.value)} className="input" />
        </Field>
        <Field label="Birth Date">
          <input type="date" value={form.birth_date} onChange={(e) => setField('birth_date', e.target.value)} className="input" />
        </Field>
        <Field label="Sex">
          <select value={form.sex} onChange={(e) => setField('sex', e.target.value)} className="input">
            <option value="">—</option>
            <option value="M">M</option>
            <option value="F">F</option>
          </select>
        </Field>
        <Field label="Branch">
          <select value={form.branch_id} onChange={(e) => setField('branch_id', e.target.value)} className="input">
            <option value="">— None —</option>
            {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </Field>
        <Field label="Supervisor">
          <select value={form.supervisor_id} onChange={(e) => setField('supervisor_id', e.target.value)} className="input">
            <option value="">— None —</option>
            {supervisors.map((s) => <option key={s.id} value={s.id}>{s.first_name} {s.last_name}</option>)}
          </select>
        </Field>
      </div>

      <div className="mt-6 flex gap-3">
        <button onClick={onSubmit} disabled={submitting} className="bg-brand-600 hover:bg-brand-700 text-white px-5 py-2 rounded-lg disabled:opacity-50">
          {submitting ? 'Saving…' : (isEdit ? 'Update' : 'Create')}
        </button>
        <button onClick={() => router.push('/employees')} className="px-5 py-2 rounded-lg border">Cancel</button>
      </div>

      <style jsx>{\`.input { @apply border rounded-lg px-3 py-2 w-full; }\`}</style>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="text-sm text-slate-600">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}
`,

  'components/BranchForm.jsx': `'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function BranchForm({ branch, employees }) {
  const router = useRouter();
  const isEdit = !!branch;
  const [form, setForm] = useState({
    id: branch?.id ?? '',
    name: branch?.name ?? '',
    creation_date: branch?.creation_date ? branch.creation_date.toString().slice(0, 10) : '',
    manager_id: branch?.manager_id ?? '',
    mgr_start_date: branch?.mgr_start_date ? branch.mgr_start_date.toString().slice(0, 10) : '',
  });
  const [submitting, setSubmitting] = useState(false);

  function setField(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  async function onSubmit() {
    setSubmitting(true);
    try {
      const url = isEdit ? \`/api/branches/\${branch.id}\` : '/api/branches';
      const method = isEdit ? 'PUT' : 'POST';
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        alert('Save failed: ' + (j.error || res.statusText));
        return;
      }
      router.push('/branches');
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow p-6 max-w-2xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="ID"><input type="number" value={form.id} disabled={isEdit} onChange={(e) => setField('id', e.target.value)} className="border rounded-lg px-3 py-2 w-full" /></Field>
        <Field label="Name"><input value={form.name} onChange={(e) => setField('name', e.target.value)} className="border rounded-lg px-3 py-2 w-full" /></Field>
        <Field label="Creation Date"><input type="date" value={form.creation_date} onChange={(e) => setField('creation_date', e.target.value)} className="border rounded-lg px-3 py-2 w-full" /></Field>
        <Field label="Manager Start Date"><input type="date" value={form.mgr_start_date} onChange={(e) => setField('mgr_start_date', e.target.value)} className="border rounded-lg px-3 py-2 w-full" /></Field>
        <Field label="Manager">
          <select value={form.manager_id} onChange={(e) => setField('manager_id', e.target.value)} className="border rounded-lg px-3 py-2 w-full">
            <option value="">— None —</option>
            {employees.map((emp) => <option key={emp.id} value={emp.id}>{emp.first_name} {emp.last_name}</option>)}
          </select>
        </Field>
      </div>
      <div className="mt-6 flex gap-3">
        <button onClick={onSubmit} disabled={submitting} className="bg-brand-600 hover:bg-brand-700 text-white px-5 py-2 rounded-lg disabled:opacity-50">
          {submitting ? 'Saving…' : (isEdit ? 'Update' : 'Create')}
        </button>
        <button onClick={() => router.push('/branches')} className="px-5 py-2 rounded-lg border">Cancel</button>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="text-sm text-slate-600">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}
`,

  'components/ClientForm.jsx': `'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function ClientForm({ client, branches }) {
  const router = useRouter();
  const isEdit = !!client;
  const [form, setForm] = useState({
    id: client?.id ?? '',
    name: client?.name ?? '',
    branch_id: client?.branch_id ?? '',
  });
  const [submitting, setSubmitting] = useState(false);

  function setField(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  async function onSubmit() {
    setSubmitting(true);
    try {
      const url = isEdit ? \`/api/clients/\${client.id}\` : '/api/clients';
      const method = isEdit ? 'PUT' : 'POST';
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        alert('Save failed: ' + (j.error || res.statusText));
        return;
      }
      router.push('/clients');
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow p-6 max-w-2xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="ID"><input type="number" value={form.id} disabled={isEdit} onChange={(e) => setField('id', e.target.value)} className="border rounded-lg px-3 py-2 w-full" /></Field>
        <Field label="Name"><input value={form.name} onChange={(e) => setField('name', e.target.value)} className="border rounded-lg px-3 py-2 w-full" /></Field>
        <Field label="Branch">
          <select value={form.branch_id} onChange={(e) => setField('branch_id', e.target.value)} className="border rounded-lg px-3 py-2 w-full">
            <option value="">— None —</option>
            {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </Field>
      </div>
      <div className="mt-6 flex gap-3">
        <button onClick={onSubmit} disabled={submitting} className="bg-brand-600 hover:bg-brand-700 text-white px-5 py-2 rounded-lg disabled:opacity-50">
          {submitting ? 'Saving…' : (isEdit ? 'Update' : 'Create')}
        </button>
        <button onClick={() => router.push('/clients')} className="px-5 py-2 rounded-lg border">Cancel</button>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="text-sm text-slate-600">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}
`,

  // ---------- README ----------
  'README.md': `# CorpNexus EDMS

Enterprise Database Management System — Next.js 15 (App Router) + Tailwind + Prisma + Neon PostgreSQL.

## Quick Start

1. \`node setup.js\` (you've already done this if you're reading the generated README)
2. Edit \`.env\` with your Neon \`DATABASE_URL\`
3. \`npm run db:push\`
4. \`npm run seed\`
5. \`npm run dev\`

Open http://localhost:3000
`,
};

// ============================================================
// SCAFFOLDER
// ============================================================
function writeAll() {
  console.log('Creating folder structure & files...');
  for (const [relPath, content] of Object.entries(files)) {
    const fullPath = path.join(ROOT, relPath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, content, 'utf8');
    console.log('  +', relPath);
  }
}

function run(cmd) {
  console.log('> ' + cmd);
  execSync(cmd, { stdio: 'inherit', cwd: ROOT });
}

async function main() {
  try {
    writeAll();

    console.log('\nInstalling dependencies (this may take a minute)...');
    run('npm install');

    console.log('\nGenerating Prisma client...');
    run('npx prisma generate');

    // Only attempt db:push + seed if a real DATABASE_URL is set
    const envFile = fs.readFileSync(path.join(ROOT, '.env'), 'utf8');
    const hasRealUrl = !envFile.includes('USER:PASSWORD@HOST');

    if (hasRealUrl) {
      console.log('\nPushing schema to database...');
      run('npx prisma db push');

      console.log('\nSeeding database...');
      run('node prisma/seed.js');
    } else {
      console.log('\n⚠  Skipping db:push and seed because .env still has placeholder DATABASE_URL.');
      console.log('   Edit .env, then run:');
      console.log('     npm run db:push');
      console.log('     npm run seed');
    }

    console.log('\n✅ Setup completed successfully');
    console.log('\nNext steps:');
    console.log('  1. (If skipped) edit .env with your Neon DATABASE_URL');
    console.log('  2. npm run db:push');
    console.log('  3. npm run seed');
    console.log('  4. npm run dev');
    console.log('\nThen open http://localhost:3000');
  } catch (err) {
    console.error('\n❌ Setup failed:', err.message);
    process.exitCode = 1;
  }
}

main();