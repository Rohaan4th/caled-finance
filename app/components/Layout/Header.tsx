import { Bell, Search } from 'lucide-react'

export default function Header() {
  return (
    <header className="md:ml-64 bg-white shadow-sm border-b border-gray-200">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex-1 max-w-2xl">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="search"
                placeholder="Search loans, customers, or payments..."
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-caled-green-500 focus:border-transparent outline-none transition-all duration-200 text-sm"
              />
            </div>
          </div>
          <div className="flex items-center space-x-4 ml-4">
            <div className="relative">
              <button className="relative p-1.5 rounded-full text-gray-500 hover:text-gray-700 focus:outline-none hover:bg-gray-100 transition-colors duration-200">
                <Bell className="h-5 w-5" />
                <span className="absolute top-1 right-1 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>
              </button>
            </div>
            <div className="flex items-center space-x-3 pl-4 border-l border-gray-200">
              <div className="h-8 w-8 bg-caled-green-100 rounded-full flex items-center justify-center">
                <span className="text-caled-green-700 font-medium text-sm">AU</span>
              </div>
              <div className="hidden md:block">
                <p className="text-sm font-medium text-gray-700">Admin User</p>
                <p className="text-xs text-gray-500">Administrator</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}