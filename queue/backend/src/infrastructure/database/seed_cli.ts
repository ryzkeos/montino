const command = process.argv[2];

if (command === 'reset') {
  const { reset_database } = await import('./reset_database.js');
  reset_database(process.argv.includes('--force'));
} else if (command === 'admin') {
  const { seed_admin } = await import('./seed_admin.js');
  const admin = await seed_admin();
  console.log(`admin ${admin.created ? 'created' : 'updated'}: ${admin.name}`);
  console.log(`log in with ${admin.email} (or ${admin.username}) and the password ${admin.password}`);
} else if (command === 'info') {
  const { seed_info } = await import('./seed_info.js');
  await seed_info();
} else {
  console.error('use one of: admin, info, reset');
  process.exitCode = 1;
}
