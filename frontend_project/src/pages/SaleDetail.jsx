import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';

export default function SaleDetail() {
  const { id } = useParams();
  const [sale, setSale] = useState(null);

  useEffect(() => {
    api.sales.get(id).then(setSale).catch(console.error);
  }, [id]);

  if (!sale) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <Link to="/sales" className="p-2 rounded-xl hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-600">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Sale Details</h1>
          <p className="text-gray-500 mt-1">{sale.saleNumber}</p>
        </div>
        <span className="ml-auto inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-indigo-50 text-indigo-700">
          {sale.saleNumber}
        </span>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Customer</p>
            <div className="flex items-center gap-2 mt-1.5">
              <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-sm font-bold">
                {sale.customer ? `${sale.customer.firstName[0]}${sale.customer.lastName[0]}` : 'NA'}
              </div>
              <div>
                <p className="font-semibold text-gray-900">{sale.customer ? `${sale.customer.firstName} ${sale.customer.lastName}` : 'N/A'}</p>
                {sale.customer?.telephone && <p className="text-xs text-gray-400">{sale.customer.telephone}</p>}
              </div>
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Date</p>
            <p className="font-semibold text-gray-900 mt-1.5">{new Date(sale.saleDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Amount</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">${sale.totalAmount.toFixed(2)}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h4 className="font-semibold text-gray-900">Items ({sale.items.length})</h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50/80">
                <th className="px-6 py-3.5 text-left font-semibold text-gray-600">#</th>
                <th className="px-6 py-3.5 text-left font-semibold text-gray-600">Product</th>
                <th className="px-6 py-3.5 text-right font-semibold text-gray-600">Unit Price</th>
                <th className="px-6 py-3.5 text-right font-semibold text-gray-600">Qty</th>
                <th className="px-6 py-3.5 text-right font-semibold text-gray-600">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {sale.items.map((item, i) => (
                <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4 text-gray-400">{i + 1}</td>
                  <td className="px-6 py-4 font-medium text-gray-900">{item.product?.productName || 'N/A'}</td>
                  <td className="px-6 py-4 text-right text-gray-500">${item.unitPrice.toFixed(2)}</td>
                  <td className="px-6 py-4 text-right text-gray-900">{item.quantity}</td>
                  <td className="px-6 py-4 text-right font-semibold text-gray-900">${(item.unitPrice * item.quantity).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-gray-50/80 font-semibold">
                <td colSpan={4} className="px-6 py-4 text-right text-gray-600">Total</td>
                <td className="px-6 py-4 text-right text-gray-900">${sale.totalAmount.toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Link to="/sales" className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-800 font-medium text-sm">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          Back to Sales
        </Link>
      </div>
    </div>
  );
}
