// src/controllers/exportitem.controller.js
const ExportItemService = require('../services/exportitem.service');
const ExportItemDTO = require('../interfaces/exportitem.interface');
const { ValidationError } = require('../utils/errors');

const sendSuccess = (res, data, status = 200) => res.status(status).json({ success: true, data });
const sendFail = (res, message = 'SERVER_ERROR', status = 500) => res.status(status).json({ success: false, message });

class ExportItemController {
  async getAll(req, res) {
    const items = await ExportItemService.getAll();
    const data = items.map(i => new ExportItemDTO(i));
    return sendSuccess(res, data);
  }

  async getById(req, res) {
    const item = await ExportItemService.getById(req.params.id);
    return sendSuccess(res, new ExportItemDTO(item));
  }

  async getByContId(req, res) {
    const { contId } = req.params;
    const items = await ExportItemService.getByContId(contId);
    const data = items.map(i => new ExportItemDTO(i));
    return sendSuccess(res, data);
  }

  async create(req, res) {
    const { model, quantity, loaded, remaining, status, contId } = req.body;

    if (!model || typeof model !== 'string') throw new ValidationError('INVALID_MODEL');
    if (quantity === undefined || Number.isNaN(Number(quantity))) throw new ValidationError('INVALID_QUANTITY');
    if (contId === undefined || Number.isNaN(Number(contId))) throw new ValidationError('INVALID_CONTID');
    if (loaded !== undefined && (typeof loaded !== 'number' && !Number.isInteger(Number(loaded)))) throw new ValidationError('INVALID_LOADED');

    const created = await ExportItemService.create({
      model,
      quantity: Number(quantity),
      loaded: loaded !== undefined ? Number(loaded) : undefined,
      remaining,
      status,
      contId: Number(contId)
    });

    return sendSuccess(res, new ExportItemDTO(created), 201);
  }

  async update(req, res) {
    const updated = await ExportItemService.update(req.params.id, req.body);
    return sendSuccess(res, new ExportItemDTO(updated));
  }

  async remove(req, res) {
    await ExportItemService.delete(req.params.id);
    return sendSuccess(res, { message: 'DELETED' });
  }
}

module.exports = new ExportItemController();
