// Lógica de negocio de presupuestos, deudas y pagos.
// No depende de Deno ni de Google: recibe un cliente de hojas (`gs`) y por eso se puede probar en Node.
//
// gs = {
//   ensure():            crea las hojas y los encabezados si faltan
//   readAll(sheet):      [{ _row, ...campos }]
//   append(sheet, obj):  agrega una fila
//   update(sheet,row,obj): reemplaza una fila
// }

export const SHEETS = {
  Presupuestos: [
    "id", "number", "client", "date", "validUntil", "status", "lang", "description",
    "items", "subtotalService", "subtotalMaterial", "subtotalAdditional", "discount",
    "total", "notes", "debtId", "createdAt", "updatedAt",
  ],
  Deudas: [
    "id", "client", "concept", "refType", "refId", "refNumber", "createdDate", "dueDate",
    "total", "paid", "balance", "status", "createdAt", "updatedAt",
  ],
  Pagos: [
    "id", "debtId", "client", "date", "serviceDate", "amount", "method", "receiptNo", "notes",
    "service", "work", "description", "lang", "createdAt",
  ],
};

const MONEY = {
  Presupuestos: ["subtotalService", "subtotalMaterial", "subtotalAdditional", "discount", "total"],
  Deudas: ["total", "paid", "balance"],
  Pagos: ["amount"],
};

export const ESTIMATE_STATUS = ["pending", "sent", "approved", "rejected"];
export const PAYMENT_METHODS = ["cash", "zelle", "check", "card", "transfer", "other"];

const ID_RE = /^[A-Za-z0-9_-]{6,80}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_MONEY = 10_000_000;

export class HttpError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

// ---------- utilidades ----------
export const cents = (n) => Math.round(Number(n) * 100);
export const dollars = (c) => Math.round(c) / 100;

export function todayNY(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(now);
}

export function addDays(iso, days) {
  const d = new Date(iso + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function str(value, max, field, required = false) {
  const s = String(value ?? "").trim();
  if (required && !s) throw new HttpError(`Falta el campo: ${field}.`);
  if (s.length > max) throw new HttpError(`El campo ${field} es demasiado largo.`);
  return s;
}

function dateStr(value, field, required = true) {
  const s = String(value ?? "").trim();
  if (!s && !required) return "";
  if (!DATE_RE.test(s) || Number.isNaN(Date.parse(s + "T12:00:00Z"))) {
    throw new HttpError(`Fecha no válida en ${field}.`);
  }
  return s;
}

function money(value, field, { min = 0, allowZero = true } = {}) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < min || n > MAX_MONEY) throw new HttpError(`Importe no válido en ${field}.`);
  if (!allowZero && n === 0) throw new HttpError(`El importe de ${field} debe ser mayor que cero.`);
  return dollars(cents(n));
}

function id(value, field = "id") {
  const s = String(value ?? "").trim();
  if (!ID_RE.test(s)) throw new HttpError(`Identificador no válido (${field}).`);
  return s;
}

// ---------- conversión fila <-> objeto ----------
function normalizeRow(sheet, raw) {
  const out = { _row: raw._row };
  for (const col of SHEETS[sheet]) {
    const v = raw[col];
    out[col] = MONEY[sheet].includes(col) ? (Number(v) || 0) : (v === undefined || v === null ? "" : String(v));
  }
  return out;
}

async function load(gs, sheet) {
  const rows = await gs.readAll(sheet);
  return rows.filter((r) => String(r.id ?? "").trim() !== "").map((r) => normalizeRow(sheet, r));
}

function strip(row) {
  const { _row, ...rest } = row;
  return rest;
}

// ---------- cálculos ----------
export function debtStatus(totalC, paidC) {
  const balance = totalC - paidC;
  if (totalC > 0 && balance <= 0) return "paid";
  if (paidC > 0) return "partial";
  return "pending";
}

