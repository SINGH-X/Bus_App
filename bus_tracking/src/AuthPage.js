import React, { useState } from 'react';
import Particles from './Particles';

const AuthPage = ({ loginData, setLoginData, onLogin, loginError, darkMode, setLoginError }) => {
  const [selectedType, setSelectedType] = useState('student');
  
  const userTypes = [
    { id: 'student', icon: '👨‍🎓', label: 'Student', color: 'from-green-500 to-emerald-600' },
    { id: 'driver', icon: '🚌', label: 'Driver', color: 'from-blue-500 to-cyan-600' },
    { id: 'admin', icon: '👨‍💼', label: 'Administration', color: 'from-purple-500 to-pink-600' }
  ];

  const handleInputChange = (field, value) => {
    setLoginData(prev => ({
      ...prev,
      [field]: value
    }));
    if (loginError && setLoginError) setLoginError('');
  };

  const togglePasswordVisibility = () => {
    setLoginData(prev => ({
      ...prev,
      showPassword: !prev.showPassword
    }));
  };

  const getPlaceholder = () => {
    switch(selectedType) {
      case 'student': return 'Enter Student ID (e.g., 20230001)';
      case 'driver': return 'Enter Driver ID (e.g., DRV001)';
      case 'admin': return 'Enter Admin ID (e.g., ADMIN01)';
      default: return 'Enter your ID';
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-black relative overflow-hidden">
      {/* Particle Background */}
      <div className="absolute inset-0 z-0">
        <Particles
          particleColors={['#ffffff', '#3b82f6', '#8b5cf6']}
          particleCount={5000}
          particleSpread={15}
          speed={0.1}
          particleBaseSize={80}
          moveParticlesOnHover={true}
          alphaParticles={true}
          disableRotation={false}
        />
      </div>

      {/* Login Card */}
      <div className="w-full max-w-md rounded-2xl shadow-2xl bg-gray-900/90 backdrop-blur-sm border border-gray-800 p-8 relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">UNIBUS</h1>
          <p className="text-gray-400 mt-2">Campus Transit Portal</p>
        </div>

        {/* User Type Selection */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {userTypes.map((type) => (
            <button
              key={type.id}
              onClick={() => setSelectedType(type.id)}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl transition-all ${
                selectedType === type.id
                  ? `bg-gradient-to-br ${type.color} text-white shadow-lg`
                  : 'bg-gray-800/80 text-gray-300 hover:bg-gray-700/80 backdrop-blur-sm'
              }`}
            >
              <span className="text-2xl">{type.icon}</span>
              <span className="text-sm font-medium">{type.label}</span>
            </button>
          ))}
        </div>

        {/* Login Form */}
        <div className="space-y-4">
          {/* ID Input */}
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-300">
              {selectedType === 'student' ? 'Student ID' : 
               selectedType === 'driver' ? 'Driver ID' : 
               'Admin ID'}
            </label>
            <input
              type="text"
              value={loginData[`${selectedType}Id`]}
              onChange={(e) => handleInputChange(`${selectedType}Id`, e.target.value)}
              placeholder={getPlaceholder()}
              className="w-full px-4 py-3 rounded-lg border border-gray-700 bg-gray-800/80 text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition backdrop-blur-sm"
            />
          </div>

          {/* Password Input */}
          <div>
            <label className="block text-sm font-medium mb-2 text-gray-300">
              Password
            </label>
            <div className="relative">
              <input
                type={loginData.showPassword ? "text" : "password"}
                value={loginData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                placeholder="Enter password"
                className="w-full px-4 py-3 rounded-lg border border-gray-700 bg-gray-800/80 text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition pr-12 backdrop-blur-sm"
              />
              <button
                type="button"
                onClick={togglePasswordVisibility}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-300"
              >
                {loginData.showPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          {/* Error Message */}
          {loginError && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg backdrop-blur-sm">
              <p className="text-red-400 text-sm">{loginError}</p>
            </div>
          )}

          {/* Demo Credentials */}
          <div className="p-3 rounded-lg text-sm bg-gray-800/80 border border-gray-700 backdrop-blur-sm">
            <p className="font-medium mb-1 text-blue-300">Demo Credentials:</p>
            <p className="text-gray-400">
              Student: 20230001 / student123<br />
              Driver: DRV001 / driver123<br />
              Admin: ADMIN01 / admin123
            </p>
          </div>

          {/* Login Button */}
          <button
            onClick={() => onLogin(selectedType)}
            className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:opacity-90 transition shadow-lg hover:shadow-xl backdrop-blur-sm"
          >
            Login as {selectedType === 'student' ? 'Student' : selectedType === 'driver' ? 'Driver' : 'Admin'}
          </button>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-6 border-t border-gray-800 text-center text-gray-500">
          <p className="text-sm">University Campus Transit System</p>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
