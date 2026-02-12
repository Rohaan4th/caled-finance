// components/loans/LoanForm.tsx - FINAL VERSION WITH MONGODB INTEGRATION
'use client'

import { useState, useEffect, useRef } from 'react'
import { 
  User, DollarSign, Calendar, Percent, FileText, Home, 
  Building, Car, GraduationCap, Shield, MapPin, Upload, Briefcase 
} from 'lucide-react'
import { formatCurrency } from '../../utils/currency'
import Modal from '../ui/Modal'
import { settingsService } from '@/lib/services/settingsService'

interface LoanFormData {
  // Borrower Information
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
  const [loanSettings, setLoanSettings] = useState<any>(null)
  const [loanTypeSettings, setLoanTypeSettings] = useState<any>(null)
  const [validationErrors, setValidationErrors] = useState<string[]>([])
  const otherDocsRef = useRef<HTMLInputElement>(null)

  // Load loan settings when form opens
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const settings = await settingsService.getSettings()
        setLoanSettings(settings.loan_settings)
        
        // Get loan type specific settings
        const typeSettings = await settingsService.getLoanTypeSettings(formData.loanType)
        setLoanTypeSettings(typeSettings)
        
        // Update form with default values from settings
        setFormData(prev => ({
          ...prev,
          loanTerm: settings.loan_settings.loan_term_options[2]?.toString() || '12',
          interestRate: settings.loan_settings.default_interest_rate.toString(),
          monthlyIncome: settings.loan_settings.minimum_monthly_income.toString()
        }))
      } catch (error) {
        console.error('Error loading settings:', error)
      }
    }

    if (isOpen) {
      loadSettings()
    }
  }, [isOpen])

  // Update loan type settings when loan type changes
  useEffect(() => {
    const updateLoanTypeSettings = async () => {
      const typeSettings = await settingsService.getLoanTypeSettings(formData.loanType)
      setLoanTypeSettings(typeSettings)
      
      // Update form with loan type specific defaults
      if (typeSettings) {
        setFormData(prev => ({
          ...prev,
          interestRate: typeSettings.interest_rate.toString(),
          loanTerm: typeSettings.allowed_terms[0]?.toString() || prev.loanTerm
        }))
      }
    }
    
    updateLoanTypeSettings()
  }, [formData.loanType])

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

  const validateStep = async (stepNumber: number): Promise<boolean> => {
    const newErrors: Partial<Record<keyof LoanFormData, string>> = {}
    const validationErrors: string[] = []

    if (stepNumber === 1) {
      // Basic validations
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
      
      // Validate monthly income against settings
      if (!formData.monthlyIncome) {
        newErrors.monthlyIncome = 'Monthly income is required'
      } else if (parseFloat(formData.monthlyIncome) <= 0) {
        newErrors.monthlyIncome = 'Monthly income must be greater than 0'
      } else if (loanSettings && parseFloat(formData.monthlyIncome) < loanSettings.minimum_monthly_income) {
        newErrors.monthlyIncome = `Minimum monthly income is ${formatCurrency(loanSettings.minimum_monthly_income)}`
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
      // Validate loan amount against settings
      if (!formData.loanAmount || parseFloat(formData.loanAmount) <= 0) {
        newErrors.loanAmount = 'Valid loan amount is required'
      } else if (loanSettings) {
        const amount = parseFloat(formData.loanAmount)
        if (amount < loanSettings.min_loan_amount) {
          newErrors.loanAmount = `Minimum loan amount is ${formatCurrency(loanSettings.min_loan_amount)}`
        } else if (amount > loanSettings.max_loan_amount) {
          newErrors.loanAmount = `Maximum loan amount is ${formatCurrency(loanSettings.max_loan_amount)}`
        }
        
        // Validate against loan type specific limits
        if (loanTypeSettings) {
          if (amount < loanTypeSettings.min_amount) {
            newErrors.loanAmount = `Minimum amount for ${formData.loanType} loans is ${formatCurrency(loanTypeSettings.min_amount)}`
          } else if (amount > loanTypeSettings.max_amount) {
            newErrors.loanAmount = `Maximum amount for ${formData.loanType} loans is ${formatCurrency(loanTypeSettings.max_amount)}`
          }
        }
      }
      
      // Validate loan term against settings
      if (!formData.loanTerm || parseInt(formData.loanTerm) <= 0) {
        newErrors.loanTerm = 'Valid loan term is required'
      } else if (loanSettings) {
        const term = parseInt(formData.loanTerm)
        if (!loanSettings.loan_term_options.includes(term)) {
          newErrors.loanTerm = `Loan term must be one of: ${loanSettings.loan_term_options.join(', ')} months`
        }
        
        // Validate against loan type specific terms
        if (loanTypeSettings && !loanTypeSettings.allowed_terms.includes(term)) {
          newErrors.loanTerm = `For ${formData.loanType} loans, term must be one of: ${loanTypeSettings.allowed_terms.join(', ')} months`
        }
      }
      
      if (!formData.purpose.trim()) newErrors.purpose = 'Loan purpose is required'
      
      // Validate debt-to-income ratio
      if (loanSettings && formData.monthlyIncome && formData.loanAmount) {
        const monthlyPayment = calculateMonthlyPayment()
        const debtToIncomeRatio = monthlyPayment / parseFloat(formData.monthlyIncome)
        
        if (debtToIncomeRatio > loanSettings.debt_to_income_ratio_limit) {
          validationErrors.push(`Debt-to-income ratio (${(debtToIncomeRatio * 100).toFixed(1)}%) exceeds maximum allowed (${(loanSettings.debt_to_income_ratio_limit * 100).toFixed(1)}%)`)
        }
      }
      
      // Business-specific validations
      if (formData.loanType === 'business') {
        if (!formData.businessRegistrationNumber.trim()) {
          newErrors.businessRegistrationNumber = 'Business registration number is required'
        }
        if (!formData.businessGpsLocation.trim()) {
          newErrors.businessGpsLocation = 'Business GPS location is required'
        }
      }
      
      // Validate collateral requirement
      if (loanTypeSettings?.collateral_required && !formData.collateral.trim()) {
        newErrors.collateral = 'Collateral description is required for this loan type'
      }
      
      // Validate guarantor requirement
      if (loanTypeSettings?.guarantor_required && !formData.guarantorName.trim()) {
        newErrors.guarantorName = 'Guarantor is required for this loan type'
      }
    }

    setErrors(newErrors)
    setValidationErrors(validationErrors)
    
    // Check if there are any validation errors from settings
    if (validationErrors.length > 0 && stepNumber === 2) {
      return false
    }
    
    return Object.keys(newErrors).length === 0
  }

  const handleNext = async () => {
    const isValid = await validateStep(step)
    if (isValid) {
      setStep(step + 1)
    }
  }

  const handlePrevious = () => {
    setStep(step - 1)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const isValid = await validateStep(step)
    if (isValid) {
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
        
        // Calculate payments using settings service
        const amount = parseFloat(formData.loanAmount) || 0
        const term = parseInt(formData.loanTerm) || 0
        const interestRate = parseFloat(formData.interestRate) || loanSettings?.default_interest_rate || 12.5
        
        const monthlyPayment = settingsService.calculateMonthlyPayment(amount, term, interestRate)
        const totalPayment = settingsService.calculateTotalPayment(amount, term, interestRate)
        const totalInterest = settingsService.calculateTotalInterest(amount, term, interestRate)
        
        formDataObj.append('monthlyPayment', monthlyPayment.toString())
        formDataObj.append('totalPayment', totalPayment.toString())
        formDataObj.append('totalInterest', totalInterest.toString())
        formDataObj.append('loanPlusInterest', totalPayment.toString())
        formDataObj.append('runningBalance', totalPayment.toString())
        formDataObj.append('interestRate', interestRate.toString())
        
        // Add processing fee if configured
        if (loanSettings?.processing_fee_percentage) {
          const processingFee = amount * (loanSettings.processing_fee_percentage / 100)
          formDataObj.append('processingFee', processingFee.toString())
        }
        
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
          loanTerm: loanSettings?.loan_term_options[2]?.toString() || '12',
          interestRate: loanSettings?.default_interest_rate.toString() || '12.5',
          purpose: '',
          employmentStatus: '',
          monthlyIncome: loanSettings?.minimum_monthly_income.toString() || '',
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
    const rate = (parseFloat(formData.interestRate) || loanSettings?.default_interest_rate || 0) / 100 / 12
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

  const renderLoanTermOptions = () => {
    if (!loanSettings) return null
    
    return (
      <div className="flex flex-wrap gap-2 mt-2">
        {loanSettings.loan_term_options.map((term: number) => (
          <button
            key={term}
            type="button"
            onClick={() => setFormData({ ...formData, loanTerm: term.toString() })}
            className={`px-3 py-1.5 rounded-lg text-sm ${
              parseInt(formData.loanTerm) === term
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {term} months
          </button>
        ))}
      </div>
    )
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

      {/* Validation errors from settings */}
      {validationErrors.length > 0 && step === 2 && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="text-red-600" size={20} />
            <h4 className="font-medium text-red-800">Loan Requirements Not Met</h4>
          </div>
          <ul className="space-y-1">
            {validationErrors.map((error, index) => (
              <li key={index} className="text-sm text-red-700 flex items-start gap-2">
                <span className="text-red-500 mt-0.5">•</span>
                <span>{error}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {step === 1 && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <User className="mr-2" size={20} />
              Borrower Information
            </h3>
            
            {/* ... Existing borrower information fields ... */}
            
            {/* Add loan settings info */}
            {loanSettings && (
              <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Shield size={16} className="text-blue-600" />
                  <p className="text-sm font-medium text-blue-800">Loan Requirements</p>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-gray-600">Min Income:</span>
                    <span className="font-medium ml-2">{formatCurrency(loanSettings.minimum_monthly_income)}/month</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Max Debt Ratio:</span>
                    <span className="font-medium ml-2">{(loanSettings.debt_to_income_ratio_limit * 100).toFixed(1)}%</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <DollarSign className="mr-2" size={20} />
              Loan Details
            </h3>
            
            {/* Loan Type Selection */}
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

            {/* Loan Type Specific Requirements */}
            {loanTypeSettings && (
              <div className="bg-amber-50 border border-amber-100 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <FileText size={16} className="text-amber-600" />
                  <p className="text-sm font-medium text-amber-800">{formData.loanType.charAt(0).toUpperCase() + formData.loanType.slice(1)} Loan Requirements</p>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-amber-700">Interest Rate:</span>
                    <span className="font-medium">{loanTypeSettings.interest_rate}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-amber-700">Amount Range:</span>
                    <span className="font-medium">{formatCurrency(loanTypeSettings.min_amount)} - {formatCurrency(loanTypeSettings.max_amount)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-amber-700">Allowed Terms:</span>
                    <span className="font-medium">{loanTypeSettings.allowed_terms.join(', ')} months</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-amber-700">Collateral Required:</span>
                    <span className="font-medium">{loanTypeSettings.collateral_required ? 'Yes' : 'No'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-amber-700">Guarantor Required:</span>
                    <span className="font-medium">{loanTypeSettings.guarantor_required ? 'Yes' : 'No'}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Loan Amount Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Loan Amount (MWK) *
                {loanSettings && (
                  <span className="text-xs text-gray-500 ml-2">
                    Range: {formatCurrency(loanSettings.min_loan_amount)} - {formatCurrency(loanSettings.max_loan_amount)}
                  </span>
                )}
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                  MWK
                </span>
                <input
                  type="number"
                  value={formData.loanAmount}
                  onChange={(e) => {
                    const value = e.target.value
                    const numValue = parseFloat(value)
                    // Enforce min/max limits from settings
                    if (loanSettings) {
                      if (numValue > loanSettings.max_loan_amount) {
                        setFormData({ ...formData, loanAmount: loanSettings.max_loan_amount.toString() })
                      } else if (numValue < loanSettings.min_loan_amount) {
                        setFormData({ ...formData, loanAmount: loanSettings.min_loan_amount.toString() })
                      } else {
                        setFormData({ ...formData, loanAmount: value })
                      }
                    } else {
                      setFormData({ ...formData, loanAmount: value })
                    }
                  }}
                  className={`w-full pl-14 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.loanAmount ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="Enter loan amount"
                  min={loanSettings?.min_loan_amount || 0}
                  max={loanSettings?.max_loan_amount || 1000000000}
                  step="1000"
                />
              </div>
              {errors.loanAmount && (
                <p className="mt-1 text-sm text-red-600">{errors.loanAmount}</p>
              )}
            </div>

            {/* Loan Term Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Loan Term (Months) *
              </label>
              <div className="flex items-center space-x-4">
                <input
                  type="range"
                  min={loanSettings?.loan_term_options[0] || 1}
                  max={loanSettings?.max_loan_term_months || 120}
                  value={formData.loanTerm}
                  onChange={(e) => setFormData({ ...formData, loanTerm: e.target.value })}
                  className="flex-1"
                  list="term-markers"
                />
                <datalist id="term-markers">
                  {loanSettings?.loan_term_options.map((term: number) => (
                    <option key={term} value={term} label={`${term}m`} />
                  ))}
                </datalist>
                <span className="text-lg font-semibold text-gray-900 min-w-[60px]">
                  {formData.loanTerm} months
                </span>
              </div>
              {renderLoanTermOptions()}
              {errors.loanTerm && (
                <p className="mt-1 text-sm text-red-600">{errors.loanTerm}</p>
              )}
            </div>

            {/* Interest Rate */}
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
                  placeholder="Enter interest rate"
                  min="0"
                  max="100"
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">
                Default rate: {loanSettings?.default_interest_rate || 12.5}%
                {loanTypeSettings && ` | ${formData.loanType} rate: ${loanTypeSettings.interest_rate}%`}
              </p>
            </div>

            {/* ... Rest of the loan details form ... */}
            
            {/* Debt-to-Income Ratio Warning */}
            {formData.monthlyIncome && formData.loanAmount && loanSettings && (
              <div className={`p-4 rounded-lg ${
                (calculateMonthlyPayment() / parseFloat(formData.monthlyIncome)) > loanSettings.debt_to_income_ratio_limit
                  ? 'bg-red-50 border border-red-200'
                  : 'bg-green-50 border border-green-200'
              }`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className={`font-medium ${
                      (calculateMonthlyPayment() / parseFloat(formData.monthlyIncome)) > loanSettings.debt_to_income_ratio_limit
                        ? 'text-red-800'
                        : 'text-green-800'
                    }`}>
                      Debt-to-Income Ratio
                    </p>
                    <p className="text-sm text-gray-600">
                      Monthly payment vs income
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`text-lg font-bold ${
                      (calculateMonthlyPayment() / parseFloat(formData.monthlyIncome)) > loanSettings.debt_to_income_ratio_limit
                        ? 'text-red-600'
                        : 'text-green-600'
                    }`}>
                      {((calculateMonthlyPayment() / parseFloat(formData.monthlyIncome)) * 100).toFixed(1)}%
                    </p>
                    <p className="text-xs text-gray-500">
                      Max: {(loanSettings.debt_to_income_ratio_limit * 100).toFixed(1)}%
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Shield className="mr-2" size={20} />
              Review & Submit
            </h3>
            
            {/* Loan Summary with Settings Info */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-semibold text-gray-900">Loan Summary</h4>
                <div className="flex items-center gap-2">
                  <div className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                    {loanTypes.find(t => t.value === formData.loanType)?.label}
                  </div>
                  {loanTypeSettings && (
                    <div className="px-2 py-1 bg-amber-100 text-amber-700 rounded-full text-xs">
                      {loanTypeSettings.interest_rate}% Rate
                    </div>
                  )}
                </div>
              </div>
              
              {/* ... Rest of the review section ... */}
              
              {/* Settings Compliance Check */}
              <div className="mt-6 pt-6 border-t border-blue-200">
                <h5 className="font-medium text-gray-700 mb-3">Settings Compliance</h5>
                <div className="bg-white rounded-lg p-4 border border-blue-100 space-y-3">
                  {loanSettings && (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Minimum Income:</span>
                        <span className={`flex items-center gap-2 ${
                          parseFloat(formData.monthlyIncome) >= loanSettings.minimum_monthly_income
                            ? 'text-green-600'
                            : 'text-red-600'
                        }`}>
                          {parseFloat(formData.monthlyIncome) >= loanSettings.minimum_monthly_income ? '✓' : '✗'}
                          {formatCurrency(parseFloat(formData.monthlyIncome))}
                          <span className="text-xs text-gray-500">
                            (Min: {formatCurrency(loanSettings.minimum_monthly_income)})
                          </span>
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Debt-to-Income Ratio:</span>
                        <span className={`flex items-center gap-2 ${
                          (calculateMonthlyPayment() / parseFloat(formData.monthlyIncome)) <= loanSettings.debt_to_income_ratio_limit
                            ? 'text-green-600'
                            : 'text-red-600'
                        }`}>
                          {(calculateMonthlyPayment() / parseFloat(formData.monthlyIncome)) <= loanSettings.debt_to_income_ratio_limit ? '✓' : '✗'}
                          {((calculateMonthlyPayment() / parseFloat(formData.monthlyIncome)) * 100).toFixed(1)}%
                          <span className="text-xs text-gray-500">
                            (Max: {(loanSettings.debt_to_income_ratio_limit * 100).toFixed(1)}%)
                          </span>
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Loan Amount Range:</span>
                        <span className={`flex items-center gap-2 ${
                          parseFloat(formData.loanAmount) >= loanSettings.min_loan_amount &&
                          parseFloat(formData.loanAmount) <= loanSettings.max_loan_amount
                            ? 'text-green-600'
                            : 'text-red-600'
                        }`}>
                          {parseFloat(formData.loanAmount) >= loanSettings.min_loan_amount &&
                           parseFloat(formData.loanAmount) <= loanSettings.max_loan_amount ? '✓' : '✗'}
                          {formatCurrency(parseFloat(formData.loanAmount))}
                          <span className="text-xs text-gray-500">
                            (Range: {formatCurrency(loanSettings.min_loan_amount)} - {formatCurrency(loanSettings.max_loan_amount)})
                          </span>
                        </span>
                      </div>
                    </>
                  )}
                  
                  {loanTypeSettings && (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Loan Type Limits:</span>
                        <span className={`flex items-center gap-2 ${
                          parseFloat(formData.loanAmount) >= loanTypeSettings.min_amount &&
                          parseFloat(formData.loanAmount) <= loanTypeSettings.max_amount &&
                          loanTypeSettings.allowed_terms.includes(parseInt(formData.loanTerm))
                            ? 'text-green-600'
                            : 'text-red-600'
                        }`}>
                          {parseFloat(formData.loanAmount) >= loanTypeSettings.min_amount &&
                           parseFloat(formData.loanAmount) <= loanTypeSettings.max_amount &&
                           loanTypeSettings.allowed_terms.includes(parseInt(formData.loanTerm)) ? '✓' : '✗'}
                          Compliant
                        </span>
                      </div>
                      
                      {loanTypeSettings.collateral_required && (
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Collateral Required:</span>
                          <span className={`flex items-center gap-2 ${
                            formData.collateral.trim() ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {formData.collateral.trim() ? '✓ Provided' : '✗ Missing'}
                          </span>
                        </div>
                      )}
                      
                      {loanTypeSettings.guarantor_required && (
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Guarantor Required:</span>
                          <span className={`flex items-center gap-2 ${
                            formData.guarantorName.trim() ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {formData.guarantorName.trim() ? '✓ Provided' : '✗ Missing'}
                          </span>
                        </div>
                      )}
                    </>
                  )}
                </div>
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
                disabled={validationErrors.length > 0 && step === 2}
                className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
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