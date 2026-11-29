const command = process.argv[2];

if (command === 'reset') {
  const { reset_database } = await import('./reset_database.js');
  reset_database(process.argv.includes('--force'));
} else if (command === 'admin') {
  const { seed_admin } = await import('./seed_admin.js');
  const admin = seed_admin();
  console.log(`${admin.created ? 'admin created' : 'admin updated'}: ${admin.full_name}`);
  console.log(`log in with ${admin.email} (or the username ${admin.username}) and the password ${admin.password}`);
} else if (command === 'info') {
  const { seed_info } = await import('./seed_info.js');
  seed_info();
} else {
  console.error('use one of: admin, info, reset');
  process.exitCode = 1;
}
