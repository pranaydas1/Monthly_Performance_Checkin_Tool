// Hardcoded users (allowed by the assignment). Password for everyone: pass123
const names = ['Aarav','Diya','Rohan','Sneha','Kabir','Meera','Arjun','Ishita','Vikram','Anaya',
  'Rahul','Priya','Aditya','Kavya','Nikhil','Riya','Siddharth','Tara','Yash','Zoya'];

export const USERS = [
  { id: 'm1', username: 'manager', password: 'pass123', name: 'Manager', role: 'manager' },
  ...names.map((n, i) => ({
    id: 'e' + (i + 1), username: n.toLowerCase(), password: 'pass123', name: n, role: 'employee',
  })),
];
