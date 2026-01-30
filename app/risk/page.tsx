// app/risk/page.tsx
'use client'

import { useState } from 'react'
import { AlertCircle, TrendingDown, Shield, BarChart3, Filter, Eye, Download, TrendingUp } from 'lucide-react'
import { formatCurrency } from '@/utils/currency'

const riskAssessments = [
  {
    id: 'RSK-2024-001',
    borrower: 'John Doe',
    loanId: 'LN-2024-001',
    score: 85,
    level: 'low',
    factors: [
      { factor: 'Credit History', score: 90, impact: 'positive' },
      { factor: 'Debt-to-Income', score: 80, impact: 'positive' },
      { factor: 'Employment Stability', score: 85, impact: 'positive' },
    ],
    recommendation: 'Approve',
    amount: 5000000,
    lastUpdated: '2024-01-15',
  },
  {
    id: 'RSK-2024-002',
    borrower: 'Robert Johnson',
    loanId: 'LN-2024-003',
    score: 42,
    level: 'high',
    factors: [
      { factor: 'Credit History', score: 30, impact: 'negative' },
      { factor: 'Debt-to-Income', score: 45, impact: 'negative' },
      { factor: 'Payment History', score: 40, impact: 'negative' },
    ],
    recommendation: 'Reject',
    amount: 7500000,
    lastUpdated: '2023-12-01',
  },
  {
    id: 'RSK-2024-003',
    borrower: 'Jane Smith',
    loanId: 'LN-2024-002',
    score: 65,
    level: 'medium',
    factors: [
      { factor: 'Credit History', score: 70, impact: 'positive' },
      { factor: 'Collateral Value', score: 60, impact: 'neutral' },
      { factor: 'Business Revenue', score: 65, impact: 'neutral' },
    ],
    recommendation: 'Approve with Conditions',
    amount: 10000000,
    lastUpdated: '2024-01-10',
  },
  {
    id: 'RSK-2024-004',
    borrower: 'Michael Chen',
    loanId: 'LN-2024-009',
    score: 78,
    level: 'low',
    factors: [
      { factor: 'Credit History', score: 85, impact: 'positive' },
      { factor: 'Employment Type', score: 75, impact: 'positive' },
      { factor: 'Savings Pattern', score: 70, impact: 'neutral' },
    ],
    recommendation: 'Approve',
    amount: 3500000,
    lastUpdated: '2024-01-19',
  },
]

interface RiskLevelInfo {
  color: string;
  icon: JSX.Element;
}

const riskLevels: Record<string, RiskLevelInfo> = {
  low: { color: 'bg-green-100 text-green-800', icon: <TrendingUp className="text-green-600" /> },
  medium: { color: 'bg-yellow-100 text-yellow-800', icon: <AlertCircle className="text-yellow-600" /> },
  high: { color: 'bg-red-100 text-red-800', icon: <TrendingDown className="text-red-600" /> },
}

