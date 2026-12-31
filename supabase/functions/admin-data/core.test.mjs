import assert from "node:assert/strict";
import { createCore, SHEETS } from "./core.js";

// Hoja simulada en memoria: guarda lo mismo que guardaría Google Sheets (valores crudos).
function mockSheets() {
  const data = { Presupuestos: [], Deudas: [], Pagos: [] };
  return {
    data,
    async ensure() {},
    async readAll(sheet) { return data[sheet].map((r, i) => ({ ...r, _row: i + 2 })); },
    async append(sheet, obj) {
      const row = {};
      for (const c of SHEETS[sheet]) row[c] = obj[c] ?? "";
      data[sheet].push(row);
    },
    async update(sheet, rowNumber, obj) {
      const row = {};
      for (const c of SHEETS[sheet]) row[c] = obj[c] ?? "";
      data[sheet][rowNumber - 2] = row;
    },
  };
}

const gs = mockSheets();
const clock = { t: new Date("2026-12-30T15:00:00Z") };
const core = createCore(gs, { now: () => clock.t });
const run = (a, p) => core.run(a, p);
const rejects = async (fn, re) => assert.rejects(fn, (e) => re.test(e.message));

let pass = 0;
const ok = (name) => { pass++; console.log("  ✓", name); };

// 1) Presupuesto: Total = servicio + materiales + adicionales − descuento
const est = {
  id: "E-test0001", number: "P-001", client: "Ana Pérez", date: "2026-12-30", validUntil: "2027-01-30",
  lang: "es", description: "Pulido de piso", notes: "50% al iniciar",
  discount: 20,
  items: [
    { category: "service", name: "Lijado y barnizado", quantity: 400, price: 1.25 },   // 500
    { category: "material", name: "Barniz", quantity: 2, price: 60 },                    // 120
    { category: "additional", name: "Traslado", quantity: 1, price: 30 },               // 30
  ],
};
let r = await run("saveEstimate", est);
assert.equal(r.estimate.subtotalService, 500);
assert.equal(r.estimate.subtotalMaterial, 120);
assert.equal(r.estimate.subtotalAdditional, 30);
assert.equal(r.estimate.total, 630);
assert.equal(r.estimate.status, "pending");
ok("total = servicio + materiales + adicionales − descuento (500+120+30−20 = 630)");
{
  const its = JSON.parse(r.estimate.items);
  assert.deepEqual(its.map((i) => i.unit), ["ft2", "unit", "unit"]);
  const core2 = createCore(mockSheets(), { now: () => clock.t });
  const r2 = await core2.run("saveEstimate", { ...est, id: "E-testunit", number: "P-UNIT", items: [
    { category: "material", name: "Piso", unit: "ft2", quantity: 400, price: 3.5 },
    { category: "service", name: "Instalación", unit: "unit", quantity: 400, price: 1.25 },
    { category: "additional", name: "Traslado", unit: "ft2", quantity: 1, price: 30 },
  ] });
  assert.deepEqual(JSON.parse(r2.estimate.items).map((i) => i.unit), ["ft2", "ft2", "unit"]);
  assert.equal(r2.estimate.subtotalMaterial, 1400);
  ok("unidad por concepto: material en ft² o unidad; servicio siempre ft²; adicional siempre unidad");
}

await rejects(() => run("saveEstimate", { ...est, id: "E-test0002" }), /mismo número|Ya existe/);
ok("rechaza número de presupuesto duplicado");

await rejects(() => run("saveEstimate", { ...est, id: "E-test0003", number: "P-002", discount: 9999 }), /descuento/);
ok("descuento mayor al subtotal rechazado");

r = await run("saveEstimate", { ...est, description: "Pulido de piso (editado)" });
assert.equal(gs.data.Presupuestos.length, 1);
assert.equal(r.estimate.description, "Pulido de piso (editado)");
ok("editar no crea una fila nueva");

// 2) Estados y vencimiento
clock.t = new Date("2027-02-15T15:00:00Z");
let l = await run("list");
assert.equal(l.estimates[0].expired, true);
clock.t = new Date("2026-12-30T15:00:00Z");
l = await run("list");
assert.equal(l.estimates[0].expired, false);
ok("presupuesto pendiente pasa a vencido al superar «válido hasta»");

// 3) Deuda solo con presupuesto aprobado, sin duplicados
await rejects(() => run("createDebtFromEstimate", { estimateId: "E-test0001" }), /aprobado/);
ok("no genera deuda si el presupuesto no está aprobado");

await run("setEstimateStatus", { id: "E-test0001", status: "approved" });
let d1 = await run("createDebtFromEstimate", { estimateId: "E-test0001", dueDate: "2027-01-15" });
assert.equal(d1.existing, false);
assert.equal(d1.debt.total, 630);
assert.equal(d1.debt.client, "Ana Pérez");
assert.equal(d1.debt.refNumber, "P-001");
const d2 = await run("createDebtFromEstimate", { estimateId: "E-test0001" });
assert.equal(d2.existing, true);
assert.equal(gs.data.Deudas.length, 1);
ok("la deuda traslada total, cliente y referencia; la segunda llamada no duplica");

await rejects(() => run("setEstimateStatus", { id: "E-test0001", status: "rejected" }), /ya generó/);
await rejects(() => run("saveEstimate", est), /ya generó/);
ok("presupuesto con deuda queda bloqueado");