export function deriveDebt(debt, payments, today) {
  const paidC = payments
    .filter((p) => p.debtId === debt.id)
    .reduce((sum, p) => sum + cents(p.amount), 0);
  const totalC = cents(debt.total);
  const balanceC = Math.max(0, totalC - paidC);
  const status = debtStatus(totalC, paidC);
  return {
    ...debt,
    paid: dollars(paidC),
    balance: dollars(balanceC),
    status,
    overdue: balanceC > 0 && Boolean(debt.dueDate) && debt.dueDate < today,
  };
}

export function deriveEstimate(est, today) {
  const open = est.status === "pending" || est.status === "sent";
  return { ...est, expired: open && Boolean(est.validUntil) && est.validUntil < today };
}

function parseItems(items) {
  if (!Array.isArray(items) || items.length === 0 || items.length > 100) {
    throw new HttpError("El presupuesto necesita al menos un concepto.");
  }
  const clean = items.map((it, i) => {
    const category = ["service", "material", "additional"].includes(it.category) ? it.category : "service";
    const name = str(it.name, 180, `concepto ${i + 1}`, true);
    const quantity = money(it.quantity, `cantidad ${i + 1}`, { allowZero: false });
    const price = money(it.price, `precio ${i + 1}`);
    // unidad de medida: ft² (pies cuadrados) o unidad. Servicio: siempre ft². Material: ft² o unidad. Adicional: siempre unidad.
    const unit = category === "service" || (category === "material" && it.unit === "ft2") ? "ft2" : "unit";
    return { category, name, unit, quantity, price, total: dollars(Math.round(quantity * 100) * cents(price) / 100) };
  });
  return clean;
}

function sumCategory(items, category) {
  return items.filter((i) => i.category === category).reduce((s, i) => s + cents(i.total), 0);
}

