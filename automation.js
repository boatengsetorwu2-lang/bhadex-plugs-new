const express = require("express");

module.exports = function createAutomationRouter({ pool, requireAdmin }) {
  const router = express.Router();
  const clean = (value, max = 500) => String(value ?? "").trim().slice(0, max);
  const triggerTypes = new Set(["payment_confirmed", "order_created", "delivery_completed", "manual_test"]);
  const conditionTypes = new Set(["always", "order_is_paid", "amount_at_least", "product_matches"]);
  const actionTypes = new Set(["admin_notification_preview", "delivery_task_preview", "supplier_task_preview", "customer_message_preview"]);
  const validStep = step => {
    if (!step || !["trigger", "condition", "action"].includes(step.type)) return false;
    if (step.type === "trigger") return triggerTypes.has(step.kind);
    if (step.type === "condition") return conditionTypes.has(step.kind);
    return actionTypes.has(step.kind);
  };
  const normalizeSteps = value => {
    if (!Array.isArray(value) || value.length < 1 || value.length > 20) return null;
    const steps = value.map((step, index) => ({
      id: clean(step?.id, 40) || `step-${index + 1}`,
      type: step?.type,
      kind: step?.kind,
      label: clean(step?.label, 100),
      value: clean(step?.value, 120)
    }));
    if (steps.some(step => !validStep(step))) return null;
    if (steps[0].type !== "trigger" || steps.slice(1).some(step => step.type === "trigger")) return null;
    return steps;
  };

  router.get("/admin/workflows", requireAdmin, async (_req, res) => {
    try {
      const result = await pool.query(`
        SELECT w.id,w.name,w.description,w.status,w.steps,w.created_at,w.updated_at,
          (SELECT COUNT(*)::int FROM automation_workflow_runs r WHERE r.workflow_id=w.id) AS run_count,
          (SELECT MAX(r.created_at) FROM automation_workflow_runs r WHERE r.workflow_id=w.id) AS last_run_at
        FROM automation_workflows w ORDER BY w.updated_at DESC,w.id DESC
      `);
      res.json({ workflows: result.rows, executionMode: "SIMULATION_ONLY" });
    } catch (error) {
      console.error("Automation list error:", error.message);
      res.status(500).json({ error: "Unable to load automation workflows." });
    }
  });

  router.post("/admin/workflows", requireAdmin, async (req, res) => {
    try {
      const name = clean(req.body?.name, 120);
      const description = clean(req.body?.description, 500);
      const steps = normalizeSteps(req.body?.steps);
      if (name.length < 2 || !steps) return res.status(400).json({ error: "Enter a workflow name and valid steps. A workflow must start with one trigger." });
      const result = await pool.query(`
        INSERT INTO automation_workflows(name,description,steps,created_by)
        VALUES($1,$2,$3::jsonb,$4)
        RETURNING id,name,description,status,steps,created_at,updated_at
      `, [name, description, JSON.stringify(steps), clean(req.session?.adminUsername || "Admin", 100)]);
      res.status(201).json({ workflow: result.rows[0] });
    } catch (error) {
      console.error("Automation create error:", error.message);
      res.status(500).json({ error: "Unable to save workflow." });
    }
  });

  router.put("/admin/workflows/:id", requireAdmin, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const name = clean(req.body?.name, 120);
      const description = clean(req.body?.description, 500);
      const status = req.body?.status;
      const steps = normalizeSteps(req.body?.steps);
      if (!Number.isSafeInteger(id) || id < 1 || name.length < 2 || !steps || !["DRAFT","PAUSED"].includes(status)) {
        return res.status(400).json({ error: "Check the workflow name, status and steps." });
      }
      const result = await pool.query(`
        UPDATE automation_workflows SET name=$2,description=$3,status=$4,steps=$5::jsonb,updated_at=NOW()
        WHERE id=$1 RETURNING id,name,description,status,steps,created_at,updated_at
      `, [id,name,description,status,JSON.stringify(steps)]);
      if (!result.rowCount) return res.status(404).json({ error: "Workflow not found." });
      res.json({ workflow: result.rows[0] });
    } catch (error) {
      console.error("Automation update error:", error.message);
      res.status(500).json({ error: "Unable to update workflow." });
    }
  });

  router.delete("/admin/workflows/:id", requireAdmin, async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isSafeInteger(id) || id < 1) return res.status(400).json({ error: "Invalid workflow." });
      const result = await pool.query("DELETE FROM automation_workflows WHERE id=$1 RETURNING id", [id]);
      if (!result.rowCount) return res.status(404).json({ error: "Workflow not found." });
      res.json({ success: true });
    } catch (error) {
      console.error("Automation delete error:", error.message);
      res.status(500).json({ error: "Unable to delete workflow." });
    }
  });

  router.post("/admin/workflows/:id/simulate", requireAdmin, async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isSafeInteger(id) || id < 1) return res.status(400).json({ error: "Invalid workflow." });
      const found = await pool.query("SELECT id,name,steps,status FROM automation_workflows WHERE id=$1", [id]);
      if (!found.rowCount) return res.status(404).json({ error: "Workflow not found." });
      const workflow = found.rows[0];
      const context = {
        payment_status: clean(req.body?.paymentStatus || "PAID", 20).toUpperCase(),
        amount: Math.max(0, Number(req.body?.amount) || 100),
        product: clean(req.body?.product || "Sample product", 100),
        order_reference: "SIMULATION-ONLY"
      };
      const steps = Array.isArray(workflow.steps) ? workflow.steps : [];
      const log = [];
      let blocked = false;
      for (const step of steps) {
        if (step.type === "trigger") {
          log.push({ step: step.label || step.kind, type: step.type, result: "Matched simulated trigger", detail: `Trigger: ${step.kind.replaceAll("_"," ")}` });
        } else if (step.type === "condition") {
          let passed = true;
          if (step.kind === "order_is_paid") passed = context.payment_status === "PAID";
          if (step.kind === "amount_at_least") passed = context.amount >= (Number(step.value) || 0);
          if (step.kind === "product_matches") passed = !step.value || context.product.toLowerCase().includes(step.value.toLowerCase());
          log.push({ step: step.label || step.kind, type: step.type, result: passed ? "Condition passed" : "Condition blocked the workflow", detail: step.kind.replaceAll("_"," ") });
          if (!passed) { blocked = true; break; }
        } else {
          const previews = {
            admin_notification_preview: "Would prepare an admin notification. Nothing was sent.",
            delivery_task_preview: "Would prepare a delivery task. No order was changed.",
            supplier_task_preview: "Would prepare a supplier task. No supplier was contacted.",
            customer_message_preview: "Would prepare a customer message. Nothing was sent."
          };
          log.push({ step: step.label || step.kind, type: step.type, result: "Preview only", detail: previews[step.kind] });
        }
      }
      const outcome = blocked ? "BLOCKED" : "COMPLETED";
      const saved = await pool.query(`
        INSERT INTO automation_workflow_runs(workflow_id,outcome,input_context,execution_log)
        VALUES($1,$2,$3::jsonb,$4::jsonb)
        RETURNING id,created_at
      `, [id,outcome,JSON.stringify(context),JSON.stringify(log)]);
      res.json({ run: saved.rows[0], outcome, mode: "SIMULATION_ONLY", context, log,
        safety: "Simulation only. No emails, messages, supplier requests, payments or order changes were performed." });
    } catch (error) {
      console.error("Automation simulation error:", error.message);
      res.status(500).json({ error: "Unable to simulate this workflow." });
    }
  });

  router.get("/admin/workflows/:id/runs", requireAdmin, async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isSafeInteger(id) || id < 1) return res.status(400).json({ error: "Invalid workflow." });
      const result = await pool.query(`
        SELECT id,outcome,input_context,execution_log,created_at
        FROM automation_workflow_runs WHERE workflow_id=$1 ORDER BY created_at DESC LIMIT 50
      `, [id]);
      res.json({ runs: result.rows });
    } catch (error) {
      console.error("Automation history error:", error.message);
      res.status(500).json({ error: "Unable to load workflow history." });
    }
  });

  return router;
};
