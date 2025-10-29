export default (sequelize, DataTypes) => sequelize.define('audit_logs', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  school_id: { type: DataTypes.UUID },
  user_id: { type: DataTypes.UUID },
  action: { type: DataTypes.STRING },
  details: { type: DataTypes.JSON }
}, { timestamps: true, underscored: true });
