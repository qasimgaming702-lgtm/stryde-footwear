import React, { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import { api, formatMoney } from '../../api/client';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    api.get('/admin/customers').then((d) => setCustomers(d.customers || [])).catch(console.error);
  }, []);

  return (
    <AdminLayout title="Customers" subtitle={`${customers.length} registered buyers from orders`}>
      <div className="admin-card p-0 overflow-hidden">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Phone</th>
                <th>Location</th>
                <th>Orders</th>
                <th>Lifetime Spent</th>
                <th>Last Order</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div className="fw-bold text-white small">{c.fullName}</div>
                    <div className="text-secondary" style={{ fontSize: '0.72rem' }}>{c.email}</div>
                  </td>
                  <td className="small text-secondary">{c.phone}</td>
                  <td className="small">{c.city}, {c.postalCode}</td>
                  <td className="small fw-bold">{c.orderCount}</td>
                  <td className="small fw-bold text-lime">{formatMoney(c.totalSpent)}</td>
                  <td className="small text-secondary">{c.lastOrderAt ? new Date(c.lastOrderAt).toLocaleDateString() : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
