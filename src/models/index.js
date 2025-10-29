import { DataTypes } from 'sequelize';
import { sequelize } from '../lib/db.js';
import SchoolModel from './school.js';
import StudentModel from './student.js';
import TemplateModel from './template.js';
import PlanModel from './plan.js';
import SubscriptionModel from './subscription.js';
import AuditLogModel from './audit_log.js';
import UserModel from './user.js';

export const School = SchoolModel(sequelize, DataTypes);
export const Student = StudentModel(sequelize, DataTypes);
export const Template = TemplateModel(sequelize, DataTypes);
export const Plan = PlanModel(sequelize, DataTypes);
export const Subscription = SubscriptionModel(sequelize, DataTypes);
export const AuditLog = AuditLogModel(sequelize, DataTypes);
export const User = UserModel(sequelize, DataTypes);

// Associations
School.hasMany(Student, { foreignKey: 'school_id' });
Student.belongsTo(School, { foreignKey: 'school_id' });

School.hasMany(User, { foreignKey: 'school_id' });
User.belongsTo(School, { foreignKey: 'school_id' });

School.hasMany(Subscription, { foreignKey: 'school_id' });
Subscription.belongsTo(School, { foreignKey: 'school_id' });
