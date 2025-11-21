// src/services/exportitem.service.js
const { ExportItem, Cont } = require('../models');
const { NotFoundError } = require('../utils/errors');

class ExportItemService {
  async getAll() {
    return await ExportItem.findAll({ order: [['id', 'ASC']] });
  }

  async getById(id) {
    const item = await ExportItem.findByPk(id);
    if (!item) throw new NotFoundError('EXPORTITEM_NOT_FOUND');
    return item;
  }

  async getByContId(contId) {
    return await ExportItem.findAll({
      where: { contId },
      order: [['id', 'ASC']]
    });
  }

async create(data) {
  // validate cont exists
  const cont = await Cont.findByPk(data.contId);
  if (!cont) throw new NotFoundError('CONT_NOT_FOUND');

  const quantity = Number(data.quantity) || 0;

  // loaded: nếu null / undefined / "" → mặc định = 0
  let loaded = data.loaded;
  if (loaded === undefined || loaded === null || loaded === "") {
    loaded = 0;
  }
  loaded = Number(loaded);

  // remaining luôn auto tính
  const remaining = Math.max(0, quantity - loaded);

  const created = await ExportItem.create({
    model: data.model,
    quantity,
    loaded,
    remaining,
    status: data.status,
    contId: data.contId
  });

  return created;
}


  async update(id, data) {
    const item = await ExportItem.findByPk(id);
    if (!item) throw new NotFoundError('EXPORTITEM_NOT_FOUND');

    const updates = {};
    if (data.model !== undefined) updates.model = data.model;
    if (data.quantity !== undefined) updates.quantity = data.quantity;
    if (data.loaded !== undefined) updates.loaded = data.loaded;
    if (data.remaining !== undefined) updates.remaining = data.remaining;
    if (data.status !== undefined) updates.status = data.status;
    if (data.contId !== undefined) {
      // validate cont exists
      const cont = await Cont.findByPk(data.contId);
      if (!cont) throw new NotFoundError('CONT_NOT_FOUND');
      updates.contId = data.contId;
    }

    // if loaded or quantity changed, auto recompute remaining when loaded provided
    if ((updates.loaded !== undefined || updates.quantity !== undefined) && updates.loaded !== undefined) {
      const qty = updates.quantity !== undefined ? updates.quantity : item.quantity;
      updates.remaining = Math.max(0, qty - updates.loaded);
    }

    await item.update(updates);
    return item;
  }

  async delete(id) {
    const item = await ExportItem.findByPk(id);
    if (!item) throw new NotFoundError('EXPORTITEM_NOT_FOUND');
    await item.destroy();
    return true;
  }
}

module.exports = new ExportItemService();
