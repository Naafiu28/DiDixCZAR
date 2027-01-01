# Security

Please report a security problem privately, through **Security > Report a vulnerability** on this repository, and not in a public issue.

- Prices, delivery and stock are worked out on the server. Totals sent by the browser are ignored.
- Every SQL statement uses parameters, and an order and its stock change are one transaction.
- `/api/orders` (reading) and `/api/store` (writing) need the password in `ADMIN_TOKEN`. Without one of 12 characters or more they stay switched off.
- Customers' names, phones and addresses are in the `orders` table. Keep `DATABASE_URL` out of Git and give the database its own password.
