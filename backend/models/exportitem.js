'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class ExportItem extends Model {
    static associate(models) {
      // N ExportItem belongsTo 1 Cont
      ExportItem.belongsTo(models.Cont, {
        foreignKey: 'contId',
        as: 'cont',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      });
    }
  }

  ExportItem.init({
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    model: {
      // tên model hàng (string)
      type: DataTypes.STRING,
      allowNull: false
    },
    quantity: {
      // số lượng yêu cầu / đặt
      type: DataTypes.INTEGER,
      allowNull: false
    },
    loaded: {
      // đã lên (có thể null)
      type: DataTypes.INTEGER,
      allowNull: true
    },
    remaining: {
      // còn lại (có thể null)
      type: DataTypes.INTEGER,
      allowNull: true
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'pending'
    },
    contId: {
      // foreign key tới Conts.id
      type: DataTypes.INTEGER,
      allowNull: false
    }
  }, {
    sequelize,
    modelName: 'ExportItem',
    tableName: 'ExportItems',
    timestamps: true
  });

  return ExportItem;
};
