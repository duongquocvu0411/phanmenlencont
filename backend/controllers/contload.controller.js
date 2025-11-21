// backend/controllers/contload.controller.js
const ContLoadService = require('../services/contload.service');
const { ValidationError } = require('../utils/errors');

const sendSuccess = (res, data, status = 200) => res.status(status).json({ success: true, data });
const sendFail = (res, message = 'SERVER_ERROR', status = 500) => res.status(status).json({ success: false, message });

class ContLoadController {

// GET /api/conts/:id/history
  async getHistory(req, res, next) {
    try {
      const contId = req.params.id;
      const { page, limit, model, sortBy, order } = req.query;

      const result = await ContLoadService.getHistory(contId, { page, limit, model, sortBy, order });

      return res.json({
        success: true,
        data: result.rows,
        meta: result.meta
      });
    } catch (err) {
      next(err);
    }
  }


  /**
   * POST /api/conts/:id/load
   * body: { items: [{ name: string, quantity: number }, ...] }
   */
  async loadToCont(req, res) {
    const contId = req.params.id;
    const { items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      throw new ValidationError('INVALID_ITEMS');
    }

    // validate each item
    for (const it of items) {
      if (!it || typeof it.name !== 'string' || !it.name.trim()) {
        throw new ValidationError('INVALID_ITEM_NAME');
      }
      if (it.quantity === undefined || Number.isNaN(Number(it.quantity)) || Number(it.quantity) <= 0) {
        throw new ValidationError('INVALID_ITEM_QUANTITY');
      }
    }

    const updated = await ContLoadService.loadToCont(contId, items);
    return sendSuccess(res, updated);
  }

   /**
   * POST /api/conts/:id/check
   * body: { items: [{ name, quantity }, ...] }
   * returns array of check results per item
   */
  async check(req, res) {
    const contId = req.params.id;
    const { items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      throw new ValidationError('INVALID_ITEMS');
    }

    // basic validation
    for (const it of items) {
      if (!it || typeof it.name !== 'string' || !it.name.trim()) {
        throw new ValidationError('INVALID_ITEM_NAME');
      }
      if (it.quantity === undefined || Number.isNaN(Number(it.quantity)) || Number(it.quantity) <= 0) {
        throw new ValidationError('INVALID_ITEM_QUANTITY');
      }
    }

    const result = await ContLoadService.checkLoad(contId, items);
    return sendSuccess(res, result);
  }
}


module.exports = new ContLoadController();
