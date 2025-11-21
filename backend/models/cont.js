'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Cont extends Model {
    static associate(models) {
      // 1 Cont có nhiều ExportItems
      Cont.hasMany(models.ExportItem, {
        foreignKey: 'contId',
        as: 'exportItems',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      });
    }
  }

  Cont.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: true
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'pending'
    }
  }, {
    sequelize,
    modelName: 'Cont',
    tableName: 'Conts',
    timestamps: true
  });

  return Cont;
};
