// components/loans/LoanForm.tsx - UPDATED VERSION
'use client'

import { useState, useEffect, useRef } from 'react'
import { 
  User, DollarSign, Calendar, Percent, FileText, Home, 
  Building, Car, GraduationCap, Shield, MapPin, Upload, Briefcase 
} from 'lucide-react'
import { formatCurrency } from '../../utils/currency'
import Modal from '../ui/Modal'

interface LoanFormData {
  // Borrower Information (from Excel)
  borrowerName: string
  borrowerEmail: string
  borrowerPhone: string
  nationalId: string
  dateOfBirth: string
  addressLocation: string
  
  // Loan Details
  loanAmount: string
  loanType: 'personal' | 'business' | 'mortgage' | 'auto' | 'education' | 'group'
  loanTerm: string
  interestRate: string
  purpose: string
  
  // Employment & Income
  employmentStatus: string
  monthlyIncome: string
  companyName: string
  
  // Collateral & Guarantor
  collateral: string
  guarantorName: string
  guarantorPhone: string
  
  // Business Loan Specific Fields
  businessRegistrationNumber: string
  businessGpsLocation: string
  
  // Attachment Fields
  identificationDocument: File | null
  businessRegistrationDocument: File | null
  payslipDocument: File | null
  collateralDocument: File | null
  otherDocuments: File[]
  
  // Additional
  notes?: string
  clientGroupName?: string
}

interface LoanFormProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: FormData) => Promise<void>
}

const loanTypes = [
  { value: 'personal', label: 'Personal Loan', icon: <User size={18} />, color: 'text-blue-600 bg-blue-50' },
  { value: 'business', label: 'Business Loan', icon: <Building size={18} />, color: 'text-emerald-600 bg-emerald-50' },
  { value: 'mortgage', label: 'Mortgage', icon: <Home size={18} />, color: 'text-purple-600 bg-purple-50' },
  { value: 'auto', label: 'Auto Loan', icon: <Car size={18} />, color: 'text-amber-600 bg-amber-50' },
  { value: 'education', label: 'Education Loan', icon: <GraduationCap size={18} />, color: 'text-cyan-600 bg-cyan-50' },
  { value: 'group', label: 'Group Loan', icon: <Briefcase size={18} />, color: 'text-rose-600 bg-rose-50' },
]

const employmentOptions = [
  'Employed',
  'Self-Employed',
  'Unemployed',
  'Student',
  'Retired',
  'Business Owner',
]

