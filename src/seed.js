import dotenv from 'dotenv';
dotenv.config();
import bcrypt from 'bcryptjs';
import { sequelize } from './lib/db.js';
import { School, User, Plan } from './models/index.js';

async function seed(){
  await sequelize.sync({ alter: true });
  // create sample plan
  await Plan.findOrCreate({ where: { name: 'Free' }, defaults: { price_in_paise: 0, interval: 'monthly' }});
  // create sample school
  const [school] = await School.findOrCreate({ where: { email: 'demo@school.com' }, defaults: { name: 'Demo School', email: 'demo@school.com' }});
  // create super admin
  const saPass = await bcrypt.hash('supersecret', 10);
  await User.findOrCreate({ where: { email: 'admin@system.com' }, defaults: { name: 'System Admin', email: 'admin@system.com', password: saPass, role: 'super_admin' }});
  // create school admin
  const sa2 = await bcrypt.hash('schoolpass', 10);
  await User.findOrCreate({ where: { email: 'principal@demo.com' }, defaults: { name: 'Principal', email: 'principal@demo.com', password: sa2, role: 'school_admin', school_id: school.id }});
  // create staff
  const st = await bcrypt.hash('staffpass', 10);
  await User.findOrCreate({ where: { email: 'staff@demo.com' }, defaults: { name: 'Staff', email: 'staff@demo.com', password: st, role: 'staff', school_id: school.id }});
  console.log('Seeding done. Default users: admin@system.com(supersecret), principal@demo.com(schoolpass), staff@demo.com(staffpass)');
  process.exit(0);
}

seed().catch(e=>{ console.error(e); process.exit(1); });
