import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Home() {
  const { isAuthenticated, isFarmer } = useAuth()

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 to-primary-800 text-white relative overflow-hidden">
        {/* Subtle pattern overlay */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 relative">
          <div className="text-center">
            <h1 className="text-5xl md:text-7xl font-display font-bold mb-6 tracking-tight">
              Fresh from Farm <br />
              <span className="text-accent-400">to Store</span>
            </h1>
            <p className="text-xl md:text-2xl text-primary-100 mb-10 max-w-3xl mx-auto leading-relaxed">
              Connect directly with local farmers. Get the freshest produce at fair prices.
              No middlemen, no delays, just quality food for your business.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {!isAuthenticated ? (
                <>
                  <Link to="/register" className="btn bg-white text-primary-700 hover:bg-gray-100 text-lg px-10 py-4 shadow-xl shadow-primary-900/20">
                    Get Started
                  </Link>
                  <Link to="/login" className="btn border-2 border-white/30 text-white hover:bg-white/10 text-lg px-10 py-4 backdrop-blur-sm">
                    Sign In
                  </Link>
                </>
              ) : isFarmer ? (
                <Link to="/farmer/dashboard" className="btn bg-white text-primary-700 hover:bg-gray-100 text-lg px-10 py-4 shadow-xl shadow-primary-900/20">
                  Go to Dashboard
                </Link>
              ) : (
                <Link to="/grocer/browse" className="btn bg-white text-primary-700 hover:bg-gray-100 text-lg px-10 py-4 shadow-xl shadow-primary-900/20">
                  Browse Farms
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute -bottom-12 -left-12 w-64 h-64 bg-accent-500/20 rounded-full blur-3xl"></div>
        <div className="absolute -top-12 -right-12 w-64 h-64 bg-primary-400/20 rounded-full blur-3xl"></div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">How It Works</h2>
            <p className="text-gray-600">We've simplified the supply chain to bring farmers and businesses closer together than ever before.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-10">
            <FeatureCard
              icon="🧑‍🌾"
              title="For Farmers"
              description="List your products, manage inventory, and receive orders directly from local businesses."
              features={['Product catalog', 'Inventory tracking', 'Direct payments']}
            />
            <FeatureCard
              icon="🏪"
              title="For Grocers"
              description="Browse local farms, order fresh produce, and track deliveries all in one place."
              features={['Browse local farms', 'Easy ordering', 'Order tracking']}
            />
            <FeatureCard
              icon="🤝"
              title="Direct Connection"
              description="No middlemen means better prices for farmers and fresher produce for grocers."
              features={['Fair pricing', 'Fresh produce', 'Local support']}
            />
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-gray-50 border-y">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <p className="text-4xl font-bold text-primary-600 mb-1">500+</p>
              <p className="text-gray-500 font-medium">Local Farmers</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-primary-600 mb-1">1.2k</p>
              <p className="text-gray-500 font-medium">Grocers</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-primary-600 mb-1">15k</p>
              <p className="text-gray-500 font-medium">Orders Placed</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-primary-600 mb-1">98%</p>
              <p className="text-gray-500 font-medium">Freshness Rating</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-accent-50/50"></div>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
          <h2 className="text-4xl font-display font-bold mb-6">Ready to Grow Your Business?</h2>
          <p className="text-xl text-gray-600 mb-10">
            Join hundreds of local farmers and businesses already thriving on Farm to Grocer.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="btn-primary text-lg px-10 py-4 shadow-xl shadow-primary-600/20">
              Create Your Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

function FeatureCard({ icon, title, description, features }) {
  return (
    <div className="card p-8 group hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      <div className="text-6xl mb-6 transform group-hover:scale-110 transition-transform duration-300 inline-block">{icon}</div>
      <h3 className="text-2xl font-display font-bold mb-4 whitespace-nowrap">{title}</h3>
      <p className="text-gray-600 mb-6 leading-relaxed">{description}</p>
      <ul className="text-sm text-gray-500 space-y-3">
        {features.map((feature, i) => (
          <li key={i} className="flex items-center">
            <span className="w-5 h-5 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
              </svg>
            </span>
            {feature}
          </li>
        ))}
      </ul>
    </div>
  )
}
