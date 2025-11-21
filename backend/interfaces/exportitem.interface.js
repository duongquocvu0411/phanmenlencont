// src/interfaces/exportitem.interface.js
class ExportItemDTO {
  constructor(modelInstance) {
    const m = modelInstance;
    this.id = m.id;
    this.model = m.model;
    this.quantity = m.quantity;
    this.loaded = m.loaded;
    this.remaining = m.remaining;
    this.status = m.status;
    this.contId = m.contId;
    this.createdAt = m.createdAt;
    this.updatedAt = m.updatedAt;
  }
}

module.exports = ExportItemDTO;
