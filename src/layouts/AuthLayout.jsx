import { Outlet } from 'react-router-dom';
import { HiAcademicCap } from 'react-icons/hi';

const AuthLayout = () => {
  return (
    <div className="min-h-screen bg-dark-950 flex">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-900 via-dark-900 to-dark-950 items-center justify-center p-12">
        <div className="max-w-md text-center">
          <div className="w-24 h-24 rounded-2xl bg-white/10 backdrop-blur flex items-center justify-center mx-auto mb-8">
            <HiAcademicCap className="w-14 h-14 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-4">
            AI-Powered Learning Analytics
          </h1>
          <p className="text-lg text-dark-300">
            Transform your learning experience with personalized insights, intelligent recommendations, and comprehensive progress tracking.
          </p>
          <div className="mt-12 grid grid-cols-3 gap-4 text-center">
            <div className="p-4">
              <div className="text-3xl font-bold text-primary-400">AI</div>
              <div className="text-sm text-dark-400">Powered</div>
            </div>
            <div className="p-4">
              <div className="text-3xl font-bold text-secondary-400">24/7</div>
              <div className="text-sm text-dark-400">Available</div>
            </div>
            <div className="p-4">
              <div className="text-3xl font-bold text-accent-400">100%</div>
              <div className="text-sm text-dark-400">Personalized</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Auth Forms */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