// 4) Pagos parciales (ejemplo del enunciado: 500, 150, 100 → saldo 250)
await run("saveDebt", { id: "D-manual01", client: "Luis Mora", concept: "Trabajo antiguo", refNumber: "M-1", dueDate: "2027-01-10", total: 500 });
let p1 = await run("recordPayment", { id: "PAY-0001a", debtId: "D-manual01", date: "2026-12-30", amount: 150, method: "zelle", service: "Pulido", work: "x", description: "y" });
assert.equal(p1.debt.paid, 150); assert.equal(p1.debt.balance, 350); assert.equal(p1.debt.status, "partial");
let p2 = await run("recordPayment", { id: "PAY-0002b", debtId: "D-manual01", date: "2026-12-31", amount: 100, method: "cash" });
assert.equal(p2.debt.paid, 250); assert.equal(p2.debt.balance, 250); assert.equal(p2.debt.status, "partial");
ok("deuda 500 − pagos 150 y 100 = saldo 250 (parcial)");

// 5) Idempotencia: mismo pago dos veces
const again = await run("recordPayment", { id: "PAY-0002b", debtId: "D-manual01", date: "2026-12-31", amount: 100, method: "cash" });
assert.equal(again.duplicate, true);
assert.equal(gs.data.Pagos.length, 2);
l = await run("list");
assert.equal(l.debts.find((d) => d.id === "D-manual01").balance, 250);
ok("reenviar el mismo pago (reintento) no duplica ni descuenta dos veces");

// 6) Sobrepago y datos inválidos
await rejects(() => run("recordPayment", { id: "PAY-0003c", debtId: "D-manual01", date: "2027-01-02", amount: 250.01, method: "cash" }), /supera el saldo/);
await rejects(() => run("recordPayment", { id: "PAY-0004d", debtId: "D-manual01", date: "2027-01-02", amount: 0, method: "cash" }), /mayor que cero/);
await rejects(() => run("recordPayment", { id: "PAY-0005e", debtId: "D-manual01", date: "2027-01-02", amount: 10, method: "bitcoin" }), /Método/);
await rejects(() => run("recordPayment", { id: "PAY-0006f", debtId: "D-nope", date: "2027-01-02", amount: 10, method: "cash" }), /no existe/);
assert.equal(gs.data.Pagos.length, 2);
ok("rechaza sobrepago, cero, método inválido y deuda inexistente");

// 7) Pagado solo con saldo cero
let p3 = await run("recordPayment", { id: "PAY-0007g", debtId: "D-manual01", date: "2027-01-02", amount: 249.99, method: "check" });
assert.equal(p3.debt.status, "partial"); assert.equal(p3.debt.balance, 0.01);
let p4 = await run("recordPayment", { id: "PAY-0008h", debtId: "D-manual01", date: "2027-01-02", amount: 0.01, method: "check" });
assert.equal(p4.debt.status, "paid"); assert.equal(p4.debt.balance, 0);
ok("«pagada» solo cuando el saldo es exactamente cero (sin errores de centavos)");

// 8) Comprobantes únicos y consecutivos
const nos = gs.data.Pagos.map((x) => x.receiptNo);
assert.equal(new Set(nos).size, nos.length);
assert.deepEqual(nos.slice(0, 2), ["R-2026-0001", "R-2026-0002"]);
ok("números de comprobante únicos y consecutivos: " + nos.join(", "));

// 9) Pago suelto (sin deuda)
const loose = await run("recordPayment", { id: "PAY-0009i", client: "Cliente Ocasional", date: "2027-01-03", amount: 75, method: "card", service: "Reparación" });
assert.equal(loose.debt, null);
assert.equal(loose.payment.debtId, "");
ok("comprobante sin deuda se registra como pago suelto");

// 10) Vencida: sin pagar y pasada la fecha
clock.t = new Date("2027-02-01T15:00:00Z");
l = await run("list");
const dEst = l.debts.find((d) => d.id === "D-E-test0001");
assert.equal(dEst.overdue, true); assert.equal(dEst.status, "pending");
assert.equal(l.debts.find((d) => d.id === "D-manual01").overdue, false);
ok("deuda con saldo y fecha pasada = vencida; la pagada no");

// 11) Resistencia a manipulación manual de la hoja: saldo se recalcula desde Pagos
gs.data.Deudas.find((d) => d.id === "D-manual01").balance = 9999;
gs.data.Deudas.find((d) => d.id === "D-manual01").status = "pending";
l = await run("list");
assert.equal(l.debts.find((d) => d.id === "D-manual01").balance, 0);
assert.equal(l.debts.find((d) => d.id === "D-manual01").status, "paid");
ok("si alguien edita saldo/estado a mano en la hoja, se recalcula desde los pagos");

// 12) Concurrencia: dos pagos simultáneos no superan el saldo
await run("saveDebt", { id: "D-manual02", client: "Rita", concept: "Prueba", dueDate: "2027-03-01", total: 100 });
const results = await Promise.allSettled([
  run("recordPayment", { id: "PAY-0010j", debtId: "D-manual02", date: "2027-02-01", amount: 70, method: "cash" }),
  run("recordPayment", { id: "PAY-0011k", debtId: "D-manual02", date: "2027-02-01", amount: 70, method: "cash" }),
]);
assert.equal(results.filter((x) => x.status === "fulfilled").length, 1);
l = await run("list");
assert.equal(l.debts.find((d) => d.id === "D-manual02").balance, 30);
ok("dos pagos simultáneos que juntos exceden el saldo: solo uno se acepta");

// 13) Edición de deuda
await rejects(() => run("saveDebt", { id: "D-manual02", client: "Rita", concept: "Prueba", dueDate: "2027-03-01", total: 50 }), /menor que lo ya pagado/);
ok("no deja bajar el total por debajo de lo pagado");

console.log(`\n${pass} pruebas correctas`);
