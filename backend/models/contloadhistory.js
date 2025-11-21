// models/contloadhistory.js
"use strict";
const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class ContLoadHistory extends Model {
    static associate(models) {
      // Mỗi lịch sử thuộc về 1 cont
      ContLoadHistory.belongsTo(models.Cont, {
        foreignKey: "contId",
        as: "cont",
      });
    }
  }

  ContLoadHistory.init(
    {
      model: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      times: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
      contId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: "ContLoadHistory",
      tableName: "ContLoadHistories",
    }
  );

  return ContLoadHistory;
};
