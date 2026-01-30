'use client';

import { useState, useEffect } from 'react';
import { Eye, Download, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { formatCurrency } from '@/utils/currency';

interface Repayment {
  _id: string;
  loanId: string;
  borrowerName: string;
  amount: number;
  date: string;
  status: 'pending' | 'verified' | 'rejected';
  receiptUrl: string;
  notes: string;
  uploadedAt: string;
}

const RepaymentList = () => {
  const [repayments, setRepayments] = useState<Repayment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRepayments();
  }, []);

  const fetchRepayments = async () => {
    try {
      const response = await fetch('/api/repayments');
      const data = await response.json();
      if (data.success) {
        setRepayments(data.data);
      }
    } catch (error) {
      console.error('Error fetching repayments:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified':
        return <CheckCircle className="text-emerald-500" size={16} />;
      case 'pending':
        return <Clock className="text-amber-500" size={16} />;
      case 'rejected':
        return <AlertCircle className="text-red-500" size={16} />;
      default:
        return null;
    }
  };

  const handleVerify = async (id: string) => {
    try {
      const response = await fetch(`/api/repayments/${id}/verify`, {
        method: 'POST',
      });
      const data = await response.json();
      if (data.success) {
        fetchRepayments(); // Refresh list
      }
    } catch (error) {
      console.error('Error verifying receipt:', error);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-gray-900">Recent Repayments</h3>
          <p className="text-gray-600 mt-1">Track and manage uploaded receipts</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="py-3 px-4 text-left text-sm font-medium text-gray-700">Loan ID</th>
              <th className="py-3 px-4 text-left text-sm font-medium text-gray-700">Borrower</th>
              <th className="py-3 px-4 text-left text-sm font-medium text-gray-700">Amount</th>
              <th className="py-3 px-4 text-left text-sm font-medium text-gray-700">Date</th>
              <th className="py-3 px-4 text-left text-sm font-medium text-gray-700">Status</th>
              <th className="py-3 px-4 text-left text-sm font-medium text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="py-8 text-center">
                  <div className="flex justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  </div>
                </td>
              </tr>
            ) : repayments.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-gray-500">
                  No repayment records found
                </td>
              </tr>
            ) : (
              repayments.map((repayment) => (
                <tr key={repayment._id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-4 px-4">
                    <span className="font-mono text-sm font-medium">{repayment.loanId}</span>
                  </td>
                  <td className="py-4 px-4">
                    <p className="font-medium">{repayment.borrowerName}</p>
                  </td>
                  <td className="py-4 px-4">
                    <p className="font-bold">{formatCurrency(repayment.amount)}</p>
                  </td>
                  <td className="py-4 px-4">
                    <p className="text-sm">{new Date(repayment.date).toLocaleDateString()}</p>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${repayment.status === 'verified' ? 'bg-emerald-100 text-emerald-700' : repayment.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>
                      {getStatusIcon(repayment.status)}
                      <span className="ml-2 capitalize">{repayment.status}</span>
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center space-x-2">
                      <a
                        href={repayment.receiptUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        title="View Receipt"
                      >
                        <Eye size={18} className="text-gray-600" />
                      </a>
                      <a
                        href={repayment.receiptUrl}
                        download
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        title="Download Receipt"
                      >
                        <Download size={18} className="text-gray-600" />
                      </a>
                      {repayment.status === 'pending' && (
                        <button
                          onClick={() => handleVerify(repayment._id)}
                          className="px-3 py-1 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm"
                        >
                          Verify
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RepaymentList;