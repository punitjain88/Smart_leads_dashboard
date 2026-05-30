import { connectDatabase } from '../config/database';
import { User } from '../models/User';
import { Lead } from '../models/Lead';

const seed = async (): Promise<void> => {
  await connectDatabase();

  await User.deleteMany({});
  await Lead.deleteMany({});

  const admin = await User.create({
    name: 'Admin User',
    email: 'admin@smartleads.com',
    password: 'admin123',
    role: 'admin',
  });

  const sales = await User.create({
    name: 'Sales User',
    email: 'sales@smartleads.com',
    password: 'sales123',
    role: 'sales',
  });

  const sampleLeads = [
    { name: 'Rahul Sharma', email: 'rahul@example.com', status: 'Qualified' as const, source: 'Instagram' as const },
    { name: 'Priya Patel', email: 'priya@example.com', status: 'New' as const, source: 'Website' as const },
    { name: 'Amit Kumar', email: 'amit@example.com', status: 'Contacted' as const, source: 'Referral' as const },
    { name: 'Sneha Gupta', email: 'sneha@example.com', status: 'Lost' as const, source: 'Website' as const },
    { name: 'Vikram Singh', email: 'vikram@example.com', status: 'Qualified' as const, source: 'Instagram' as const },
    { name: 'Ananya Reddy', email: 'ananya@example.com', status: 'New' as const, source: 'Referral' as const },
    { name: 'Rohan Mehta', email: 'rohan@example.com', status: 'Contacted' as const, source: 'Website' as const },
    { name: 'Kavya Nair', email: 'kavya@example.com', status: 'Qualified' as const, source: 'Instagram' as const },
    { name: 'Arjun Desai', email: 'arjun@example.com', status: 'New' as const, source: 'Website' as const },
    { name: 'Meera Joshi', email: 'meera@example.com', status: 'Contacted' as const, source: 'Referral' as const },
    { name: 'Rahul Verma', email: 'rahul.verma@example.com', status: 'Qualified' as const, source: 'Instagram' as const },
    { name: 'Deepak Rao', email: 'deepak@example.com', status: 'Lost' as const, source: 'Website' as const },
  ];

  for (const leadData of sampleLeads) {
    await Lead.create({
      ...leadData,
      createdBy: Math.random() > 0.5 ? admin._id : sales._id,
    });
  }

  console.log('Database seeded successfully');
  console.log('Admin: admin@smartleads.com / admin123');
  console.log('Sales: sales@smartleads.com / sales123');
  process.exit(0);
};

seed().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});
