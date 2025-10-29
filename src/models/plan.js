export default (sequelize, DataTypes) => sequelize.define('plans', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING },
  price_in_paise: { type: DataTypes.INTEGER },
  interval: { type: DataTypes.STRING } // monthly, yearly
}, { timestamps: true, underscored: true });
