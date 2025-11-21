// backend/services/contload.service.js
const { Cont, ExportItem, ContLoadHistory, sequelize } = require('../models');
const { NotFoundError } = require('../utils/errors');

class ContLoadService {
  /**
   * Load scanned items into a cont (atomic)
   * @param {number|string} contId
   * @param {Array<{ name: string, quantity: number }>} items
   * @returns {Promise<Array>} updated export items (plain objects)
   */
  async loadToCont(contId, items) {
    // validate cont
    const cont = await Cont.findByPk(contId);
    if (!cont) throw new NotFoundError('CONT_NOT_FOUND');

    if (!Array.isArray(items) || items.length === 0) return [];

    const t = await sequelize.transaction();
    try {
      const updated = [];

      // loop through items (sequentially to keep logic simple)
      for (const it of items) {
        const name = String(it.name || '').trim();
        const qtySent = Number(it.quantity) || 0;

        if (!name) {
          await t.rollback();
          throw new Error('INVALID_ITEM_NAME');
        }
        if (qtySent <= 0) {
          // ignore non-positive shipments
          continue;
        }

        // find and lock the row for update
        const exportItem = await ExportItem.findOne({
          where: { contId: Number(contId), model: name },
          transaction: t,
          lock: t.LOCK.UPDATE
        });

        if (!exportItem) {
          await t.rollback();
          throw new NotFoundError(`EXPORTITEM_NOT_FOUND:${name}`);
        }

        const currentLoaded = Number(exportItem.loaded || 0);
        const totalQty = Number(exportItem.quantity || 0);

        // compute how much will actually be added (don't exceed total)
        const spaceLeft = Math.max(0, totalQty - currentLoaded);
        const delta = Math.min(qtySent, spaceLeft);
        // if nothing can be added (already full) we still may want to record nothing (skip history)
        let newLoaded = currentLoaded + delta;
        if (newLoaded > totalQty) newLoaded = totalQty;

        const newRemaining = Math.max(0, totalQty - newLoaded);

        // status transitions:
        // pending -> rising when loaded > 0
        // any -> success when remaining === 0
        let newStatus = exportItem.status;
        if (newRemaining === 0) newStatus = 'success';
        else if (exportItem.status === 'pending' && newLoaded > 0) newStatus = 'rising';

        // Update export item
        await exportItem.update({
          loaded: newLoaded,
          remaining: newRemaining,
          status: newStatus
        }, { transaction: t });

        // If we actually added something, create a history record
        if (delta > 0) {
          // compute times = max(times) + 1 for this contId + model
          const maxTimesRow = await ContLoadHistory.findOne({
            where: { contId: Number(contId), model: name },
            attributes: [[sequelize.fn('MAX', sequelize.col('times')), 'maxTimes']],
            transaction: t,
            raw: true,
          });
          const prevMax = (maxTimesRow && Number(maxTimesRow.maxTimes)) || 0;
          const newTimes = prevMax + 1;

          await ContLoadHistory.create({
            model: name,
            quantity: delta,
            times: newTimes,
            contId: Number(contId)
          }, { transaction: t });
        }

        // reload to get updated timestamps
        await exportItem.reload({ transaction: t });

        // push plain object (sanitize)
        updated.push({
          id: exportItem.id,
          model: exportItem.model,
          quantity: exportItem.quantity,
          loaded: exportItem.loaded,
          remaining: exportItem.remaining,
          status: exportItem.status,
          contId: exportItem.contId,
          createdAt: exportItem.createdAt,
          updatedAt: exportItem.updatedAt
        });
      }

      await t.commit();
      return updated;
    } catch (err) {
      try { await t.rollback(); } catch (e) { /* ignore */ }
      throw err;
    }
  }

  /**
   * Check items before loading: returns per-item availability and overage info.
   * @param {number|string} contId
   * @param {Array<{ name: string, quantity: number }>} items
   * @returns {Promise<Array>} [{ name, requested, available, status, overBy }]
   */
  async checkLoad(contId, items) {
    // validate cont exists
    const cont = await Cont.findByPk(contId);
    if (!cont) throw new NotFoundError('CONT_NOT_FOUND');

    if (!Array.isArray(items) || items.length === 0) return [];

    // We'll not lock or start transaction — readonly checks only.
    const results = [];

    for (const it of items) {
      const name = String(it.name || '').trim();
      const qtyReq = Number(it.quantity) || 0;

      if (!name) {
        results.push({
          name: null,
          requested: qtyReq,
          available: 0,
          status: 'invalid_name',
          overBy: qtyReq
        });
        continue;
      }

      if (qtyReq <= 0) {
        results.push({
          name,
          requested: qtyReq,
          available: 0,
          status: 'invalid_quantity',
          overBy: qtyReq
        });
        continue;
      }

      const exportItem = await ExportItem.findOne({
        where: { contId: Number(contId), model: name },
        attributes: ['id', 'model', 'quantity', 'loaded', 'remaining', 'status', 'contId']
      });

      if (!exportItem) {
        results.push({
          name,
          requested: qtyReq,
          available: 0,
          status: 'missing',
          message: 'EXPORTITEM_NOT_FOUND'
        });
        continue;
      }

      const totalQty = Number(exportItem.quantity || 0);
      const currentLoaded = Number(exportItem.loaded || 0);
      const available = Math.max(0, totalQty - currentLoaded);

      if (available === 0) {
        results.push({
          name,
          requested: qtyReq,
          available,
          status: 'full', // already full, cannot accept more
          overBy: Math.max(0, qtyReq)
        });
        continue;
      }

      if (qtyReq <= available) {
        results.push({
          name,
          requested: qtyReq,
          available,
          status: 'ok',
          overBy: 0
        });
      } else {
        results.push({
          name,
          requested: qtyReq,
          available,
          status: 'over',
          overBy: qtyReq - available
        });
      }
    }

    return results;
  }


  // lịch sử lên cnt
   /**
   * Get cont load history with pagination/filter
   * @param {number|string} contId
   * @param {object} opts { page = 1, limit = 20, model, sortBy = 'createdAt', order = 'DESC' }
   * @returns {Promise<{rows: Array, meta: {page, limit, total}}>}
   */
  async getHistory(contId, opts = {}) {
    const cont = await Cont.findByPk(contId);
    if (!cont) throw new NotFoundError('CONT_NOT_FOUND');

    const page = Math.max(1, Number(opts.page) || 1);
    const limit = Math.min(200, Math.max(1, Number(opts.limit) || 20));
    const offset = (page - 1) * limit;

    const where = { contId: Number(contId) };
    if (opts.model) {
      // case-insensitive match
      where.model = opts.model;
    }

    const sortBy = opts.sortBy || 'createdAt';
    const order = (opts.order || 'DESC').toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const { count, rows } = await ContLoadHistory.findAndCountAll({
      where,
      order: [[sortBy, order]],
      limit,
      offset,
      raw: false,
    });

    // return plain objects
    const plainRows = rows.map(r => ({
      id: r.id,
      model: r.model,
      quantity: r.quantity,
      times: r.times,
      contId: r.contId,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    }));

    return {
      rows: plainRows,
      meta: {
        page,
        limit,
        total: count
      }
    };
  }
}




module.exports = new ContLoadService();
