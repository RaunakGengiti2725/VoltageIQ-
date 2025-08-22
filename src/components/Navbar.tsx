import { Link } from 'react-router-dom'

export default function Navbar() {
  return (
    <header className="bg-white shadow-lg sticky top-0 z-50 border-b-4 border-transparent relative">
      <div className="absolute bottom-0 left-0 right-0 h-1.5 flowing-aqua-gradient"></div>
      <div className="mx-auto max-w-7xl px-6 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-4">
            <div className="flex items-center justify-center w-12 h-12 bg-gradient-primary rounded-xl shadow-lg">
              <span className="text-2xl text-white font-bold">⚡</span>
            </div>
            <div>
              <div className="text-2xl font-black text-black">VoltageIQ</div>
              <div className="text-sm font-medium text-blue-600">FTC Analytics Platform</div>
            </div>
          </Link>
          
          <nav className="hidden md:flex items-center space-x-6">
            <Link 
              to="/" 
              className="text-black font-semibold hover:text-blue-600 transition-colors duration-200 px-3 py-2 rounded-lg hover:bg-blue-50"
            >
              Home
            </Link>
            <Link 
              to="/teams" 
              className="text-black font-semibold hover:text-blue-600 transition-colors duration-200 px-3 py-2 rounded-lg hover:bg-blue-50"
            >
              Teams
            </Link>
            <Link 
              to="/predict" 
              className="text-black font-semibold hover:text-blue-600 transition-colors duration-200 px-3 py-2 rounded-lg hover:bg-blue-50"
            >
              Match Predict
            </Link>
            <Link 
              to="/event-predict" 
              className="text-black font-semibold hover:text-blue-600 transition-colors duration-200 px-3 py-2 rounded-lg hover:bg-blue-50"
            >
              Event Predict
            </Link>
            <Link 
              to="/qualification-calculator" 
              className="text-black font-semibold hover:text-blue-600 transition-colors duration-200 px-3 py-2 rounded-lg hover:bg-blue-50"
            >
              QP Calculator
            </Link>
          </nav>
          
          <div className="flex items-center space-x-4">
            <div className="hidden lg:block">
              <div className="px-4 py-2 bg-gradient-accent rounded-full shadow-md">
                <span className="text-black font-bold text-sm">⚡ High Voltage 18263</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}