import { Outlet, Link } from 'react-router-dom'

function TopNav() {
  return (
    <header className="bg-white shadow-lg sticky top-0 z-50 border-b-4 border-transparent">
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
            <Link to="/teams" className="text-black font-semibold hover:text-blue-600 transition-colors duration-200 px-3 py-2 rounded-lg hover:bg-blue-50">Teams</Link>
            <Link to="/predict" className="text-black font-semibold hover:text-blue-600 transition-colors duration-200 px-3 py-2 rounded-lg hover:bg-blue-50">Match Predict</Link>
            <Link to="/event-predict" className="text-black font-semibold hover:text-blue-600 transition-colors duration-200 px-3 py-2 rounded-lg hover:bg-blue-50">Event Predict</Link>
            <Link to="/qualification-calculator" className="text-black font-semibold hover:text-blue-600 transition-colors duration-200 px-3 py-2 rounded-lg hover:bg-blue-50">QP Calculator</Link>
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

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <TopNav />
      <main className="mx-auto min-h-[calc(100vh-80px)] max-w-7xl px-6 py-8">
        {children}
        <Outlet />
      </main>
      <footer className="bg-white py-12 text-center shadow-lg relative border-t-4 border-transparent">
        <div className="absolute top-0 left-0 right-0 h-1.5 flowing-aqua-gradient"></div>
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col items-center space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold">⚡</span>
              </div>
              <span className="text-xl font-black text-black">VoltageIQ</span>
            </div>
            <div className="px-6 py-3 bg-gradient-accent rounded-full shadow-lg">
              <span className="text-black font-bold">Powered by High Voltage 18263</span>
            </div>
            <p className="text-gray-600 text-sm max-w-md">
              Advanced FTC analytics platform providing real-time data and competitive intelligence for serious robotics teams.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}