export default function RiskAssessmentPage() {
  const [selectedLevel, setSelectedLevel] = useState('all')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const filteredAssessments = riskAssessments.filter(assessment => 
    selectedLevel === 'all' || assessment.level === selectedLevel
  )

  const getScoreColor = (score: number) => {
    if (score >= 70) return 'text-green-600'
    if (score >= 50) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getImpactColor = (impact: string) => {
    switch(impact) {
      case 'positive': return 'text-green-600 bg-green-50'
      case 'negative': return 'text-red-600 bg-red-50'
      default: return 'text-gray-600 bg-gray-50'
    }
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Risk Assessment</h1>
          <p className="text-gray-600">Evaluate and manage loan risk profiles</p>
        </div>
        
        <div className="flex space-x-3 mt-4 lg:mt-0">
          <button className="flex items-center space-x-2 px-4 py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all duration-200">
            <Download size={18} />
            <span>Export Risk Report</span>
          </button>
        </div>
      </div>

      {/* Risk Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Assessments</p>
              <p className="text-2xl font-bold text-gray-900">{riskAssessments.length}</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <Shield className="text-blue-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Low Risk</p>
              <p className="text-2xl font-bold text-green-600">
                {riskAssessments.filter(a => a.level === 'low').length}
              </p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <TrendingUp className="text-green-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Medium Risk</p>
              <p className="text-2xl font-bold text-yellow-600">
                {riskAssessments.filter(a => a.level === 'medium').length}
              </p>
            </div>
            <div className="p-3 bg-yellow-50 rounded-lg">
              <AlertCircle className="text-yellow-600" size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">High Risk</p>
              <p className="text-2xl font-bold text-red-600">
                {riskAssessments.filter(a => a.level === 'high').length}
              </p>
            </div>
            <div className="p-3 bg-red-50 rounded-lg">
              <TrendingDown className="text-red-600" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Risk Distribution Chart */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gray-900">Risk Distribution</h2>
          <BarChart3 size={20} className="text-gray-400" />
        </div>
        
        <div className="space-y-4">
          {[
            { level: 'Low Risk', count: 2, color: 'bg-green-500', percentage: 50 },
            { level: 'Medium Risk', count: 1, color: 'bg-yellow-500', percentage: 25 },
            { level: 'High Risk', count: 1, color: 'bg-red-500', percentage: 25 },
          ].map((item) => (
            <div key={item.level} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${item.color}`}></div>
                  <span className="text-sm font-medium text-gray-900">{item.level}</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-gray-900">{item.count} loans</span>
                  <span className="text-sm text-gray-600 ml-2">({item.percentage}%)</span>
                </div>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${item.color}`}
                  style={{ width: `${item.percentage}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between space-y-4 lg:space-y-0">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter size={18} className="text-gray-400" />
              <span className="text-sm text-gray-600">Filter by Risk Level:</span>
            </div>
            
            <div className="flex space-x-2">
              <button
                onClick={() => setSelectedLevel('all')}
                className={`px-4 py-2 rounded-lg transition-all duration-200 ${
                  selectedLevel === 'all'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setSelectedLevel('low')}
                className={`px-4 py-2 rounded-lg transition-all duration-200 ${
                  selectedLevel === 'low'
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Low Risk
              </button>
              <button
                onClick={() => setSelectedLevel('medium')}
                className={`px-4 py-2 rounded-lg transition-all duration-200 ${
                  selectedLevel === 'medium'
                    ? 'bg-yellow-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Medium Risk
              </button>
              <button
                onClick={() => setSelectedLevel('high')}
                className={`px-4 py-2 rounded-lg transition-all duration-200 ${
                  selectedLevel === 'high'
                    ? 'bg-red-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                High Risk
              </button>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <select className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
              <option value="">Sort by: Risk Score</option>
              <option value="high">High to Low</option>
              <option value="low">Low to High</option>
            </select>
          </div>
        </div>
      </div>

      {/* Risk Assessments List */}
      <div className="space-y-4">
        {filteredAssessments.map((assessment) => (
          <div key={assessment.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="p-6">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between space-y-4 lg:space-y-0">
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">{assessment.borrower}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${
                          riskLevels[assessment.level]?.color || 'bg-gray-100 text-gray-800'
                        }`}>
                          {riskLevels[assessment.level]?.icon || <AlertCircle className="text-gray-600" />}
                          <span>{assessment.level.charAt(0).toUpperCase() + assessment.level.slice(1)} Risk</span>
                        </span>
                        <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">
                          {assessment.loanId}
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-6 mt-4">
                        <div>
                          <p className="text-sm text-gray-600">Risk Score</p>
                          <p className={`text-3xl font-bold ${getScoreColor(assessment.score)}`}>
                            {assessment.score}/100
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Loan Amount</p>
                          <p className="text-xl font-bold text-gray-900">{formatCurrency(assessment.amount)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Recommendation</p>
                          <p className={`text-lg font-bold ${
                            assessment.recommendation.includes('Approve') ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {assessment.recommendation}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => setExpandedId(expandedId === assessment.id ? null : assessment.id)}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <Eye size={20} className="text-gray-600" />
                    </button>
                  </div>
                  
                  {/* Risk Factors */}
                  {expandedId === assessment.id && (
                    <div className="mt-6 pt-6 border-t border-gray-200">
                      <h4 className="font-medium text-gray-900 mb-4">Risk Factors</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {assessment.factors.map((factor, index) => (
                          <div key={index} className="border border-gray-200 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-medium text-gray-900">{factor.factor}</span>
                              <span className={`px-2 py-1 rounded text-xs font-medium ${getImpactColor(factor.impact)}`}>
                                {factor.impact.charAt(0).toUpperCase() + factor.impact.slice(1)}
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className={`h-2 rounded-full ${
                                  factor.score >= 70 ? 'bg-green-500' :
                                  factor.score >= 50 ? 'bg-yellow-500' :
                                  'bg-red-500'
                                }`}
                                style={{ width: `${factor.score}%` }}
                              ></div>
                            </div>
                            <div className="text-right text-sm text-gray-600 mt-1">
                              Score: {factor.score}/100
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            {/* Actions */}
            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  Last updated: {new Date(assessment.lastUpdated).toLocaleDateString()}
                </div>
                
                <div className="flex items-center space-x-3">
                  <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                    View Details
                  </button>
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                    Reassess
                  </button>
                  <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                    Accept Recommendation
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Risk Analysis Tools */}
      <div className="mt-8 bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Risk Analysis Tools</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Credit Score Check</h3>
              <Shield size={20} className="text-blue-600" />
            </div>
            <p className="text-sm text-gray-600 mb-4">Check borrower credit scores from credit bureaus</p>
            <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Run Credit Check
            </button>
          </div>
          
          <div className="border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Collateral Valuation</h3>
              <BarChart3 size={20} className="text-purple-600" />
            </div>
            <p className="text-sm text-gray-600 mb-4">Evaluate and verify collateral value</p>
            <button className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
              Value Collateral
            </button>
          </div>
          
          <div className="border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Debt Analysis</h3>
              <TrendingDown size={20} className="text-red-600" />
            </div>
            <p className="text-sm text-gray-600 mb-4">Analyze borrowers debt-to-income ratio</p>
            <button className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">
              Calculate DTI
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}