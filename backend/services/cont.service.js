const { Cont, ExportItem } = require('../models');
const { NotFoundError } = require('../utils/errors');

class ContService {
  async getAll() {
    return await Cont.findAll({ order: [['id', 'ASC']] });
  }

  async getById(id) {
    const cont = await Cont.findByPk(id, {
      include: [
        {
          model: ExportItem,
          as: 'exportItems'
        }
      ]
    });
    if (!cont) throw new NotFoundError('CONT_NOT_FOUND');
    return cont;
  }

  async create(data) {
    const created = await Cont.create({
      name: data.name,
      status: data.status
    });
    return created;
  }

  async update(id, data) {
    const cont = await Cont.findByPk(id);
    if (!cont) throw new NotFoundError('CONT_NOT_FOUND');

    const updates = {};
    if (data.name !== undefined) updates.name = data.name;
    if (data.status !== undefined) updates.status = data.status;

    await cont.update(updates);
    return cont;
  }

  // New: update only status
  async updateStatus(id, status) {
    const cont = await Cont.findByPk(id);
    if (!cont) throw new NotFoundError('CONT_NOT_FOUND');

    // only update status field
    await cont.update({ status });
    return cont;
  }

  async delete(id) {
    const cont = await Cont.findByPk(id);
    if (!cont) throw new NotFoundError('CONT_NOT_FOUND');
    await cont.destroy();
    return true;
  }
}

module.exports = new ContService();
