export default (sequelize, DataTypes) => sequelize.define('students', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  school_id: { type: DataTypes.UUID, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  class: { type: DataTypes.STRING },
  roll: { type: DataTypes.INTEGER },
  dob: { type: DataTypes.DATEONLY },
  blood_group: { type: DataTypes.STRING },
  photo_path: { type: DataTypes.STRING },
  student_code: { type: DataTypes.STRING, unique: true }
}, { timestamps: true, underscored: true });
