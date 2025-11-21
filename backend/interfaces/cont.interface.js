// interfaces/cont.interface.js
class ContDTO {
  constructor(model) {
    if (!model) return null;
    // model có thể là instance Sequelize hoặc plain object
    this.id = model.id;
    this.name = model.name;
    this.status = model.status;
    this.createdAt = model.createdAt;
    this.updatedAt = model.updatedAt;

  if (model.exportItems && Array.isArray(model.exportItems)) {
      this.exportItems = model.exportItems.map(item => ({
        id: item.id,
        model: item.model,
        quantity: item.quantity,
        loaded: item.loaded,
        remaining: item.remaining,
        status: item.status,
      }));
    } else {
      this.exportItems = [];
    }
  }
}

module.exports = ContDTO;