// ---------- fábrica ----------
export function createCore(gs, { now = () => new Date() } = {}) {
  let lock = Promise.resolve();
  const exclusive = (fn) => {
    const run = lock.then(fn, fn);
    lock = run.catch(() => {});
    return run;
  };

  async function snapshot() {
    await gs.ensure();
    const [estimates, debts, payments] = await Promise.all([
      load(gs, "Presupuestos"), load(gs, "Deudas"), load(gs, "Pagos"),
    ]);
    return { estimates, debts, payments };
  }

  const actions = {
    // Lectura: los saldos se recalculan siempre desde los pagos.
    async list() {
      const today = todayNY(now());
      const { estimates, debts, payments } = await snapshot();
      return {
        today,
        syncedAt: now().toISOString(),
        estimates: estimates.map((e) => strip(deriveEstimate(e, today))),
        debts: debts.map((d) => strip(deriveDebt(d, payments, today))),
        payments: payments.map(strip),
      };
    },

    async saveEstimate(p) {
      const today = todayNY(now());
      const eid = id(p.id);
      const items = parseItems(p.items);
      const discount = money(p.discount ?? 0, "descuento");
      const sService = sumCategory(items, "service");
      const sMaterial = sumCategory(items, "material");
      const sAdditional = sumCategory(items, "additional");
      const subtotalC = sService + sMaterial + sAdditional;
      if (cents(discount) > subtotalC) throw new HttpError("El descuento no puede superar el subtotal.");
      const totalC = subtotalC - cents(discount);

      const record = {
        id: eid,
        number: str(p.number, 60, "número de presupuesto", true),
        client: str(p.client, 120, "cliente", true),
        date: dateStr(p.date, "fecha"),
        validUntil: dateStr(p.validUntil, "válido hasta", false),
        lang: p.lang === "es" ? "es" : "en",
        description: str(p.description, 4000, "descripción", true),
        items: JSON.stringify(items),
        subtotalService: dollars(sService),
        subtotalMaterial: dollars(sMaterial),
        subtotalAdditional: dollars(sAdditional),
        discount,
        total: dollars(totalC),
        notes: str(p.notes, 4000, "observaciones"),
      };

      return exclusive(async () => {
        const { estimates } = await snapshot();
        if (estimates.some((e) => e.number === record.number && e.id !== eid)) {
          throw new HttpError("Ya existe un presupuesto con ese número.", 409);
        }
        const current = estimates.find((e) => e.id === eid);
        const stamp = now().toISOString();
        if (current) {
          if (current.debtId) throw new HttpError("Este presupuesto ya generó una cuenta por cobrar y no se puede modificar.", 409);
          const status = ESTIMATE_STATUS.includes(p.status) ? p.status : current.status;
          const next = { ...record, status, debtId: "", createdAt: current.createdAt, updatedAt: stamp };
          await gs.update("Presupuestos", current._row, next);
          return { estimate: deriveEstimate(next, today) };
        }
        const status = ESTIMATE_STATUS.includes(p.status) ? p.status : "pending";
        const next = { ...record, status, debtId: "", createdAt: stamp, updatedAt: stamp };
        await gs.append("Presupuestos", next);
        return { estimate: deriveEstimate(next, today) };
      });
    },

    async setEstimateStatus(p) {
      const eid = id(p.id);
      if (!ESTIMATE_STATUS.includes(p.status)) throw new HttpError("Estado no válido.");
      const today = todayNY(now());
      return exclusive(async () => {
        const { estimates } = await snapshot();
        const cur = estimates.find((e) => e.id === eid);
        if (!cur) throw new HttpError("Presupuesto no encontrado.", 404);
        if (cur.debtId) throw new HttpError("El presupuesto ya generó una cuenta por cobrar; su estado no se puede cambiar.", 409);
        const next = { ...strip(cur), status: p.status, updatedAt: now().toISOString() };
        await gs.update("Presupuestos", cur._row, next);
        return { estimate: deriveEstimate(next, today) };
      });
    },

    async createDebtFromEstimate(p) {
      const eid = id(p.estimateId, "estimateId");
      const today = todayNY(now());
      return exclusive(async () => {
        const { estimates, debts, payments } = await snapshot();
        const est = estimates.find((e) => e.id === eid);
        if (!est) throw new HttpError("Presupuesto no encontrado.", 404);
        if (est.status !== "approved") throw new HttpError("Solo se puede generar la cuenta por cobrar de un presupuesto aprobado.", 409);
        const debtId = "D-" + eid;
        const existing = debts.find((d) => d.id === debtId);
        if (existing) {
          return { debt: deriveDebt(strip(existing), payments, today), existing: true };
        }
        if (est.total <= 0) throw new HttpError("El presupuesto tiene un total de cero.");
        const dueDate = p.dueDate ? dateStr(p.dueDate, "vencimiento") : addDays(today, 30);
        const stamp = now().toISOString();
        const debt = {
          id: debtId, client: est.client, concept: str(p.concept, 300, "concepto") || est.description.slice(0, 200),
          refType: "estimate", refId: est.id, refNumber: est.number,
          createdDate: today, dueDate, total: est.total, paid: 0, balance: est.total,
          status: "pending", createdAt: stamp, updatedAt: stamp,
        };
        await gs.append("Deudas", debt);
        await gs.update("Presupuestos", est._row, { ...strip(est), debtId, updatedAt: stamp });
        return { debt: deriveDebt(debt, payments, today), existing: false };
      });
    },

    async saveDebt(p) {
      const did = id(p.id);
      const today = todayNY(now());
      const total = money(p.total, "valor total", { allowZero: false });
      const dueDate = dateStr(p.dueDate, "vencimiento");
      const createdDate = dateStr(p.createdDate || today, "fecha de registro");
      return exclusive(async () => {
        const { debts, payments } = await snapshot();
        const cur = debts.find((d) => d.id === did);
        const stamp = now().toISOString();
        if (cur) {
          const view = deriveDebt(strip(cur), payments, today);
          const linked = cur.refType === "estimate";
          const newTotal = linked ? cur.total : total;
          if (cents(newTotal) < cents(view.paid)) throw new HttpError("El total no puede ser menor que lo ya pagado.", 409);
          const next = {
            ...strip(cur),
            client: linked ? cur.client : str(p.client, 120, "cliente", true),
            concept: str(p.concept, 300, "concepto", true),
            refNumber: linked ? cur.refNumber : str(p.refNumber, 80, "referencia"),
            createdDate, dueDate, total: newTotal, updatedAt: stamp,
          };
          await gs.update("Deudas", cur._row, next);
          return { debt: deriveDebt(next, payments, today) };
        }
        const debt = {
          id: did, client: str(p.client, 120, "cliente", true), concept: str(p.concept, 300, "concepto", true),
          refType: "manual", refId: "", refNumber: str(p.refNumber, 80, "referencia"),
          createdDate, dueDate, total, paid: 0, balance: total, status: "pending",
          createdAt: stamp, updatedAt: stamp,
        };
        await gs.append("Deudas", debt);
        return { debt: deriveDebt(debt, payments, today) };
      });
    },

    async recordPayment(p) {
      const pid = id(p.id);
      const today = todayNY(now());
      const amount = money(p.amount, "valor recibido", { allowZero: false });
      const date = dateStr(p.date, "fecha de pago");
      const method = PAYMENT_METHODS.includes(p.method) ? p.method : null;
      if (!method) throw new HttpError("Método de pago no válido.");
      const debtId = String(p.debtId ?? "").trim();

      return exclusive(async () => {
        const { debts, payments } = await snapshot();

        // Idempotencia: el mismo id de pago nunca se registra dos veces.
        const dup = payments.find((x) => x.id === pid);
        if (dup) {
          const d = debts.find((x) => x.id === dup.debtId);
          return { payment: strip(dup), debt: d ? deriveDebt(strip(d), payments, today) : null, duplicate: true };
        }

        let debt = null;
        let client = str(p.client, 120, "cliente");
        if (debtId) {
          debt = debts.find((d) => d.id === debtId);
          if (!debt) throw new HttpError("La deuda seleccionada no existe.", 404);
          const view = deriveDebt(strip(debt), payments, today);
          if (cents(amount) > cents(view.balance)) {
            throw new HttpError(`El pago ($${amount.toFixed(2)}) supera el saldo pendiente ($${view.balance.toFixed(2)}).`, 409);
          }
          client = debt.client;
        }
        if (!client) throw new HttpError("Falta el campo: cliente.");

        // Número de comprobante: único.
        let receiptNo = str(p.receiptNo, 40, "número de comprobante");
        const used = new Set(payments.map((x) => x.receiptNo));
        if (!receiptNo || used.has(receiptNo)) {
          const year = date.slice(0, 4);
          const prefix = `R-${year}-`;
          const max = payments.reduce((m, x) => {
            const mt = x.receiptNo.startsWith(prefix) ? Number(x.receiptNo.slice(prefix.length)) : 0;
            return Number.isFinite(mt) && mt > m ? mt : m;
          }, 0);
          receiptNo = prefix + String(max + 1).padStart(4, "0");
        }

        const payment = {
          id: pid, debtId, client, date,
          serviceDate: p.serviceDate ? dateStr(p.serviceDate, "fecha del servicio") : date,
          amount, method, receiptNo,
          notes: str(p.notes, 1000, "observaciones"),
          service: str(p.service, 160, "servicio"),
          work: str(p.work, 4000, "trabajo realizado"),
          description: str(p.description, 4000, "descripción"),
          lang: p.lang === "es" ? "es" : "en",
          createdAt: now().toISOString(),
        };
        await gs.append("Pagos", payment);

        let debtView = null;
        if (debt) {
          const all = [...payments, payment];
          debtView = deriveDebt(strip(debt), all, today);
          await gs.update("Deudas", debt._row, {
            ...strip(debt), paid: debtView.paid, balance: debtView.balance, status: debtView.status,
            updatedAt: now().toISOString(),
          });
        }
        return { payment, debt: debtView, duplicate: false };
      });
    },
  };

  return {
    SHEETS,
    async run(action, payload) {
      const fn = actions[action];
      if (!fn) throw new HttpError("Acción no válida.", 400);
      return fn(payload || {});
    },
  };
}
