export default (sequelize, DataTypes) => sequelize.define('templates', {
  key: { type: DataTypes.STRING, primaryKey: true },
  name: { type: DataTypes.STRING },
  side: { type: DataTypes.ENUM('front','back'), defaultValue: 'front' },
  content_json: { type: DataTypes.JSON }
}, { timestamps: true, underscored: true });
