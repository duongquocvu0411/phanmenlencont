const ContService = require('../services/cont.service');
const ContDTO = require('../interfaces/cont.interface');
const { ValidationError } = require('../utils/errors');

const sendSuccess = (res, data, status = 200) => res.status(status).json({ success: true, data });
const sendFail = (res, message = 'SERVER_ERROR', status = 500) => res.status(status).json({ success: false, message });

class ContController {
  async getAll(req, res) {
    const items = await ContService.getAll();
    const data = items.map(i => new ContDTO(i));
    return sendSuccess(res, data);
  }

  async getById(req, res) {
    const item = await ContService.getById(req.params.id);
    return sendSuccess(res, new ContDTO(item));
  }

  async create(req, res) {
    const { name, status } = req.body;
    if (name !== undefined && typeof name !== 'string') throw new ValidationError('INVALID_NAME');
    const created = await ContService.create({ name, status });
    return sendSuccess(res, new ContDTO(created), 201);
  }

  async update(req, res) {
    const updated = await ContService.update(req.params.id, req.body);
    return sendSuccess(res, new ContDTO(updated));
  }

  async remove(req, res) {
    await ContService.delete(req.params.id);
    return sendSuccess(res, { message: 'DELETED' });
  }

  // New: updateStatus controller
  async updateStatus(req, res) {
    const { status } = req.body;
    // basic validation: require status to be string (or null/undefined allowed?)
    if (status !== undefined && typeof status !== 'string') {
      throw new ValidationError('INVALID_STATUS');
    }

    const updated = await ContService.updateStatus(req.params.id, status);
    return sendSuccess(res, new ContDTO(updated));
  }
}

module.exports = new ContController();
