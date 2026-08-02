const fs = require('fs');
const db = require('./src/js/db');
const snapshot = {
  keys: Object.keys(db).sort(),
  types: {
    listCustomers: typeof db.listCustomers,
    listServices: typeof db.listServices,
    listPayments: typeof db.listPayments,
    listBookings: typeof db.listBookings,
    createCustomer: typeof db.createCustomer,
    deleteCustomer: typeof db.deleteCustomer,
    deleteService: typeof db.deleteService,
    deletePayment: typeof db.deletePayment,
    deleteBooking: typeof db.deleteBooking,
  },
};
fs.writeFileSync('debug-db-export.json', JSON.stringify(snapshot, null, 2));
