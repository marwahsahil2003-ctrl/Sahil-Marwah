const express = require("express");
const sheetsService = require("../sheetsService");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const [customers, suppliers, products, orders, quotations, quality, monthly] = await Promise.all([
      sheetsService.listRows("customers"),
      sheetsService.listRows("suppliers"),
      sheetsService.listRows("products"),
      sheetsService.listRows("orders"),
      sheetsService.listRows("quotations"),
      sheetsService.listRows("quality"),
      sheetsService.listRows("monthly"),
    ]);

    const totalSales = customers.reduce((s, c) => s + (c.totalSales || 0), 0);
    const gp = customers.reduce((s, c) => s + (c.gp || 0), 0);
    const totalPurchase = suppliers.reduce((s, sup) => s + (sup.totalPurchase || 0), 0);
    const margin = totalSales ? (gp / totalSales) * 100 : 0;
    const lowStock = products.filter((p) => p.stock < p.min);
    const overdue = customers.filter((c) => c.outstanding > 100000);
    const openOrders = orders.filter((o) => !["Completed", "Cancelled"].includes(o.stage));
    const pendingDispatch = orders.filter((o) => ["Material ready", "Order confirmed", "Purchase order created"].includes(o.stage));
    const pendingQuotes = quotations.filter((q) => ["Sent", "Viewed", "Negotiation", "Awaiting approval"].includes(q.status));
    const failedQuality = quality.filter((q) => q.result === "Fail");

    res.json({
      totalSales,
      totalPurchase,
      grossProfit: gp,
      grossMarginPct: margin,
      lowStock,
      overdueCustomers: overdue,
      openOrderCount: openOrders.length,
      pendingDispatchCount: pendingDispatch.length,
      pendingQuoteCount: pendingQuotes.length,
      failedQuality,
      monthly,
      topCustomersByGP: [...customers].sort((a, b) => (b.gp || 0) - (a.gp || 0)).slice(0, 5),
      topProductsByMargin: [...products].sort((a, b) => (b.margin || 0) - (a.margin || 0)).slice(0, 5),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
