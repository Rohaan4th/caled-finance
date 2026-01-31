// app/loans/page.tsx
'use client'

import { useState, useEffect } from 'react';
import { Search, Filter, Download, Eye, RefreshCw, FileText } from 'lucide-react';
import StatusUpdater from '@/components/StatusUpdater';
import { formatCurrency } from '@/utils/currency';

interface Loan {
  _id: string;
  loanId: string;
  borrowerName: string;
  borrowerEmail: string;
  borrowerPhone?: string;
  loanAmount: number;
  interestRate: number;
  loanTerm: number;
  loanType: string;
  status: string;
  applicationDate: string;
  dueDate?: string;
  monthlyPayment?: number;
  employmentStatus?: string;
  monthlyIncome?: number;
  purpose?: string;
  createdAt?: string;
  runningBalance?: number;
  totalPaid?: number;
}

export default function LoansPage() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [exporting, setExporting] = useState(false);

  const fetchLoans = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/loans?limit=100');
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to fetch loans`);
      }
      
      const result = await response.json();
      if (result.success) {
        setLoans(result.data || []);
      } else {
        setError(result.error || 'Failed to load loans');
        setLoans([]);
      }
    } catch (error: any) {
      console.error('Failed to fetch loans:', error);
      setError(error.message || 'Network error');
      setLoans([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoans();
  }, []);

  const filteredLoans = loans.filter(loan => {
    const matchesSearch = 
      (loan.loanId?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (loan.borrowerName?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (loan.borrowerEmail?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (loan.borrowerPhone?.toLowerCase() || '').includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || loan.status === statusFilter;
    const matchesType = typeFilter === 'all' || loan.loanType === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  const exportLoans = async (format: string) => {
    try {
      setExporting(true);
      
      const csvContent = [
        ['Loan ID', 'Borrower', 'Email', 'Phone', 'Amount', 'Type', 'Status', 'Application Date', 'Balance'],
        ...filteredLoans.map(loan => [
          loan.loanId || '',
          loan.borrowerName || '',
          loan.borrowerEmail || '',
          loan.borrowerPhone || '',
          loan.loanAmount?.toString() || '0',
          loan.loanType || '',
          loan.status || '',
          loan.applicationDate ? new Date(loan.applicationDate).toLocaleDateString() : '',
          loan.runningBalance?.toString() || '0'
        ])
      ].map(row => row.join(',')).join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      
      const date = new Date().toISOString().split('T')[0];
      const filename = `loans_${date}.csv`;
      
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      alert(`✅ CSV exported with ${filteredLoans.length} loans!`);
    } catch (error) {
      console.error('Export failed:', error);
      alert('❌ Export failed. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const handleStatusChange = (loanId: string, newStatus: string) => {
    setLoans(prev => prev.map(loan => 
      loan._id === loanId ? { ...loan, status: newStatus } : loan
    ));
  };

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-blue-100 text-blue-800',
    active: 'bg-green-100 text-green-800',
    defaulted: 'bg-red-100 text-red-800',
    rejected: 'bg-gray-100 text-gray-800',
    completed: 'bg-purple-100 text-purple-800',
    overdue: 'bg-orange-100 text-orange-800',
  };

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">All Loans</h1>
          <p className="text-gray-600">Manage and track all loan applications</p>
        </div>
        
        <div className="flex space-x-3 mt-4 lg:mt-0">
          <button 
            onClick={fetchLoans}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all duration-200 disabled:opacity-50"
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
          
          <button 
            onClick={() => exportLoans('csv')}
            disabled={exporting || filteredLoans.length === 0}
            className="flex items-center space-x-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all duration-200 disabled:opacity-50"
          >
            <Download size={18} className={exporting ? 'animate-spin' : ''} />
            <span>{exporting ? 'Exporting...' : 'Export CSV'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FileText className="h-5 w-5 text-red-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error Loading Loans</h3>
              <div className="mt-2 text-sm text-red-700">
                <p>{error}</p>
              </div>
              <div className="mt-4">
                <button
                  type="button"
                  onClick={fetchLoans}
                  className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                >
                  Retry
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search loans by ID, name, email, or phone..."
              className="w-full pl-12 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <div className="flex items-center space-x-4">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="active">Active</option>
              <option value="defaulted">Defaulted</option>
              <option value="rejected">Rejected</option>
              <option value="completed">Completed</option>
              <option value="overdue">Overdue</option>
            </select>
            
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Types</option>
              <option value="personal">Personal</option>
              <option value="business">Business</option>
              <option value="mortgage">Mortgage</option>
              <option value="auto">Auto</option>
              <option value="education">Education</option>
              <option value="group">Group</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <p className="text-sm text-gray-600">Total Loans</p>
          <p className="text-2xl font-bold text-gray-900">{filteredLoans.length}</p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <p className="text-sm text-gray-600">Total Amount</p>
          <p className="text-2xl font-bold text-gray-900">
            {formatCurrency(filteredLoans.reduce((sum, loan) => sum + (loan.loanAmount || 0), 0))}
          </p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <p className="text-sm text-gray-600">Pending</p>
          <p className="text-2xl font-bold text-yellow-600">
            {filteredLoans.filter(l => l.status === 'pending').length}
          </p>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <p className="text-sm text-gray-600">Active</p>
          <p className="text-2xl font-bold text-green-600">
            {filteredLoans.filter(l => l.status === 'active').length}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : filteredLoans.length === 0 ? (
        <div className="text-center py-12 bg-white border border-gray-200 rounded-xl">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
            <FileText size={24} className="text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No loans found</h3>
          <p className="text-gray-600 mb-4">
            {loans.length === 0 ? 'No loans in database. Try importing data.' : 'Try adjusting your search or filter criteria'}
          </p>
          {loans.length === 0 && (
            <button
              onClick={() => window.location.href = '/loans/import'}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Import Loans
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Loan ID</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Borrower</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Application Date</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Balance</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredLoans.map((loan) => (
                  <tr key={loan._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{loan.loanId || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{loan.borrowerName || 'Unknown'}</div>
                      <div className="text-sm text-gray-500">{loan.borrowerEmail || 'No email'}</div>
                      {loan.borrowerPhone && (
                        <div className="text-sm text-gray-500">{loan.borrowerPhone}</div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-gray-900">{formatCurrency(loan.loanAmount || 0)}</div>
                      <div className="text-sm text-gray-500">{loan.interestRate || 0}% interest</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 capitalize">
                        {loan.loanType || 'personal'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[loan.status] || 'bg-gray-100 text-gray-800'}`}>
                        {loan.status ? loan.status.charAt(0).toUpperCase() + loan.status.slice(1) : 'Unknown'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-gray-900">
                        {loan.applicationDate ? new Date(loan.applicationDate).toLocaleDateString() : 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className={`font-bold ${(loan.runningBalance || 0) > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {formatCurrency(loan.runningBalance || loan.loanAmount || 0)}
                      </div>
                      <div className="text-sm text-gray-500">
                        Paid: {formatCurrency(loan.totalPaid || 0)}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => {
                            setSelectedLoan(loan);
                            setShowStatusModal(true);
                          }}
                          className="px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                        >
                          Update Status
                        </button>
                        <button 
                          onClick={() => {
                            window.location.href = `/loans/${loan.loanId}`;
                          }}
                          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye size={18} className="text-gray-600" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showStatusModal && selectedLoan && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">Update Loan Status</h3>
                <button
                  onClick={() => setShowStatusModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-500"
                >
                  ✕
                </button>
              </div>
              
              <div className="mb-6">
                <h4 className="font-medium text-gray-900 mb-2">Loan Details</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Loan ID</p>
                    <p className="font-medium">{selectedLoan.loanId}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Borrower</p>
                    <p className="font-medium">{selectedLoan.borrowerName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Amount</p>
                    <p className="font-medium">{formatCurrency(selectedLoan.loanAmount)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Current Status</p>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${statusColors[selectedLoan.status] || 'bg-gray-100 text-gray-800'}`}>
                      {selectedLoan.status}
                    </span>
                  </div>
                </div>
              </div>
              
              <StatusUpdater
                loanId={selectedLoan.loanId}
                currentStatus={selectedLoan.status}
                onStatusChange={(newStatus) => {
                  handleStatusChange(selectedLoan._id, newStatus);
                  setShowStatusModal(false);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}