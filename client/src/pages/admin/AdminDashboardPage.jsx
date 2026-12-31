import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { DollarSign, ShoppingCart, Package, Users, Clock, AlertTriangle, ArrowUpRight } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { api, formatMoney } from '../../api/client';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/analytics')
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const kpis = data?.kpis || {};

  return (
    <AdminLayout
      title="Dashboard Overview"
      subtitle="Live figures calculated directly from SQLite records"
      actions={
        <Link to="/admin/products" className="btn-stryde btn-lime btn-sm-stryde">
          Manage Products
        </Link>
      }
    >
      {loading ? (
        <div className="text-secondary py-5 text-center">Loading live analytics...</div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="admin-kpi-grid">
            <div className="admin-kpi-card highlight">
              <div className="d-flex justify-content-between align-items-center">
                <span className="admin-kpi-label">Total Sales</span>
                <DollarSign size={17} />
              </div>
              <div className="admin-kpi-value">{formatMoney(kpis.totalSales)}</div>
            </div>
            <div className="admin-kpi-card">
              <div className="d-flex justify-content-between align-items-center">
                <span className="admin-kpi-label">Total Orders</span>
                <ShoppingCart size={17} color="#D9FF43" />
              </div>
              <div className="admin-kpi-value">{kpis.totalOrders}</div>
            </div>
            <div className="admin-kpi-card">
              <div className="d-flex justify-content-between align-items-center">
                <span className="admin-kpi-label">Total Products</span>
                <Package size={17} color="#D9FF43" />
              </div>
              <div className="admin-kpi-value">{kpis.totalProducts}</div>
            </div>
            <div className="admin-kpi-card">
              <div className="d-flex justify-content-between align-items-center">
                <span className="admin-kpi-label">Customers</span>
                <Users size={17} color="#D9FF43" />
              </div>
              <div className="admin-kpi-value">{kpis.totalCustomers}</div>
            </div>
            <div className="admin-kpi-card">
              <div className="d-flex justify-content-between align-items-center">
                <span className="admin-kpi-label">Pending Orders</span>
                <Clock size={17} color="#FACC15" />
              </div>
              <div className="admin-kpi-value">{kpis.pendingOrders}</div>
            </div>
            <div className="admin-kpi-card">
              <div className="d-flex justify-content-between align-items-center">
                <span className="admin-kpi-label">Low Stock SKUs</span>
                <AlertTriangle size={17} color="#F87171" />
              </div>
              <div className="admin-kpi-value">{kpis.lowStock}</div>
            </div>
          </div>

          {/* Charts */}
          <div className="row g-4 mb-4">
            <div className="col-xl-7">
              <div className="admin-card h-100">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div>
                    <div className="admin-kpi-label">Revenue Analytics</div>
                    <h3 className="h6 text-white fw-bold mb-0 mt-1">Monthly Sales Performance</h3>
                  </div>
                </div>
                <div style={{ width: '100%', height: 280 }}>
                  <ResponsiveContainer>
                    <AreaChart data={data.revenueByMonth || []}>
                      <defs>
                        <linearGradient id="limeGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#D9FF43" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#D9FF43" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                      <XAxis dataKey="month" stroke="#888" fontSize={12} />
                      <YAxis stroke="#888" fontSize={12} />
                      <Tooltip
                        contentStyle={{ background: '#111', border: '1px solid #333', color: '#fff' }}
                        formatter={(v) => [formatMoney(v), 'Revenue']}
                      />
                      <Area type="monotone" dataKey="revenue" stroke="#D9FF43" strokeWidth={2.5} fill="url(#limeGrad)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="col-xl-5">
              <div className="admin-card h-100">
                <div className="admin-kpi-label">Category Breakdown</div>
                <h3 className="h6 text-white fw-bold mb-3 mt-1">Sales by Footwear Category</h3>
                <div style={{ width: '100%', height: 280 }}>
                  <ResponsiveContainer>
                    <BarChart data={(data.salesByCategory || []).slice(0, 6)} layout="vertical" margin={{ left: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                      <XAxis type="number" stroke="#888" fontSize={11} />
                      <YAxis type="category" dataKey="category" stroke="#aaa" fontSize={11} width={115} />
                      <Tooltip
                        contentStyle={{ background: '#111', border: '1px solid #333', color: '#fff' }}
                        formatter={(v) => [formatMoney(v), 'Revenue']}
                      />
                      <Bar dataKey="revenue" fill="#D9FF43" radius={[0, 3, 3, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Orders & Best Sellers */}
          <div className="row g-4 mb-4">
            <div className="col-xl-8">
              <div className="admin-card">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h3 className="h6 text-white fw-bold text-uppercase mb-0">Recent Orders</h3>
                  <Link to="/admin/orders" className="small text-lime d-inline-flex align-items-center gap-1">
                    View All <ArrowUpRight size={13} />
                  </Link>
                </div>
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>City</th>
                        <th>Total</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(data.recentOrders || []).map((o) => (
                        <tr key={o.id}>
                          <td className="fw-bold text-lime">{o.orderNumber}</td>
                          <td>{o.customerName}</td>
                          <td className="text-secondary">{o.city}</td>
                          <td className="fw-bold">{formatMoney(o.grandTotal)}</td>
                          <td><span className={`status-pill status-${o.status.toLowerCase()}`}>{o.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="col-xl-4">
              <div className="admin-card h-100">
                <h3 className="h6 text-white fw-bold text-uppercase mb-3">Best-Selling Shoes</h3>
                <div className="d-flex flex-column gap-3">
                  {(data.bestSellingShoes || []).map((s) => (
                    <div key={s.name} className="d-flex align-items-center gap-3 pb-2 border-bottom border-secondary border-opacity-25">
                      <img src={s.image || '/images/hero-sneaker.jpg'} alt={s.name} style={{ width: 46, height: 46, objectFit: 'cover' }} />
                      <div className="flex-grow-1 min-w-0">
                        <div className="small fw-bold text-white text-truncate">{s.name}</div>
                        <div className="text-secondary" style={{ fontSize: '0.72rem' }}>{s.unitsSold} pairs sold</div>
                      </div>
                      <div className="small fw-bold text-lime">{formatMoney(s.revenue)}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Inventory Alerts */}
          <div className="admin-card">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3 className="h6 text-white fw-bold text-uppercase mb-0 d-inline-flex align-items-center gap-2">
                <AlertTriangle size={16} color="#F87171" /> Low Stock &amp; Out-of-Stock Size Alerts
              </h3>
              <Link to="/admin/inventory" className="small text-lime">Open Inventory Manager</Link>
            </div>
            <div className="row g-2">
              {(data.inventoryAlerts || []).map((a) => (
                <div key={`${a.productId}-${a.sizeUk}`} className="col-md-4 col-lg-3">
                  <div className="p-2 px-3 d-flex justify-content-between align-items-center" style={{ background: '#0F0F0F', border: '1px solid rgba(248,113,113,0.28)' }}>
                    <div className="min-w-0 me-2">
                      <div className="small fw-bold text-truncate text-white">{a.name}</div>
                      <div className="text-secondary" style={{ fontSize: '0.7rem' }}>UK {a.sizeUk} · {a.sku}</div>
                    </div>
                    <span className={`badge ${a.stockQty === 0 ? 'bg-danger' : 'bg-warning text-dark'} rounded-0`}>
                      {a.stockQty === 0 ? 'OUT' : `${a.stockQty} left`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  );
}
