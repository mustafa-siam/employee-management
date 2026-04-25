const { PrismaClient } = require('@prisma/client');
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
