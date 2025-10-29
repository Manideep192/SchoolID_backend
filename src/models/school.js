export default (sequelize, DataTypes) => sequelize.define('schools', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  address: { type: DataTypes.TEXT },
  logo: { type: DataTypes.STRING },
  theme_key: { type: DataTypes.STRING },
  payment_status: { type: DataTypes.STRING, defaultValue: 'free' }
}, { timestamps: true, underscored: true });
