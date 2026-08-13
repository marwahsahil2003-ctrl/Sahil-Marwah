const express = require("express");
const sheetsService = require("../sheetsService");

// Builds a CRUD router for one Google-Sheets-backed entity.
function createEntityRouter(entityKey) {
  const router = express.Router();
  const schema = sheetsService.schemaFor(entityKey);
  const idParam = schema.columns[0];

  router.get("/", async (req, res, next) => {
    try {
      res.json(await sheetsService.listRows(entityKey));
    } catch (err) {
      next(err);
    }
  });

  router.post("/", async (req, res, next) => {
    try {
      res.status(201).json(await sheetsService.createRow(entityKey, req.body || {}));
    } catch (err) {
      next(err);
    }
  });

  router.put(`/:${idParam}`, async (req, res, next) => {
    try {
      res.json(await sheetsService.updateRow(entityKey, req.params[idParam], req.body || {}));
    } catch (err) {
      next(err);
    }
  });

  router.delete(`/:${idParam}`, async (req, res, next) => {
    try {
      await sheetsService.deleteRow(entityKey, req.params[idParam]);
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  });

  return router;
}

module.exports = { createEntityRouter };
