const { Client } = require('pg');
const { createObjectCsvWriter } = require('csv-writer');
const ExcelJS = require('exceljs');
const inquirer = require('inquirer');

// 1. PostgreSQL DB Config (edit with your own pgAdmin values)
const dbConfig = {
  host: 'localhost',
  port: 5432, // default PostgreSQL port
  user: 'your_pg_username',
  password: 'your_pg_password',
  database: 'your_pg_database',
};

// 2. Prompt user
async function getUserInput() {
  return inquirer.prompt([
    { type: 'input', name: 'table', message: 'Enter table name:' },
    { type: 'input', name: 'columns', message: 'Enter columns (comma-separated or * for all):', default: '*' },
    { type: 'list', name: 'format', message: 'Select export format:', choices: ['CSV', 'Excel'] },
  ]);
}

// 3. Fetch data from PostgreSQL
async function fetchData(table, columns) {
  const client = new Client(dbConfig);
  await client.connect();

  const query = `SELECT ${columns} FROM "${table}"`; // quotes support PascalCase table names
  const res = await client.query(query);

  await client.end();
  return res.rows;
}

// 4. Export to CSV
async function exportToCSV(rows, filename) {
  if (!rows.length) return console.log('No data to export.');
  const headers = Object.keys(rows[0]).map(col => ({ id: col, title: col }));
  const writer = createObjectCsvWriter({ path: filename, header: headers });
  await writer.writeRecords(rows);
  console.log(`✅ CSV file saved as ${filename}`);
}

// 5. Export to Excel
async function exportToExcel(rows, filename) {
  if (!rows.length) return console.log('No data to export.');
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Data');
  sheet.columns = Object.keys(rows[0]).map(key => ({ header: key, key }));
  rows.forEach(row => sheet.addRow(row));
  await workbook.xlsx.writeFile(filename);
  console.log(`✅ Excel file saved as ${filename}`);
}

// 6. Run
(async () => {
  try {
    const { table, columns, format } = await getUserInput();
    const rows = await fetchData(table, columns);
    const filename = `${table}.${format === 'CSV' ? 'csv' : 'xlsx'}`;
    if (format === 'CSV') await exportToCSV(rows, filename);
    else await exportToExcel(rows, filename);
  } catch (err) {
    console.error('❌ Error:', err.message);
  }
})();
