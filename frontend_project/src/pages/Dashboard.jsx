import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    Promise.all([
      api.customers.list(),
      api.products.list(),
      api.sales.list()
    ]).then(([customers, products, sales]) => {
      const revenue = sales.reduce((s, x) => s + x.totalAmount, 0);
      setData({
        customers: customers.length,
        products: products.length,
        sales: sales.length,
        revenue,
        recentSales: sales.slice(0, 5)
      });
    });
  }, []);

  if (!data) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
    </div>
  );

  const cards = [
    { label: 'Total Customers', value: data.customers, color: 'from-indigo-500 to-indigo-600', icon: (
      <svg className="w-8 h-8 text-indigo-100" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
    ), link: '/customers' },
    { label: 'Total Products', value: data.products, color: 'from-emerald-500 to-emerald-600', icon: (
      <svg className="w-8 h-8 text-emerald-100" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
    ), link: '/products' },
    { label: 'Total Sales', value: data.sales, color: 'from-cyan-500 to-cyan-600', icon: (
      <svg className="w-8 h-8 text-cyan-100" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z" /></svg>
    ), link: '/sales' },
    { label: 'Total Revenue', value: `$${data.revenue.toFixed(2)}`, color: 'from-amber-500 to-amber-600', icon: (
      <svg className="w-8 h-8 text-amber-100" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
    ), link: null }
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Overview of your sale records</p>
        </div>
        <Link to="/sales/new" className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-all shadow-md hover:shadow-lg">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
          New Sale
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map(c => (
          <div key={c.label} className={`bg-gradient-to-br ${c.color} rounded-2xl p-6 text-white shadow-lg hover:shadow-xl transition-all duration-200 hover:-translate-y-0.5`}>
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-white/15 backdrop-blur">
                {c.icon}
              </div>
              {c.link && (
                <Link to={c.link} className="text-white/70 hover:text-white transition-colors">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                </Link>
              )}
            </div>
            <p className="text-3xl font-bold">{c.value}</p>
            <p className="text-sm text-white/80 mt-1">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Recent Sales</h3>
          <Link to="/sales" className="text-sm font-medium text-indigo-600 hover:text-indigo-800 transition-colors">View all</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50/80">
                <th className="px-6 py-3.5 text-left font-semibold text-gray-600">Sale #</th>
                <th className="px-6 py-3.5 text-left font-semibold text-gray-600">Customer</th>
                <th className="px-6 py-3.5 text-left font-semibold text-gray-600">Date</th>
                <th className="px-6 py-3.5 text-left font-semibold text-gray-600">Total</th>
                <th className="px-6 py-3.5 text-right font-semibold text-gray-600"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data.recentSales.map(s => (
                <tr key={s._id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900">{s.saleNumber}</td>
                  <td className="px-6 py-4 text-gray-600">{s.customer ? `${s.customer.firstName} ${s.customer.lastName}` : 'N/A'}</td>
                  <td className="px-6 py-4 text-gray-500">{new Date(s.saleDate).toLocaleDateString()}</td>
                  <td className="px-6 py-4 font-semibold text-gray-900">${s.totalAmount.toFixed(2)}</td>
                  <td className="px-6 py-4 text-right">
                    <Link to={`/sales/${s._id}`} className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-medium text-sm">
                      View <span>&rarr;</span>
                    </Link>
                  </td>
                </tr>
              ))}
              {data.recentSales.length === 0 && (
                <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-400">No sales recorded yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
