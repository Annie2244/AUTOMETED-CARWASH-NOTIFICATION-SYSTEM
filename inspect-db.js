const db = require('./src/js/db');
console.log(Object.keys(db).sort());
console.log(typeof db.listCustomers, typeof db.listServices, typeof db.listPayments, typeof db.listBookings);