const LoanForm = ({ isOpen, onClose, onSubmit }: LoanFormProps) => {
  const [formData, setFormData] = useState<LoanFormData>({
    borrowerName: '',
    borrowerEmail: '',
    borrowerPhone: '',
    nationalId: '',
    dateOfBirth: '',
    addressLocation: '',
    loanAmount: '',
    loanType: 'personal',
    loanTerm: '12',
    interestRate: '12.5',
    purpose: '',
    employmentStatus: '',
    monthlyIncome: '',
    companyName: '',
    collateral: '',
    guarantorName: '',
    guarantorPhone: '',
    businessRegistrationNumber: '',
    businessGpsLocation: '',
    identificationDocument: null,
    businessRegistrationDocument: null,
    payslipDocument: null,
    collateralDocument: null,
    otherDocuments: [],
    notes: '',
    clientGroupName: ''
  })

  const [errors, setErrors] = useState<Partial<Record<keyof LoanFormData, string>>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [step, setStep] = useState(1)
  const [age, setAge] = useState<number | null>(null)
  const [filePreviews, setFilePreviews] = useState<Record<string, string>>({})
  const otherDocsRef = useRef<HTMLInputElement>(null)

  // Calculate age when date of birth changes
  useEffect(() => {
    if (formData.dateOfBirth) {
      const calculatedAge = calculateAge(formData.dateOfBirth)
      setAge(calculatedAge)
      
      // Validate minimum age (18 years)
      if (calculatedAge < 18) {
        setErrors(prev => ({
          ...prev,
          dateOfBirth: 'Borrower must be at least 18 years old'
        }))
      } else {
        setErrors(prev => {
          const newErrors = { ...prev }
          delete newErrors.dateOfBirth
          return newErrors
        })
      }
    }
  }, [formData.dateOfBirth])

  const calculateAge = (dateString: string): number => {
    const today = new Date()
    const birthDate = new Date(dateString)
    let age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--
    }
    
    return age
  }

  const handleFileChange = (field: keyof LoanFormData, files: FileList | null) => {
    if (!files || files.length === 0) return
    
    const file = files[0]
    
    if (field === 'otherDocuments') {
      setFormData(prev => ({
        ...prev,
        otherDocuments: [...prev.otherDocuments, file]
      }))
      
      // Create preview for other documents
      const reader = new FileReader()
      reader.onload = (e) => {
        setFilePreviews(prev => ({
          ...prev,
          [`other-${Date.now()}`]: e.target?.result as string
        }))
      }
      reader.readAsDataURL(file)
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: file
      }))
      
      // Create preview
      const reader = new FileReader()
      reader.onload = (e) => {
        setFilePreviews(prev => ({
          ...prev,
          [field]: e.target?.result as string
        }))
      }
      reader.readAsDataURL(file)
    }
  }

  const removeOtherDocument = (index: number) => {
    setFormData(prev => ({
      ...prev,
      otherDocuments: prev.otherDocuments.filter((_, i) => i !== index)
    }))
  }

  const validateStep = (stepNumber: number): boolean => {
    const newErrors: Partial<Record<keyof LoanFormData, string>> = {}

    if (stepNumber === 1) {
      if (!formData.borrowerName.trim()) newErrors.borrowerName = 'Borrower name is required'
      if (!formData.borrowerEmail.trim()) {
        newErrors.borrowerEmail = 'Email is required'
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.borrowerEmail)) {
        newErrors.borrowerEmail = 'Invalid email address'
      }
      if (!formData.borrowerPhone.trim()) newErrors.borrowerPhone = 'Phone number is required'
      if (!formData.nationalId.trim()) newErrors.nationalId = 'National ID is required'
      if (!formData.dateOfBirth.trim()) {
        newErrors.dateOfBirth = 'Date of birth is required'
      } else if (age !== null && age < 18) {
        newErrors.dateOfBirth = 'Borrower must be at least 18 years old'
      }
      if (!formData.addressLocation.trim()) newErrors.addressLocation = 'Address/Location is required'
      if (!formData.employmentStatus) newErrors.employmentStatus = 'Employment status is required'
      if (!formData.monthlyIncome) {
        newErrors.monthlyIncome = 'Monthly income is required'
      } else if (parseFloat(formData.monthlyIncome) <= 0) {
        newErrors.monthlyIncome = 'Monthly income must be greater than 0'
      }
      
      // Validate required documents
      if (!formData.identificationDocument) {
        newErrors.identificationDocument = 'Identification document is required'
      }
      
      if (formData.loanType === 'business') {
        if (!formData.businessRegistrationDocument) {
          newErrors.businessRegistrationDocument = 'Business registration certificate is required'
        }
      } else {
        if (!formData.payslipDocument && formData.employmentStatus === 'Employed') {
          newErrors.payslipDocument = 'Payslip is required for employed applicants'
        }
      }
    }

    if (stepNumber === 2) {
      if (!formData.loanAmount || parseFloat(formData.loanAmount) <= 0) {
        newErrors.loanAmount = 'Valid loan amount is required'
      }
      if (!formData.loanTerm || parseInt(formData.loanTerm) <= 0) {
        newErrors.loanTerm = 'Valid loan term is required'
      }
      if (!formData.purpose.trim()) newErrors.purpose = 'Loan purpose is required'
      
      // Business-specific validations
      if (formData.loanType === 'business') {
        if (!formData.businessRegistrationNumber.trim()) {
          newErrors.businessRegistrationNumber = 'Business registration number is required'
        }
        if (!formData.businessGpsLocation.trim()) {
          newErrors.businessGpsLocation = 'Business GPS location is required'
        }
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(step + 1)
    }
  }

  const handlePrevious = () => {
    setStep(step - 1)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (validateStep(step)) {
      setIsSubmitting(true)
      try {
        // Create FormData object to handle file uploads
        const formDataObj = new FormData()
        
        // Add all form fields
        Object.entries(formData).forEach(([key, value]) => {
          if (key === 'identificationDocument' || 
              key === 'businessRegistrationDocument' || 
              key === 'payslipDocument' || 
              key === 'collateralDocument') {
            if (value) {
              formDataObj.append(key, value as File)
            }
          } else if (key === 'otherDocuments') {
            (value as File[]).forEach((file, index) => {
              formDataObj.append(`otherDocuments[${index}]`, file)
            })
          } else {
            formDataObj.append(key, value as string)
          }
        })
        
        // Add calculated fields
        const monthlyPayment = calculateMonthlyPayment()
        const totalPayment = calculateTotalPayment()
        const totalInterest = totalPayment - (parseFloat(formData.loanAmount) || 0)
        
        formDataObj.append('monthlyPayment', monthlyPayment.toString())
        formDataObj.append('totalPayment', totalPayment.toString())
        formDataObj.append('totalInterest', totalInterest.toString())
        formDataObj.append('loanPlusInterest', totalPayment.toString())
        formDataObj.append('runningBalance', totalPayment.toString())
        
        // For group loans
        if (formData.loanType === 'group') {
          formDataObj.append('clientGroupName', formData.clientGroupName || '')
        }
        
        // Generate loanId
        const timestamp = Date.now()
        const randomNum = Math.floor(Math.random() * 10000)
        const loanId = `LN-${new Date().getFullYear()}-${randomNum.toString().padStart(4, '0')}`
        formDataObj.append('loanId', loanId)
        
        // Submit the form data
        await onSubmit(formDataObj)
        
        // Reset form on success
        setFormData({
          borrowerName: '',
          borrowerEmail: '',
          borrowerPhone: '',
          nationalId: '',
          dateOfBirth: '',
          addressLocation: '',
          loanAmount: '',
          loanType: 'personal',
          loanTerm: '12',
          interestRate: '12.5',
          purpose: '',
          employmentStatus: '',
          monthlyIncome: '',
          companyName: '',
          collateral: '',
          guarantorName: '',
          guarantorPhone: '',
          businessRegistrationNumber: '',
          businessGpsLocation: '',
          identificationDocument: null,
          businessRegistrationDocument: null,
          payslipDocument: null,
          collateralDocument: null,
          otherDocuments: [],
          notes: '',
          clientGroupName: ''
        })
        setFilePreviews({})
        setAge(null)
        setStep(1)
        onClose()
      } catch (error) {
        console.error('Error submitting loan:', error)
      } finally {
        setIsSubmitting(false)
      }
    }
  }

  const calculateMonthlyPayment = () => {
    const amount = parseFloat(formData.loanAmount) || 0
    const rate = (parseFloat(formData.interestRate) || 0) / 100 / 12
    const term = parseInt(formData.loanTerm) || 0
    
    if (amount > 0 && term > 0 && rate > 0) {
      const monthlyPayment = (amount * rate * Math.pow(1 + rate, term)) / (Math.pow(1 + rate, term) - 1)
      return isNaN(monthlyPayment) ? 0 : monthlyPayment
    }
    return 0
  }

  const calculateTotalPayment = () => {
    const monthly = calculateMonthlyPayment()
    const term = parseInt(formData.loanTerm) || 0
    return monthly * term
  }

  const renderFilePreview = (field: string) => {
    const preview = filePreviews[field]
    if (!preview) return null
    
    if (preview.startsWith('data:image/')) {
      return <img src={preview} alt="Preview" className="w-20 h-20 object-cover rounded-lg" />
    } else {
      return (
        <div className="w-20 h-20 flex items-center justify-center bg-gray-100 rounded-lg">
          <FileText size={24} className="text-gray-400" />
        </div>
      )
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="New Loan Application"
      size="2xl"
    >
      {/* Progress bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <p className="text-gray-600">Step {step} of 3 - {step === 1 ? 'Borrower Information' : step === 2 ? 'Loan Details' : 'Review & Submit'}</p>
        </div>
        <div className="flex justify-between mb-2">
          {[1, 2, 3].map((stepNum) => (
            <div key={stepNum} className="flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                stepNum < step ? 'bg-green-100 text-green-600' :
                stepNum === step ? 'bg-blue-600 text-white' :
                'bg-gray-100 text-gray-400'
              }`}>
                {stepNum < step ? '✓' : stepNum}
              </div>
              <span className="text-xs mt-1 text-gray-600">
                {stepNum === 1 ? 'Borrower' : stepNum === 2 ? 'Loan' : 'Review'}
              </span>
            </div>
          ))}
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((step - 1) / 2) * 100}%` }}
          ></div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        {step === 1 && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <User className="mr-2" size={20} />
              Borrower Information
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={formData.borrowerName}
                  onChange={(e) => setFormData({ ...formData, borrowerName: e.target.value })}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.borrowerName ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="John Doe"
                />
                {errors.borrowerName && (
                  <p className="mt-1 text-sm text-red-600">{errors.borrowerName}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={formData.borrowerEmail}
                  onChange={(e) => setFormData({ ...formData, borrowerEmail: e.target.value })}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.borrowerEmail ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="john@example.com"
                />
                {errors.borrowerEmail && (
                  <p className="mt-1 text-sm text-red-600">{errors.borrowerEmail}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={formData.borrowerPhone}
                  onChange={(e) => setFormData({ ...formData, borrowerPhone: e.target.value })}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.borrowerPhone ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="+265 XXX XXX XXX"
                />
                {errors.borrowerPhone && (
                  <p className="mt-1 text-sm text-red-600">{errors.borrowerPhone}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  National ID *
                </label>
                <input
                  type="text"
                  value={formData.nationalId}
                  onChange={(e) => setFormData({ ...formData, nationalId: e.target.value })}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.nationalId ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="MW1234567890"
                />
                {errors.nationalId && (
                  <p className="mt-1 text-sm text-red-600">{errors.nationalId}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date of Birth *
                </label>
                <input
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.dateOfBirth ? 'border-red-300' : 'border-gray-300'
                  }`}
                  max={new Date().toISOString().split('T')[0]}
                />
                {formData.dateOfBirth && (
                  <p className={`mt-1 text-sm ${age !== null && age < 18 ? 'text-red-600' : 'text-gray-500'}`}>
                    Age: {age} years {age !== null && age < 18 ? '(Must be 18 or older)' : ''}
                  </p>
                )}
                {errors.dateOfBirth && (
                  <p className="mt-1 text-sm text-red-600">{errors.dateOfBirth}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address/Location *
                </label>
                <input
                  type="text"
                  value={formData.addressLocation}
                  onChange={(e) => setFormData({ ...formData, addressLocation: e.target.value })}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.addressLocation ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="Area 36, Lilongwe"
                />
                {errors.addressLocation && (
                  <p className="mt-1 text-sm text-red-600">{errors.addressLocation}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Employment Status *
                </label>
                <select
                  value={formData.employmentStatus}
                  onChange={(e) => setFormData({ ...formData, employmentStatus: e.target.value })}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.employmentStatus ? 'border-red-300' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select status</option>
                  {employmentOptions.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
                {errors.employmentStatus && (
                  <p className="mt-1 text-sm text-red-600">{errors.employmentStatus}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Monthly Income (MWK) *
                </label>
                <input
                  type="number"
                  value={formData.monthlyIncome}
                  onChange={(e) => setFormData({ ...formData, monthlyIncome: e.target.value })}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.monthlyIncome ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="500000"
                  min="0"
                  step="1000"
                />
                {errors.monthlyIncome && (
                  <p className="mt-1 text-sm text-red-600">{errors.monthlyIncome}</p>
                )}
              </div>

              {formData.employmentStatus === 'Employed' && (
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Company Name
                  </label>
                  <input
                    type="text"
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Company name"
                  />
                </div>
              )}
            </div>

            {/* Document Upload Section */}
            <div className="pt-6 border-t border-gray-200">
              <h4 className="text-md font-semibold text-gray-900 mb-4 flex items-center">
                <Upload className="mr-2" size={18} />
                Required Documents
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* National ID/Passport */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    National ID/Passport *
                  </label>
                  <div className="flex items-center space-x-4">
                    <div className="flex-1">
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={(e) => handleFileChange('identificationDocument', e.target.files)}
                        className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                      />
                    </div>
                    {renderFilePreview('identificationDocument')}
                  </div>
                  {errors.identificationDocument && (
                    <p className="mt-1 text-sm text-red-600">{errors.identificationDocument}</p>
                  )}
                  <p className="mt-1 text-xs text-gray-500">Upload scanned copy of National ID or Passport</p>
                </div>

                {/* Payslip (for non-business loans) */}
                {formData.loanType !== 'business' && formData.employmentStatus === 'Employed' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Latest Payslip *
                    </label>
                    <div className="flex items-center space-x-4">
                      <div className="flex-1">
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={(e) => handleFileChange('payslipDocument', e.target.files)}
                          className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                        />
                      </div>
                      {renderFilePreview('payslipDocument')}
                    </div>
                    {errors.payslipDocument && (
                      <p className="mt-1 text-sm text-red-600">{errors.payslipDocument}</p>
                    )}
                    <p className="mt-1 text-xs text-gray-500">Upload latest payslip as proof of income</p>
                  </div>
                )}

                {/* Business Registration Certificate */}
                {formData.loanType === 'business' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Business Registration Certificate *
                    </label>
                    <div className="flex items-center space-x-4">
                      <div className="flex-1">
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={(e) => handleFileChange('businessRegistrationDocument', e.target.files)}
                          className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                        />
                      </div>
                      {renderFilePreview('businessRegistrationDocument')}
                    </div>
                    {errors.businessRegistrationDocument && (
                      <p className="mt-1 text-sm text-red-600">{errors.businessRegistrationDocument}</p>
                    )}
                    <p className="mt-1 text-xs text-gray-500">Upload business registration certificate</p>
                  </div>
                )}

                {/* Collateral Document (Optional) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Collateral Documents (Optional)
                  </label>
                  <div className="flex items-center space-x-4">
                    <div className="flex-1">
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={(e) => handleFileChange('collateralDocument', e.target.files)}
                        className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                      />
                    </div>
                    {renderFilePreview('collateralDocument')}
                  </div>
                  <p className="mt-1 text-xs text-gray-500">Upload collateral documents if applicable</p>
                </div>

                {/* Other Documents */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Other Supporting Documents (Optional)
                  </label>
                  <input
                    type="file"
                    ref={otherDocsRef}
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => handleFileChange('otherDocuments', e.target.files)}
                    className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    multiple
                  />
                  
                  {formData.otherDocuments.length > 0 && (
                    <div className="mt-4 space-y-2">
                      <p className="text-sm font-medium text-gray-700">Uploaded documents:</p>
                      <div className="flex flex-wrap gap-2">
                        {formData.otherDocuments.map((file, index) => (
                          <div key={index} className="flex items-center bg-gray-50 px-3 py-2 rounded-lg">
                            <FileText size={16} className="text-gray-400 mr-2" />
                            <span className="text-sm text-gray-600 mr-2 truncate max-w-[150px]">
                              {file.name}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeOtherDocument(index)}
                              className="text-red-500 hover:text-red-700"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <DollarSign className="mr-2" size={20} />
              Loan Details
            </h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Loan Type *
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                {loanTypes.map((type) => (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => setFormData({ ...formData, loanType: type.value as any })}
                    className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all ${
                      formData.loanType === type.value
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className={`p-2 rounded-lg ${type.color} mb-2`}>
                      {type.icon}
                    </div>
                    <span className="text-sm font-medium text-center">{type.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Group Loan Specific Field */}
            {formData.loanType === 'group' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Group/Client Group Name *
                </label>
                <input
                  type="text"
                  value={formData.clientGroupName}
                  onChange={(e) => setFormData({ ...formData, clientGroupName: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter group name"
                />
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Loan Amount (MWK) *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                    MWK
                  </span>
                  <input
                    type="number"
                    value={formData.loanAmount}
                    onChange={(e) => setFormData({ ...formData, loanAmount: e.target.value })}
                    className={`w-full pl-14 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.loanAmount ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="5000000"
                    min="0"
                    step="1000"
                  />
                </div>
                {errors.loanAmount && (
                  <p className="mt-1 text-sm text-red-600">{errors.loanAmount}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Loan Term (Months) *
                </label>
                <div className="flex items-center space-x-4">
                  <input
                    type="range"
                    min="1"
                    max="120"
                    value={formData.loanTerm}
                    onChange={(e) => setFormData({ ...formData, loanTerm: e.target.value })}
                    className="flex-1"
                  />
                  <span className="text-lg font-semibold text-gray-900 min-w-[60px]">
                    {formData.loanTerm} months
                  </span>
                </div>
                {errors.loanTerm && (
                  <p className="mt-1 text-sm text-red-600">{errors.loanTerm}</p>
                )}
                <div className="flex justify-between text-xs text-gray-500 mt-2">
                  <span>1 month</span>
                  <span>5 years</span>
                  <span>10 years</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Interest Rate (% per annum)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                    <Percent size={18} />
                  </span>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.interestRate}
                    onChange={(e) => setFormData({ ...formData, interestRate: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="12.5"
                    min="0"
                    max="100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Collateral Description (Optional)
                </label>
                <input
                  type="text"
                  value={formData.collateral}
                  onChange={(e) => setFormData({ ...formData, collateral: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., Land title, Vehicle, Property"
                />
              </div>
            </div>

            {/* Business Loan Specific Fields */}
            {formData.loanType === 'business' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Business Registration Number *
                  </label>
                  <input
                    type="text"
                    value={formData.businessRegistrationNumber}
                    onChange={(e) => setFormData({ ...formData, businessRegistrationNumber: e.target.value })}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.businessRegistrationNumber ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="e.g., BR12345678"
                  />
                  {errors.businessRegistrationNumber && (
                    <p className="mt-1 text-sm text-red-600">{errors.businessRegistrationNumber}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <MapPin className="mr-2" size={16} />
                    Business GPS Location *
                  </label>
                  <input
                    type="text"
                    value={formData.businessGpsLocation}
                    onChange={(e) => setFormData({ ...formData, businessGpsLocation: e.target.value })}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.businessGpsLocation ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="e.g., -13.9626, 33.7741"
                  />
                  {errors.businessGpsLocation && (
                    <p className="mt-1 text-sm text-red-600">{errors.businessGpsLocation}</p>
                  )}
                  <p className="mt-1 text-xs text-gray-500">Enter GPS coordinates or physical address</p>
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Loan Purpose *
              </label>
              <textarea
                value={formData.purpose}
                onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                rows={3}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.purpose ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Describe the purpose of this loan..."
              />
              {errors.purpose && (
                <p className="mt-1 text-sm text-red-600">{errors.purpose}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Guarantor Name (Optional)
                </label>
                <input
                  type="text"
                  value={formData.guarantorName}
                  onChange={(e) => setFormData({ ...formData, guarantorName: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Guarantor full name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Guarantor Phone (Optional)
                </label>
                <input
                  type="tel"
                  value={formData.guarantorPhone}
                  onChange={(e) => setFormData({ ...formData, guarantorPhone: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="+265 XXX XXX XXX"
                />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Shield className="mr-2" size={20} />
              Review & Submit
            </h3>
            
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-semibold text-gray-900">Loan Summary</h4>
                <div className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                  {loanTypes.find(t => t.value === formData.loanType)?.label}
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h5 className="font-medium text-gray-700 mb-3">Borrower Details</h5>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Name:</span>
                      <span className="font-medium">{formData.borrowerName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Email:</span>
                      <span className="font-medium">{formData.borrowerEmail}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Phone:</span>
                      <span className="font-medium">{formData.borrowerPhone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Address:</span>
                      <span className="font-medium">{formData.addressLocation}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Date of Birth:</span>
                      <span className="font-medium">
                        {formData.dateOfBirth} 
                        {formData.dateOfBirth && ` (${age} years)`}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">National ID:</span>
                      <span className="font-medium">{formData.nationalId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Employment:</span>
                      <span className="font-medium">{formData.employmentStatus}</span>
                    </div>
                    {formData.loanType === 'business' && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Business Reg No:</span>
                          <span className="font-medium">{formData.businessRegistrationNumber}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Business Location:</span>
                          <span className="font-medium">{formData.businessGpsLocation}</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
                
                <div>
                  <h5 className="font-medium text-gray-700 mb-3">Loan Details</h5>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Amount:</span>
                      <span className="font-medium">{formatCurrency(parseFloat(formData.loanAmount) || 0)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Term:</span>
                      <span className="font-medium">{formData.loanTerm} months</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Interest Rate:</span>
                      <span className="font-medium">{formData.interestRate}% p.a.</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Collateral:</span>
                      <span className="font-medium">{formData.collateral || 'None specified'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Purpose:</span>
                      <span className="font-medium text-right">{formData.purpose}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Documents Summary */}
              <div className="mt-6 pt-6 border-t border-blue-200">
                <h5 className="font-medium text-gray-700 mb-3">Uploaded Documents</h5>
                <div className="bg-white rounded-lg p-4 border border-blue-100">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Identification Document:</span>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        formData.identificationDocument ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {formData.identificationDocument ? 'Uploaded' : 'Missing'}
                      </span>
                    </div>
                    
                    {formData.loanType === 'business' ? (
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Business Registration:</span>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          formData.businessRegistrationDocument ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {formData.businessRegistrationDocument ? 'Uploaded' : 'Missing'}
                        </span>
                      </div>
                    ) : (
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Payslip:</span>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          formData.payslipDocument ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {formData.payslipDocument ? 'Uploaded' : formData.employmentStatus !== 'Employed' ? 'Not Required' : 'Missing'}
                        </span>
                      </div>
                    )}
                    
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Collateral Documents:</span>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        formData.collateralDocument ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {formData.collateralDocument ? 'Uploaded' : 'Optional'}
                      </span>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Other Documents:</span>
                      <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-xs font-medium">
                        {formData.otherDocuments.length} uploaded
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Payment Calculation */}
              <div className="mt-6 pt-6 border-t border-blue-200">
                <h5 className="font-medium text-gray-700 mb-3">Payment Schedule</h5>
                <div className="bg-white rounded-lg p-4 border border-blue-100">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <p className="text-sm text-gray-600">Monthly Payment</p>
                      <p className="text-xl font-bold text-blue-600">
                        {formatCurrency(calculateMonthlyPayment())}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-600">Total Payment</p>
                      <p className="text-xl font-bold text-gray-900">
                        {formatCurrency(calculateTotalPayment())}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-600">Total Interest</p>
                      <p className="text-xl font-bold text-amber-600">
                        {formatCurrency(calculateTotalPayment() - (parseFloat(formData.loanAmount) || 0))}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-600">Loan-to-Income</p>
                      <p className="text-xl font-bold text-emerald-600">
                        {((parseFloat(formData.loanAmount) || 0) / (parseFloat(formData.monthlyIncome) || 1)).toFixed(1)}x
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Additional Notes (Optional)
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Any additional notes or comments..."
                />
              </div>
              
              <div className="mt-4 flex items-start">
                <input
                  type="checkbox"
                  id="terms"
                  className="mt-1 mr-3"
                  required
                />
                <label htmlFor="terms" className="text-sm text-gray-600">
                  I confirm that all information provided is accurate and complete. 
                  I understand that falsifying information may result in loan rejection 
                  and legal action. I authorize Caled Finance to verify the information 
                  provided and conduct credit checks as necessary.
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Footer buttons */}
        <div className="mt-8 flex items-center justify-between pt-6 border-t border-gray-200">
          <div>
            {step > 1 && (
              <button
                type="button"
                onClick={handlePrevious}
                className="px-6 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Previous
              </button>
            )}
          </div>
          
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Cancel
            </button>
            
            {step < 3 ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Continue
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
              >
                {isSubmitting ? (
                  <span className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Processing...
                  </span>
                ) : (
                  'Submit Loan Application'
                )}
              </button>
            )}
          </div>
        </div>
      </form>
    </Modal>
  )
}

export default LoanForm