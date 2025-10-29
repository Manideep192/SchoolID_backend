export default (sequelize, DataTypes) => sequelize.define('subscriptions', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  school_id: { type: DataTypes.UUID },
  plan_id: { type: DataTypes.INTEGER },
  status: { type: DataTypes.STRING }
}, { timestamps: true, underscored: true });
