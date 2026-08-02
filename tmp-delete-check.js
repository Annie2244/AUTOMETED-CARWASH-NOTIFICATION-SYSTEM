const db = require('./src/js/db');

(async () => {
  try {
    await db.initDatabase();
    const customers = await db.listCustomers();
    console.log('customers', JSON.stringify(customers));
    const id = customers[0] && customers[0].id;
    if (!id) {
      console.log('no customers');
      process.exit(0);
    }
    const deleted = await db.deleteCustomer(id);
    console.log('deleted', JSON.stringify(deleted));
    const remaining = await db.listCustomers();
    console.log('remaining', JSON.stringify(remaining));
  } catch (error) {
    console.error('ERROR', error && error.stack || error);
    process.exit(1);
  }
})();
