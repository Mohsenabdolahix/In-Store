const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)];
for (const [, code] of scripts) new vm.Script(code);
assert(!html.includes('metabase-embedded-gzip'), 'Private dataset must not be embedded');
assert(!html.includes('project_sources/'), 'Private workspace paths must not be published');
assert(!html.includes('DecompressionStream'), 'Public demo must import user-selected CSV only');
assert(html.includes("filter(([key])=>key!=='amount')"), 'Amount-only entry must stay outside new sales');
assert(html.includes('contractUI.metabaseRows=null'), 'Imported rows must clear at logout');
const code = scripts.at(-1)[1];
function section(start, end) {
  const a = code.indexOf(start), b = code.indexOf(end, a);
  assert(a >= 0 && b > a, `Missing test section: ${start}`);
  return code.slice(a, b);
}
let persisted = [];
const sandbox = vm.createContext({localStorage:{getItem:()=>JSON.stringify(persisted)}});
vm.runInContext(`
const excelSchema = ${code.match(/const excelSchema = (.*);\n/)[1]};
${section('  function parseCSVCells', '  const flowAudit')}
${section('  const orderedRecord', '  function stampSalesContext')}
const users=()=>[{id:'manager',name:'Demo manager'}];
const modeOf=o=>o.saleMode||'legacy'; const orderStatus=o=>o.status;
const BusRefunds={cases:o=>o.refunds||[],allGone:()=>false};
const storageKey='demo-test-orders';
const state={orders:[],signedIn:'manager',customerToken:''};
${section('  function operationFields', '  function traceValue')}
${section('  function contractRows', '  let databaseReady')}
globalThis.test={excelSchema,readMetabaseCSV,parseCSVCells,dataSnapshot,captureDataChanges,state};
`, sandbox);
const t = sandbox.test;
const headers = Array.from(t.excelSchema.bus_ticket.headers);
const cells = headers.map(() => '');
cells[headers.indexOf('Ticket ID')] = 'DEMO-CSV-1';
cells[headers.indexOf('Channel')] = 'Bus In-Store';
cells[headers.indexOf('Route')] = 'Demo, route\nsecond line';
const quote = v => '"' + v.replaceAll('"', '""') + '"';
const fixture = '\ufeff' + headers.join(',') + '\r\n' + cells.map(quote).join(',');
const records = t.readMetabaseCSV(fixture);
assert.equal(records.length, 1);
assert.equal(Object.keys(records[0]).length, 38);
assert.equal(records[0].Channel, 'Bus In-Store');
assert.equal(records[0].Route, 'Demo, route\nsecond line');
assert.equal(records[0]['Refund ID'], null);
assert.throws(() => t.readMetabaseCSV('Ticket ID,Book ID\n1,2'));
assert.throws(() => t.readMetabaseCSV(headers.join(',') + '\n1,2'));
const order = {
  id:'ST-2000',createdBy:'manager',branch:'Demo branch',branchId:'DEMO-THR-01',
  agentId:'manager',agentName:'Demo manager',saleChannel:'Bus In-Store',
  acquisitionSource:'CRM',saleMode:'api',campaignTag:'DEMO-TEST',createdAt:Date.now(),
  status:'draft',holdExpiresAt:Date.now()+60000,ref:'',passengers:[{seat:'1'}],
  pricing:{base:100,total:106}
};
t.state.orders=[order];
const persist=()=>persisted=JSON.parse(JSON.stringify(t.state.orders));
t.captureDataChanges();assert.equal(order.dataTrace.length,1);
persist();t.captureDataChanges();assert.equal(order.dataTrace.length,1,'Unchanged saves must not duplicate events');
order.status='pending';order.paymentRequestedAt=Date.now();order.expiresAt=Date.now()+60000;
t.captureDataChanges();assert.equal(order.dataTrace.length,2);
assert(order.dataTrace.at(-1).changes.some(c=>c.table==='gateway_payment'&&c.field==='Payment Amount'&&c.to===1060));
persist();order.status='paid';order.paidAt=Date.now();t.state.customerToken='demo';t.captureDataChanges();
assert.equal(order.dataTrace.at(-1).label,'تأیید پرداخت');assert.equal(order.dataTrace.at(-1).actor,'مسافر');
persist();order.ref='DEMO-TICKET';order.issuedAt=Date.now();t.state.customerToken='';t.captureDataChanges();
assert.equal(order.dataTrace.at(-1).label,'ثبت صدور');
persist();order.refunds=[{id:'DEMO-REFUND',stage:'review',createdAt:Date.now()}];t.captureDataChanges();
assert.equal(order.dataTrace.at(-1).label,'به‌روزرسانی کنسلی / بازپرداخت');
persist();order.refunds[0].stage='done';order.refunds[0].sourceRefund={refund_amount:500};t.captureDataChanges();
assert.equal(t.dataSnapshot(order).bus_ticket.refund_amount,500);
persist();order.settled=true;t.captureDataChanges();assert.equal(order.dataTrace.at(-1).label,'به‌روزرسانی تسویه');
const snapshot=t.dataSnapshot(order);
assert.equal(snapshot.bus_ticket.Channel,'Bus In-Store');
assert.equal(snapshot.operations['Acquisition Source'],'CRM');
assert.equal(snapshot.operations['Branch ID'],'DEMO-THR-01');
// A pre-existing order receives a baseline, never a fabricated sequence of past actions.
const legacy=JSON.parse(JSON.stringify(order));delete legacy.dataTrace;
t.state.orders=[legacy];persist();t.captureDataChanges();
assert.equal(legacy.dataTrace.length,1);assert.equal(legacy.dataTrace[0].baseline,true);
console.log('PASS: JS syntax, public-data boundary, CSV schema/quoting, sales metadata, change-only audit, payment/issuance/refund/settlement events and legacy baseline.');
