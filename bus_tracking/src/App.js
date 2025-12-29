import React, { useState, useEffect, useRef } from 'react';
import { 
  MapPin, Users, Navigation, Clock, AlertCircle, User, 
  Settings, Bell, Search, X, Filter, RefreshCw, 
  Wifi, Battery, Thermometer, ChevronRight, Star,
  Heart, MessageCircle, Share2, Bookmark, TrendingUp,
  Calendar, Route, Zap, Shield, Phone, Mail,
  LogIn, Bus, School, ShieldCheck
} from 'lucide-react';
import ShinyText from './ShinyText';
import AuthPage from './AuthPage';

export default function BusTrackApp() {
  const [currentView, setCurrentView] = useState('home');
  const [selectedBus, setSelectedBus] = useState(null);
  const [busData, setBusData] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [notifications, setNotifications] = useState([
    { id: 1, type: 'arrival', message: 'Bus 2 arriving in 2 mins', time: '1m ago', read: false },
    { id: 2, type: 'alert', message: 'Bus 3 is full - alternative available', time: '5m ago', read: false },
    { id: 3, type: 'friend', message: 'Priya checked into Bus 1', time: '10m ago', read: true }
  ]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [favoriteBuses, setFavoriteBuses] = useState([1, 3]);
  const [darkMode, setDarkMode] = useState(true);
  const [savedRoutes, setSavedRoutes] = useState([
    { id: 1, name: 'Morning Class', from: 'Hostel', to: 'Academic Block', time: '8:00 AM' },
    { id: 2, name: 'Evening Return', from: 'Library', to: 'Hostel', time: '6:00 PM' }
  ]);
  const [loadingStage, setLoadingStage] = useState(1);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  
  // Login states
  const [userType, setUserType] = useState(null);
  const [loginData, setLoginData] = useState({
    studentId: '',
    driverId: '',
    adminId: '',
    password: '',
    showPassword: false
  });
  const [loginError, setLoginError] = useState('');

  const mockBusData = [
    {
      id: 1,
      number: "1",
      route: "Hostel Block → Library Gate → Academic Block",
      currentStop: "Library Gate",
      nextStop: "Academic Block",
      eta: 3,
      occupancy: 65,
      capacity: 40,
      status: "moderate",
      driver: "Rajesh Kumar",
      contact: "+91 98765 43210",
      speed: 25,
      temperature: 22,
      rating: 4.8,
      amenities: ['wifi', 'ac', 'usb'],
      stops: [
        { name: "Hostel Block", eta: 0, passed: true },
        { name: "Library Gate", eta: 3, passed: false },
        { name: "Academic Block", eta: 7, passed: false }
      ],
      position: { top: "20%", left: "20%" },
      lastUpdated: Date.now()
    },
    {
      id: 2,
      number: "2",
      route: "Main Gate → Sports Complex → Hostel 2",
      currentStop: "Sports Complex",
      nextStop: "Hostel 2",
      eta: 5,
      occupancy: 85,
      capacity: 40,
      status: "crowded",
      driver: "Amit Singh",
      contact: "+91 98765 43211",
      speed: 30,
      temperature: 24,
      rating: 4.5,
      amenities: ['wifi', 'ac'],
      stops: [
        { name: "Main Gate", eta: 0, passed: true },
        { name: "Sports Complex", eta: 5, passed: false },
        { name: "Hostel 2", eta: 10, passed: false }
      ],
      position: { top: "40%", left: "70%" },
      lastUpdated: Date.now()
    },
    {
      id: 3,
      number: "3",
      route: "Academic Block → Library → Main Gate",
      currentStop: "Academic Block",
      nextStop: "Library",
      eta: 2,
      occupancy: 95,
      capacity: 40,
      status: "full",
      driver: "Suresh Patel",
      contact: "+91 98765 43212",
      speed: 20,
      temperature: 23,
      rating: 4.9,
      amenities: ['wifi', 'ac', 'usb'],
      stops: [
        { name: "Academic Block", eta: 0, passed: true },
        { name: "Library", eta: 2, passed: false },
        { name: "Main Gate", eta: 6, passed: false }
      ],
      position: { top: "60%", left: "40%" },
      lastUpdated: Date.now()
    },
    {
      id: 4,
      number: "4",
      route: "Hostel 3 → Cafeteria → Hostel 1",
      currentStop: "Cafeteria",
      nextStop: "Hostel 1",
      eta: 7,
      occupancy: 45,
      capacity: 40,
      status: "empty",
      driver: "Priya Sharma",
      contact: "+91 98765 43213",
      speed: 28,
      temperature: 21,
      rating: 4.7,
      amenities: ['wifi', 'ac', 'usb'],
      stops: [
        { name: "Hostel 3", eta: 0, passed: true },
        { name: "Cafeteria", eta: 7, passed: false },
        { name: "Hostel 1", eta: 12, passed: false }
      ],
      position: { top: "70%", left: "60%" },
      lastUpdated: Date.now()
    }
  ];

  const friendsData = [
    { id: 1, name: "Priya Sharma", bus: "Bus 2", seat: "12A", status: "online", avatar: "PS" },
    { id: 2, name: "Amit Verma", bus: "Bus 1", seat: "8B", status: "online", avatar: "AV" },
    { id: 3, name: "Rohan Kumar", bus: "Bus 3", seat: "15A", status: "offline", avatar: "RK" },
    { id: 4, name: "Neha Gupta", bus: "Bus 4", seat: "5C", status: "online", avatar: "NG" }
  ];

  // User credentials
  const userCredentials = {
    student: {
      '20230001': 'student123',
      '20230002': 'student456',
      '20230003': 'student789'
    },
    driver: {
      'DRV001': 'driver123',
      'DRV002': 'driver456'
    },
    admin: {
      'ADMIN01': 'admin123',
      'ADMIN02': 'admin456'
    }
  };

  useEffect(() => {
    // First loading screen for 2 seconds
    const timer = setTimeout(() => {
      setLoadingStage(2);
    }, 2000);

    // Check if already logged in
    const savedUserType = localStorage.getItem('busTrackUserType');
    const savedUserId = localStorage.getItem('busTrackUserId');
    
    if (savedUserType && savedUserId) {
      setUserType(savedUserType);
      setLoadingStage(3);
      
      // Load data
      setTimeout(() => {
        setBusData(mockBusData);
        setIsLoading(false);
        setUserLocation({
          lat: 26.9124,
          lng: 75.7873,
          address: "LNMIIT Campus, Jaipur"
        });
      }, 100);
    }

    const interval = setInterval(() => {
      if (userType) {
        setBusData(prev => prev.map(bus => ({
          ...bus,
          occupancy: Math.max(20, Math.min(100, bus.occupancy + (Math.random() * 10 - 5))),
          eta: Math.max(1, Math.min(15, bus.eta + (Math.random() * 2 - 1))),
          lastUpdated: Date.now()
        })));
      }
    }, 5000);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, []);

const handleLogin = (type) => {
  let userId = '';
  let password = loginData.password;
  
  switch(type) {
    case 'student':
      userId = loginData.studentId;
      break;
    case 'driver':
      userId = loginData.driverId;
      break;
    case 'admin':
      userId = loginData.adminId;
      break;
  }
  
  if (!userId || !password) {
    setLoginError('Please enter both ID and password');
    return;
  }
  
  if (userCredentials[type] && userCredentials[type][userId] === password) {
    // Set userType first
    setUserType(type);
    setLoginError('');
    
    // Save to localStorage
    localStorage.setItem('busTrackUserType', type);
    localStorage.setItem('busTrackUserId', userId);
    
    // Use setTimeout to ensure state updates complete
    setTimeout(() => {
      setLoadingStage(3);
      setBusData(mockBusData);
      setIsLoading(false);
      setUserLocation({
        lat: 26.9124,
        lng: 75.7873,
        address: "LNMIIT Campus, Jaipur"
      });
      
      const welcomeMessages = {
        student: `Welcome Student ${userId}!`,
        driver: `Welcome Driver ${userId}!`,
        admin: `Welcome Admin ${userId}!`
      };
      alert(welcomeMessages[type]);
    }, 100);
    
  } else {
    setLoginError('Invalid ID or password');
  }
};

  const handleLogout = () => {
    setUserType(null);
    setLoadingStage(2);
    localStorage.removeItem('busTrackUserType');
    localStorage.removeItem('busTrackUserId');
    setLoginData({
      studentId: '',
      driverId: '',
      adminId: '',
      password: '',
      showPassword: false
    });
  };

  const filteredBuses = busData.filter(bus => {
    const matchesSearch = searchTerm === '' || 
      bus.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bus.route.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bus.currentStop.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || bus.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  const handleBusSelect = (busId) => {
    const bus = busData.find(b => b.id === busId);
    setSelectedBus(bus);
  };

  const handleRefresh = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 800);
  };

  const toggleFavorite = (busId) => {
    setFavoriteBuses(prev => 
      prev.includes(busId) ? prev.filter(id => id !== busId) : [...prev, busId]
    );
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  // ========== RENDER LOGIC ==========

  // First Loading Screen
  if (loadingStage === 1) {
    return <FirstLoadingScreen />;
  }

  // Auth/Login Page
  if (loadingStage === 2) {
    return (
      <AuthPage
        loginData={loginData}
        setLoginData={setLoginData}
        onLogin={handleLogin}
        loginError={loginError}
        setLoginError={setLoginError}
        darkMode={darkMode}
      />
    );
  }

  if (isLoading) {
    return <LoadingSpinner />;
  }

  // ========== MAIN APP ==========
  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-blue-50 via-white to-purple-50'}`}>
      {/* Top Navigation */}
      <nav className={`${darkMode ? 'bg-gray-800' : 'bg-white'} shadow-md sticky top-0 z-50`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <Zap className="text-white w-5 h-5" />
              </div>
              <div>
                <h1 className={`text-xl font-bold ${darkMode ? 'bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent' : 'bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent'}`}>
                  BusTrack+
                  <span className="text-xs ml-2 font-normal bg-blue-100 text-blue-600 px-2 py-0.5 rounded">
                    {userType === 'student' ? 'Student' : userType === 'driver' ? 'Driver' : 'Admin'}
                  </span>
                </h1>
                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  {userType === 'student' ? 'Campus Transit Portal' : 
                   userType === 'driver' ? 'Driver Dashboard' : 
                   'Administration Panel'}
                </p>
              </div>
            </div>
            
            <div className="hidden md:flex flex-1 max-w-md mx-8">
              <SearchBar 
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                showFilters={showFilters}
                setShowFilters={setShowFilters}
                darkMode={darkMode}
              />
            </div>
            
            <div className="flex items-center gap-2">
              <button 
                onClick={handleRefresh}
                className={`p-2 ${darkMode ? 'text-gray-300 hover:text-blue-400 hover:bg-gray-700' : 'text-gray-600 hover:text-blue-600 hover:bg-gray-100'} transition rounded-lg`}
                title="Refresh data"
              >
                <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
              <button 
                onClick={() => setDarkMode(!darkMode)}
                className={`p-2 ${darkMode ? 'text-gray-300 hover:text-yellow-400 hover:bg-gray-700' : 'text-gray-600 hover:text-blue-600 hover:bg-gray-100'} transition rounded-lg`}
                title="Toggle dark mode"
              >
                {darkMode ? '☀️' : '🌙'}
              </button>
              <div className="relative">
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className={`relative p-2 ${darkMode ? 'text-gray-300 hover:text-blue-400 hover:bg-gray-700' : 'text-gray-600 hover:text-blue-600 hover:bg-gray-100'} transition rounded-lg`}
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-5 h-5 bg-red-500 rounded-full text-white text-xs flex items-center justify-center font-bold">
                      {unreadCount}
                    </span>
                  )}
                </button>
                
                {showNotifications && (
                  <NotificationPanel 
                    notifications={notifications}
                    onClose={() => setShowNotifications(false)}
                    darkMode={darkMode}
                  />
                )}
              </div>
              <div className={`${darkMode ? 'bg-gray-700' : 'bg-gray-100'} px-3 py-1.5 rounded-lg flex items-center gap-2`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  userType === 'student' ? 'bg-green-500' :
                  userType === 'driver' ? 'bg-blue-500' :
                  'bg-purple-500'
                } text-white font-bold`}>
                  {userType === 'student' ? <School className="w-4 h-4" /> :
                   userType === 'driver' ? <Bus className="w-4 h-4" /> :
                   <ShieldCheck className="w-4 h-4" />}
                </div>
                <div className="hidden sm:block">
                  <p className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                    {localStorage.getItem('busTrackUserId')}
                  </p>
                  <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    {userType === 'student' ? 'Student' : userType === 'driver' ? 'Driver' : 'Admin'}
                  </p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
                  darkMode 
                    ? 'bg-red-900 hover:bg-red-800 text-red-200' 
                    : 'bg-red-100 hover:bg-red-200 text-red-700'
                } transition font-medium`}
              >
                <LogIn className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
        
        <div className="md:hidden px-4 pb-4">
          <SearchBar 
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            showFilters={showFilters}
            setShowFilters={setShowFilters}
            darkMode={darkMode}
          />
        </div>
      </nav>

      {showFilters && (
        <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'} border-b py-3 px-4 shadow-sm`}>
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-wrap gap-2">
              <FilterButton status="all" current={filterStatus} onClick={() => setFilterStatus('all')} label="All" />
              <FilterButton status="empty" current={filterStatus} onClick={() => setFilterStatus('empty')} label="Empty" />
              <FilterButton status="moderate" current={filterStatus} onClick={() => setFilterStatus('moderate')} label="Moderate" />
              <FilterButton status="crowded" current={filterStatus} onClick={() => setFilterStatus('crowded')} label="Crowded" />
              <FilterButton status="full" current={filterStatus} onClick={() => setFilterStatus('full')} label="Full" />
            </div>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8 pb-24 md:pb-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
          <StatCard
            icon={<MapPin className="w-4 h-4 sm:w-5 sm:h-5" />}
            title="Active Buses"
            value={busData.length}
            subtitle="Running now"
            color="blue"
            trend="+1"
            darkMode={darkMode}
          />
          <StatCard
            icon={<Users className="w-4 h-4 sm:w-5 sm:h-5" />}
            title="Passengers"
            value={busData.reduce((sum, bus) => sum + Math.round(bus.occupancy * bus.capacity / 100), 0)}
            subtitle="Total riders"
            color="purple"
            trend="+12"
            darkMode={darkMode}
          />
          <StatCard
            icon={<Clock className="w-4 h-4 sm:w-5 sm:h-5" />}
            title="Avg Wait"
            value="3 min"
            subtitle="This hour"
            color="green"
            trend="-0.5"
            darkMode={darkMode}
          />
          <StatCard
            icon={<TrendingUp className="w-4 h-4 sm:w-5 sm:h-5" />}
            title="Efficiency"
            value="94%"
            subtitle="On-time rate"
            color="orange"
            trend="+2%"
            darkMode={darkMode}
          />
        </div>

        {/* Saved Routes Quick Access */}
        {savedRoutes.length > 0 && (
          <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl shadow-lg p-6 mb-8 text-white">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Bookmark className="w-5 h-5" />
                <h2 className="text-lg font-bold">Quick Routes</h2>
              </div>
              <button className="text-sm bg-white bg-opacity-20 hover:bg-opacity-30 px-3 py-1 rounded-lg transition">
                Manage
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {savedRoutes.map(route => (
                <div key={route.id} className="bg-white bg-opacity-10 backdrop-blur-sm rounded-lg p-3 hover:bg-opacity-20 transition cursor-pointer">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold">{route.name}</p>
                      <p className="text-sm opacity-90">{route.from} → {route.to}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs opacity-75">Scheduled</p>
                      <p className="font-semibold">{route.time}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Live Map */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-8">
          <div className="p-6 border-b border-gray-100 flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-1">Live Tracking</h2>
              <p className="text-gray-600">Real-time bus locations • Updated 5s ago</p>
            </div>
          </div>
          
          <InteractiveMap 
            buses={busData} 
            userLocation={userLocation}
            onBusClick={handleBusSelect}
          />
        </div>

        {/* Bus List */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-8">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-1">All Buses</h2>
            <p className="text-gray-600">{filteredBuses.length} {filteredBuses.length === 1 ? 'bus' : 'buses'} available</p>
          </div>
          
          <div className="divide-y divide-gray-100">
            {filteredBuses.length > 0 ? (
              filteredBuses.map(bus => (
                <BusCard
                  key={bus.id}
                  bus={bus}
                  isFavorite={favoriteBuses.includes(bus.id)}
                  onToggleFavorite={toggleFavorite}
                  onClick={() => handleBusSelect(bus.id)}
                />
              ))
            ) : (
              <div className="p-12 text-center">
                <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-700 mb-2">No buses found</h3>
                <p className="text-gray-500">Try adjusting your search or filters</p>
              </div>
            )}
          </div>
        </div>

        {/* User-specific sections */}
        {userType === 'student' && (
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl shadow-lg p-8 text-white mb-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold mb-2">Friends Nearby</h2>
                <p className="text-purple-100">See who's traveling now</p>
              </div>
              <div className="flex items-center gap-2 bg-white bg-opacity-20 rounded-lg px-4 py-2">
                <Users className="w-6 h-6" />
                <span className="text-2xl font-bold">{friendsData.filter(f => f.status === 'online').length}</span>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {friendsData.map(friend => (
                <FriendCard key={friend.id} friend={friend} />
              ))}
            </div>
          </div>
        )}

        {userType === 'driver' && (
          <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl shadow-lg p-8 text-white mb-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold mb-2">Driver Dashboard</h2>
                <p className="text-blue-100">Your current shift & statistics</p>
              </div>
              <div className="flex items-center gap-2 bg-white bg-opacity-20 rounded-lg px-4 py-2">
                <Bus className="w-6 h-6" />
                <span className="text-2xl font-bold">Bus {busData.find(b => b.id === 2)?.number || 'N/A'}</span>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-xl p-4">
                <p className="text-sm opacity-90">Current Route</p>
                <p className="text-lg font-semibold mt-1">{busData.find(b => b.id === 2)?.route || 'N/A'}</p>
              </div>
              <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-xl p-4">
                <p className="text-sm opacity-90">Next Stop</p>
                <p className="text-lg font-semibold mt-1">{busData.find(b => b.id === 2)?.nextStop || 'N/A'}</p>
              </div>
              <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-xl p-4">
                <p className="text-sm opacity-90">Passengers</p>
                <p className="text-lg font-semibold mt-1">
                  {busData.find(b => b.id === 2) ? Math.round(busData.find(b => b.id === 2).occupancy * busData.find(b => b.id === 2).capacity / 100) : 0}/{busData.find(b => b.id === 2)?.capacity || 40}
                </p>
              </div>
            </div>
          </div>
        )}

        {userType === 'admin' && (
          <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl shadow-lg p-8 text-white mb-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold mb-2">Admin Overview</h2>
                <p className="text-purple-100">System-wide statistics & controls</p>
              </div>
              <div className="flex items-center gap-2 bg-white bg-opacity-20 rounded-lg px-4 py-2">
                <ShieldCheck className="w-6 h-6" />
                <span className="text-2xl font-bold">{busData.length}</span>
                <span className="text-sm">Buses Active</span>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-xl p-4">
                <p className="text-sm opacity-90">Total Passengers</p>
                <p className="text-2xl font-bold mt-1">
                  {busData.reduce((sum, bus) => sum + Math.round(bus.occupancy * bus.capacity / 100), 0)}
                </p>
              </div>
              <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-xl p-4">
                <p className="text-sm opacity-90">On-time Rate</p>
                <p className="text-2xl font-bold mt-1">94%</p>
              </div>
              <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-xl p-4">
                <p className="text-sm opacity-90">Issues Today</p>
                <p className="text-2xl font-bold mt-1">2</p>
              </div>
              <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-xl p-4">
                <p className="text-sm opacity-90">Fuel Efficiency</p>
                <p className="text-2xl font-bold mt-1">87%</p>
              </div>
            </div>
          </div>
        )}
        {/* Smart Alert */}
        <SmartAlert />
      </main>

      {selectedBus && (
        <BusDetailsModal 
          bus={selectedBus}
          onClose={() => setSelectedBus(null)}
          isFavorite={favoriteBuses.includes(selectedBus.id)}
          onToggleFavorite={toggleFavorite}
        />
      )}

      {/* Mobile Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-2 py-2 shadow-lg z-40">
        <div className="flex justify-around items-center">
          <NavButton icon={<MapPin />} label="Map" active={currentView === 'map'} onClick={() => setCurrentView('map')} />
          <NavButton icon={<Users />} label="Friends" active={currentView === 'friends'} onClick={() => setCurrentView('friends')} />
          <NavButton icon={<Route />} label="Routes" active={currentView === 'routes'} onClick={() => setCurrentView('routes')} />
          <NavButton icon={<Bell />} label="Alerts" active={currentView === 'alerts'} onClick={() => setCurrentView('alerts')} badge={unreadCount} />
          <NavButton icon={<Settings />} label="More" active={currentView === 'settings'} onClick={() => setCurrentView('settings')} />
        </div>
      </nav>
    </div>
  );
}

// ========== HELPER COMPONENTS ==========

function FirstLoadingScreen() {
  return (
    <div className="min-h-screen bg-black flex items-start justify-center pt-20">
      <h1 className="text-8xl font-bold">
        <ShinyText 
          text="UNIBUS" 
          speed={3}
          className="font-bold tracking-wider"
        />
      </h1>
    </div>
  );
}

function LoadingSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="text-center">
        <div className="relative w-20 h-20 mx-auto mb-6">
          <div className="absolute inset-0 border-4 border-blue-200 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
        </div>
        <h2 className="text-xl font-semibold text-gray-700">Loading Bus Data...</h2>
        <p className="text-gray-500 mt-2">Fetching real-time information</p>
      </div>
    </div>
  );
}

function StatCard({ icon, title, value, subtitle, color, trend, darkMode }) {
  const [isHovered, setIsHovered] = React.useState(false);

  const colorClasses = {
    blue: 'from-blue-500 to-blue-600',
    purple: 'from-purple-500 to-purple-600',
    green: 'from-green-500 to-green-600',
    orange: 'from-orange-500 to-orange-600'
  };

  const iconColorClass = colorClasses[color];

  const trendColor = trend?.startsWith('+') ? 'text-green-600' : 'text-red-600';

  return (
    <div 
      className={`${darkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded-xl shadow-md p-3 sm:p-4 hover:shadow-xl transition-all duration-300 cursor-pointer relative overflow-hidden`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex justify-between items-start mb-2 sm:mb-3">
        <div 
          className={`inline-flex p-1.5 sm:p-2 rounded-lg bg-gradient-to-br ${iconColorClass} text-white transition-all duration-300`}
          style={{
            transform: isHovered ? 'scale(1.1)' : 'scale(1)'
          }}
        >
          {icon}
        </div>
        {trend && (
          <span 
            className={`text-xs font-medium ${trendColor} ${darkMode ? 'bg-gray-600' : 'bg-gray-100'} px-1.5 sm:px-2 py-0.5 sm:py-1 rounded transition-all duration-300`}
            style={{
              transform: isHovered ? 'scale(1.05)' : 'scale(1)'
            }}
          >
            {trend}
          </span>
        )}
      </div>
      <h3 className={`${darkMode ? 'text-gray-400' : 'text-gray-600'} text-xs font-medium mb-1 transition-colors duration-300`}>{title}</h3>
      <p 
        className={`text-xl sm:text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-1 transition-all duration-300`}
        style={{
          transform: isHovered ? 'scale(1.03)' : 'scale(1)'
        }}
      >
        {value}
      </p>
      <p className={`${darkMode ? 'text-gray-500' : 'text-gray-500'} text-xs`}>{subtitle}</p>
    </div>
  );
}

function SearchBar({ searchTerm, setSearchTerm, showFilters, setShowFilters, darkMode }) {
  return (
    <div className="w-full relative">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <Search className="h-5 w-5 text-gray-400" />
      </div>
      <input
        type="text"
        className={`block w-full pl-10 pr-20 py-2.5 border ${darkMode ? 'border-gray-600 bg-gray-700 text-white placeholder-gray-400 focus:ring-blue-500' : 'border-gray-300 bg-gray-50 focus:ring-blue-500'} rounded-xl focus:outline-none focus:ring-2 focus:border-transparent transition`}
        placeholder="Search buses or stops..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
      <button
        onClick={() => setShowFilters(!showFilters)}
        className={`absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 px-3 py-1.5 text-sm rounded-lg transition ${showFilters ? (darkMode ? 'bg-blue-900 text-blue-300' : 'bg-blue-100 text-blue-600') : (darkMode ? 'bg-gray-600 text-gray-300 hover:bg-gray-500' : 'bg-gray-100 text-gray-600 hover:bg-gray-200')}`}
      >
        <Filter className="w-4 h-4" />
      </button>
    </div>
  );
}

function FilterButton({ status, current, onClick, label }) {
  const isActive = current === status;
  const configs = {
    all: 'bg-gray-100 hover:bg-gray-200 text-gray-700',
    empty: 'bg-green-100 hover:bg-green-200 text-green-700',
    moderate: 'bg-yellow-100 hover:bg-yellow-200 text-yellow-700',
    crowded: 'bg-orange-100 hover:bg-orange-200 text-orange-700',
    full: 'bg-red-100 hover:bg-red-200 text-red-700'
  };

  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-full font-medium text-sm transition ${isActive ? 'ring-2 ring-offset-2 ring-blue-500' : ''} ${configs[status]}`}
    >
      {label}
    </button>
  );
}

function InteractiveMap({ buses, userLocation, onBusClick }) {
  return (
    <div className="relative h-96 bg-gradient-to-br from-blue-100 to-purple-100">
      <div className="absolute inset-0 opacity-10">
        <svg width="100%" height="100%">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="gray" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <div className="absolute inset-0">
        {/* Buildings */}
        <MapBuilding top="10%" left="10%" name="Hostel Block" type="boarding" />
        <MapBuilding top="50%" left="25%" name="Library" type="drop" />
        <MapBuilding top="70%" right="15%" name="Academic Block" type="main" />
        <MapBuilding top="40%" right="25%" name="Sports Complex" type="facility" />
        
        {/* User Location */}
        {userLocation && (
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10">
            <div className="relative">
              <div className="w-4 h-4 bg-blue-600 rounded-full border-4 border-white shadow-lg"></div>
              <div className="absolute inset-0 w-4 h-4 bg-blue-400 rounded-full animate-ping"></div>
              <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 whitespace-nowrap text-xs bg-blue-600 text-white px-2 py-1 rounded font-medium">
                You
              </div>
            </div>
          </div>
        )}

        {/* Bus Markers */}
        {buses.map(bus => (
          <div 
            key={bus.id} 
            className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer hover:scale-110 transition-all duration-200 z-20"
            style={{ top: bus.position.top, left: bus.position.left }}
            onClick={() => onBusClick(bus.id)}
          >
            <div className="relative group">
              <div className={`${
                bus.status === 'empty' ? 'bg-green-500 shadow-green-300' :
                bus.status === 'moderate' ? 'bg-yellow-500 shadow-yellow-300' :
                bus.status === 'crowded' ? 'bg-orange-500 shadow-orange-300' :
                'bg-red-500 shadow-red-300'
              } text-white rounded-xl w-14 h-14 flex items-center justify-center font-bold shadow-lg border-3 border-white group-hover:shadow-2xl transition-all`}>
                <span className="text-lg">{bus.number}</span>
              </div>
              <div className="absolute -top-2 -right-2 bg-white rounded-full px-2 py-0.5 text-xs font-bold shadow border border-gray-200">
                {Math.round(bus.occupancy)}%
              </div>
              <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-current rounded-full opacity-50 animate-pulse"></div>
            </div>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-sm rounded-xl p-3 shadow-lg">
        <div className="text-xs font-semibold text-gray-700 mb-2">Status</div>
        <div className="space-y-1.5">
          {[
            { color: 'bg-green-500', label: 'Empty' },
            { color: 'bg-yellow-500', label: 'Moderate' },
            { color: 'bg-orange-500', label: 'Crowded' },
            { color: 'bg-red-500', label: 'Full' }
          ].map(({ color, label }) => (
            <div key={label} className="flex items-center gap-2 text-xs">
              <div className={`w-3 h-3 ${color} rounded-full`}></div>
              <span className="text-gray-700">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function MapBuilding({ top, left, right, name, type }) {
  const typeConfig = {
    boarding: { icon: '🏠', color: 'bg-blue-600' },
    drop: { icon: '📚', color: 'bg-purple-600' },
    main: { icon: '🏛️', color: 'bg-indigo-600' },
    facility: { icon: '⚽', color: 'bg-green-600' }
  };
  
  const config = typeConfig[type] || typeConfig.main;
  const position = right ? { top, right } : { top, left };

  return (
    <div className="absolute" style={position}>
      <div className={`${config.color} text-white p-3 rounded-lg shadow-lg backdrop-blur-sm`}>
        <div className="text-lg mb-1">{config.icon}</div>
        <div className="text-xs font-bold whitespace-nowrap">{name}</div>
      </div>
    </div>
  );
}

function BusCard({ bus, isFavorite, onToggleFavorite, onClick }) {
  const statusConfig = {
    empty: { color: 'bg-green-500', text: 'Empty', textColor: 'text-green-700', bgColor: 'bg-green-50' },
    moderate: { color: 'bg-yellow-500', text: 'Moderate', textColor: 'text-yellow-700', bgColor: 'bg-yellow-50' },
    crowded: { color: 'bg-orange-500', text: 'Crowded', textColor: 'text-orange-700', bgColor: 'bg-orange-50' },
    full: { color: 'bg-red-500', text: 'Full', textColor: 'text-red-700', bgColor: 'bg-red-50' }
  };

  const config = statusConfig[bus.status];
  const percentage = Math.round((bus.occupancy / bus.capacity) * 100);

  return (
    <div className="p-6 hover:bg-gray-50 transition group">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-4 flex-1" onClick={onClick} role="button" tabIndex={0}>
          <div className="relative">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center group-hover:scale-105 transition-transform shadow-lg">
              <span className="text-white font-bold text-2xl">{bus.number}</span>
            </div>
            <div className="absolute -bottom-1 -right-1 bg-yellow-400 rounded-full p-1">
              <Star className="w-3 h-3 text-white fill-current" style={{ opacity: isFavorite ? 1 : 0 }} />
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-lg font-bold text-gray-900">Bus {bus.number}</h3>
              <div className="flex items-center gap-1 text-xs text-yellow-600">
                <Star className="w-3 h-3 fill-current" />
                <span>{bus.rating}</span>
              </div>
            </div>
            <p className="text-sm text-gray-600 line-clamp-1 mb-2">{bus.route}</p>
            <div className="flex flex-wrap gap-2">
              {bus.amenities.includes('wifi') && <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full flex items-center gap-1"><Wifi className="w-3 h-3" />WiFi</span>}
              {bus.amenities.includes('ac') && <span className="text-xs bg-green-50 text-green-600 px-2 py-0.5 rounded-full flex items-center gap-1"><Thermometer className="w-3 h-3" />{bus.temperature}°C</span>}
              {bus.amenities.includes('usb') && <span className="text-xs bg-purple-50 text-purple-600 px-2 py-0.5 rounded-full flex items-center gap-1"><Battery className="w-3 h-3" />USB</span>}
            </div>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className={`px-3 py-1 ${config.bgColor} ${config.textColor} rounded-full text-sm font-medium whitespace-nowrap`}>
            {config.text}
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(bus.id);
            }}
            className="p-2 hover:bg-gray-100 rounded-full transition"
          >
            <Heart className={`w-5 h-5 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-400'}`} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        <div>
          <p className="text-xs text-gray-500 mb-1">Current Stop</p>
          <p className="text-sm font-semibold text-gray-900">{bus.currentStop}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-1">Next Stop</p>
          <p className="text-sm font-semibold text-gray-900">{bus.nextStop}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-1">Arrival Time</p>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-semibold text-gray-900">{Math.round(bus.eta)} min</span>
          </div>
        </div>
        <div>
          <p className="text-xs text-gray-500 mb-1">Occupancy</p>
          <p className="text-sm font-semibold text-gray-900">
            {Math.round(bus.occupancy * bus.capacity / 100)}/{bus.capacity}
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Capacity: {percentage}%</span>
          <span className="font-medium">{Math.round(bus.occupancy * bus.capacity / 100)} passengers</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
          <div 
            className={`h-full ${config.color} transition-all duration-500`}
            style={{ width: `${percentage}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
}

function FriendCard({ friend }) {
  return (
    <div className="bg-white bg-opacity-10 backdrop-blur-md rounded-xl p-4 hover:bg-opacity-20 transition border border-white border-opacity-20">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-12 h-12 bg-gradient-to-br from-white to-purple-100 rounded-full flex items-center justify-center text-purple-600 font-bold">
              {friend.avatar}
            </div>
            <div className={`absolute -bottom-1 -right-1 w-4 h-4 ${friend.status === 'online' ? 'bg-green-400' : 'bg-gray-400'} rounded-full border-2 border-white`}></div>
          </div>
          <div>
            <p className="font-semibold text-white">{friend.name}</p>
            <p className="text-sm text-purple-100">{friend.bus} • Seat {friend.seat}</p>
          </div>
        </div>
        <button className="text-white hover:scale-110 transition">
          <MessageCircle className="w-5 h-5" />
        </button>
      </div>
      <div className="flex gap-2">
        <button className="flex-1 text-sm bg-white bg-opacity-20 hover:bg-opacity-30 px-3 py-2 rounded-lg transition font-medium">
          Track
        </button>
        <button className="flex-1 text-sm bg-white bg-opacity-20 hover:bg-opacity-30 px-3 py-2 rounded-lg transition font-medium">
          Share Ride
        </button>
      </div>
    </div>
  );
}

function SmartAlert() {
  return (
    <div className="bg-gradient-to-r from-orange-50 to-red-50 border-l-4 border-orange-500 rounded-xl p-6 shadow-md">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0">
          <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center">
            <AlertCircle className="w-6 h-6 text-white" />
          </div>
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-bold text-orange-900 mb-2">Bus 3 is Full!</h3>
          <p className="text-orange-800 mb-4">Alternative options available. 3 students are heading to the Library - join them and split costs!</p>
          <div className="flex flex-wrap gap-3">
            <button className="bg-orange-500 hover:bg-orange-600 text-white font-medium px-6 py-2.5 rounded-lg transition shadow-md hover:shadow-lg">
              Find Ride Partners
            </button>
            <button className="bg-white hover:bg-orange-50 text-orange-600 font-medium px-6 py-2.5 rounded-lg transition border-2 border-orange-500">
              Set Alert
            </button>
            <button className="bg-white hover:bg-orange-50 text-orange-600 font-medium px-6 py-2.5 rounded-lg transition border-2 border-orange-200">
              View Next Bus
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function NotificationPanel({ notifications, onClose, darkMode }) {
  return (
    <div className={`absolute right-0 top-full mt-2 w-80 ${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-2xl border ${darkMode ? 'border-gray-700' : 'border-gray-200'} z-50`}>
      <div className={`p-4 border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'} flex items-center justify-between`}>
        <h3 className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Notifications</h3>
        <button onClick={onClose} className={`p-1 ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} rounded-full`}>
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="max-h-96 overflow-y-auto">
        {notifications.map(notif => (
          <div key={notif.id} className={`p-4 border-b ${darkMode ? 'border-gray-700' : 'border-gray-100'} ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'} transition ${!notif.read ? (darkMode ? 'bg-gray-750' : 'bg-blue-50') : ''}`}>
            <div className="flex items-start gap-3">
              <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${!notif.read ? 'bg-blue-500' : (darkMode ? 'bg-gray-600' : 'bg-gray-300')}`}></div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${darkMode ? 'text-gray-200' : 'text-gray-900'} mb-1`}>{notif.message}</p>
                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{notif.time}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className={`p-3 border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
        <button className={`w-full text-sm ${darkMode ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'} font-medium`}>
          View All Notifications
        </button>
      </div>
    </div>
  );
}

function BusDetailsModal({ bus, onClose, isFavorite, onToggleFavorite }) {
  if (!bus) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-t-2xl">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white bg-opacity-20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                <span className="text-white font-bold text-2xl">{bus.number}</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold mb-1">Bus {bus.number}</h2>
                <p className="text-blue-100">{bus.route}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => onToggleFavorite(bus.id)}
                className="p-2 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full transition"
              >
                <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
              </button>
              <button 
                onClick={onClose}
                className="p-2 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-5">
              <h3 className="font-semibold text-gray-700 mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-blue-600" />
                Driver Information
              </h3>
              <div className="space-y-3">
                <p className="text-lg font-bold text-gray-900">{bus.driver}</p>
                <div className="flex items-center gap-2 text-gray-700">
                  <Phone className="w-4 h-4" />
                  <span>{bus.contact}</span>
                </div>
                <div className="flex items-center gap-1 text-yellow-600">
                  <Star className="w-4 h-4 fill-current" />
                  <span className="font-semibold">{bus.rating}</span>
                  <span className="text-gray-500 text-sm ml-1">(248 rides)</span>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-5">
              <h3 className="font-semibold text-gray-700 mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-purple-600" />
                Bus Status
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Speed</span>
                  <span className="font-semibold">{bus.speed} km/h</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Temperature</span>
                  <span className="font-semibold">{bus.temperature}°C AC</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Last Updated</span>
                  <span className="font-semibold text-green-600">Live</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-5 mb-6">
            <h3 className="font-semibold text-gray-700 mb-4 flex items-center gap-2">
              <Route className="w-5 h-5 text-indigo-600" />
              Route Progress
            </h3>
            <div className="space-y-4">
              {bus.stops.map((stop, idx) => (
                <div key={idx} className="flex items-center gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`w-4 h-4 rounded-full ${stop.passed ? 'bg-green-500' : 'bg-gray-300'} border-2 border-white shadow`}></div>
                    {idx < bus.stops.length - 1 && (
                      <div className={`w-0.5 h-8 ${stop.passed ? 'bg-green-300' : 'bg-gray-300'}`}></div>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className={`font-semibold ${stop.passed ? 'text-gray-500' : 'text-gray-900'}`}>
                      {stop.name}
                    </p>
                    <p className="text-sm text-gray-600">
                      {stop.passed ? 'Completed' : `${Math.round(stop.eta)} min`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <button className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold py-3 rounded-xl hover:shadow-lg transition">
              Track Live
            </button>
            <button className="flex-1 border-2 border-blue-600 text-blue-600 font-semibold py-3 rounded-xl hover:bg-blue-50 transition">
              Set Reminder
            </button>
            <button className="p-3 border-2 border-gray-300 text-gray-600 rounded-xl hover:bg-gray-50 transition">
              <Share2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function NavButton({ icon, label, active, onClick, badge }) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition relative ${
        active ? 'text-blue-600 bg-blue-50' : 'text-gray-600 hover:text-blue-600'
      }`}
    >
      <div className="relative">
        {React.cloneElement(icon, { className: 'w-6 h-6' })}
        {badge > 0 && (
          <span className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
            {badge}
          </span>
        )}
      </div>
      <span className="text-xs font-medium">{label}</span>
    </button>
  );
}


function MoreMenuModal({ darkMode, onClose }) {
  const menuItems = [
    {
      icon: <Search className="w-6 h-6" />,
      title: 'Lost & Found',
      description: 'Report or find lost items',
      color: 'from-orange-500 to-red-500',
      action: () => console.log('Lost & Found')
    },
    {
      icon: <Settings className="w-6 h-6" />,
      title: 'Settings',
      description: 'App preferences & account',
      color: 'from-gray-500 to-gray-600',
      action: () => console.log('Settings')
    },
    {
      icon: <Bell className="w-6 h-6" />,
      title: 'Notification Settings',
      description: 'Manage your alerts',
      color: 'from-blue-500 to-indigo-500',
      action: () => console.log('Notifications')
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: 'Manage Friends',
      description: 'Add or remove friends',
      color: 'from-purple-500 to-pink-500',
      action: () => console.log('Friends')
    },
    {
      icon: <Star className="w-6 h-6" />,
      title: 'Saved Routes',
      description: 'Your favorite routes',
      color: 'from-yellow-500 to-orange-500',
      action: () => console.log('Routes')
    },
    {
      icon: <MessageCircle className="w-6 h-6" />,
      title: 'Feedback',
      description: 'Send us your suggestions',
      color: 'from-green-500 to-teal-500',
      action: () => console.log('Feedback')
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: 'Privacy & Safety',
      description: 'Your data & security',
      color: 'from-indigo-500 to-purple-500',
      action: () => console.log('Privacy')
    },
    {
      icon: <Phone className="w-6 h-6" />,
      title: 'Emergency Contacts',
      description: 'Quick access to help',
      color: 'from-red-500 to-pink-500',
      action: () => console.log('Emergency')
    },
    {
      icon: <Calendar className="w-6 h-6" />,
      title: 'Schedule',
      description: 'View bus timetables',
      color: 'from-cyan-500 to-blue-500',
      action: () => console.log('Schedule')
    }
  ];

  return (  <div 
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end md:items-center md:justify-center"
      onClick={onClose}
    >
      <div 
        className={`${darkMode ? 'bg-gray-800' : 'bg-white'} w-full md:max-w-2xl md:rounded-2xl rounded-t-3xl max-h-[85vh] overflow-y-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`sticky top-0 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-b p-6 flex justify-between items-center`}>
          <div>
            <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>More Options</h2>
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Additional features & settings</p>
          </div>
          <button 
            onClick={onClose}
            className={`p-2 ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} rounded-full transition`}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Menu Items */}
        <div className="p-4">
          <div className="grid grid-cols-1 gap-3">
            {menuItems.map((item, index) => (
              <button
                key={index}
                onClick={() => {
                  item.action();
                  onClose();
                }}
                className={`${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-50 hover:bg-gray-100'} rounded-xl p-4 transition-all duration-300 flex items-center gap-4 group`}
              >
                <div className={`w-12 h-12 bg-gradient-to-br ${item.color} rounded-xl flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform`}>
                  {item.icon}
                </div>
                <div className="flex-1 text-left">
                  <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{item.title}</h3>
                  <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{item.description}</p>
                </div>
                <ChevronRight className={`w-5 h-5 ${darkMode ? 'text-gray-500' : 'text-gray-400'} group-hover:translate-x-1 transition-transform`} />
              </button>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className={`${darkMode ? 'border-gray-700' : 'border-gray-200'} border-t p-6 text-center`}>
          <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            BusTrack+ v1.0.0 • Made with ❤️ for Campus
          </p>
        </div>
      </div>
    </div>
  );
}

