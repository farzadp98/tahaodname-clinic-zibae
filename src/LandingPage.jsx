import React from 'react';
import BotoxForm from './BotoxForm';

export default function LandingPage() {
  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col transition-all duration-500 ease-in-out">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        {/* Floating Circles */}
        <div className="absolute top-20 left-20 w-32 h-32 bg-blue-200 rounded-full opacity-25 animate-pulse"></div>
        <div className="absolute top-40 right-32 w-24 h-24 bg-indigo-200 rounded-full opacity-30 animate-bounce" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-32 left-1/4 w-40 h-40 bg-slate-200 rounded-full opacity-20 animate-ping" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/2 right-1/4 w-20 h-20 bg-blue-300 rounded-full opacity-35 animate-pulse" style={{ animationDelay: '0.5s' }}></div>
        <div className="absolute bottom-20 right-20 w-28 h-28 bg-indigo-300 rounded-full opacity-25 animate-bounce" style={{ animationDelay: '1.5s' }}></div>
        
        {/* Additional Floating Elements */}
        <div className="absolute top-1/3 left-1/3 w-16 h-16 bg-slate-200 rounded-full opacity-20 animate-pulse" style={{ animationDelay: '0.8s' }}></div>
        <div className="absolute bottom-1/3 right-1/3 w-12 h-12 bg-blue-200 rounded-full opacity-25 animate-bounce" style={{ animationDelay: '1.2s' }}></div>
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"></div>
        
        {/* Animated Lines */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-300 to-transparent animate-pulse"></div>
        <div className="absolute bottom-0 right-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-300 to-transparent animate-pulse" style={{ animationDelay: '1s' }}></div>
        
        {/* Diagonal Lines */}
        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-transparent via-slate-300 to-transparent opacity-15 animate-pulse" style={{ animationDelay: '0.3s' }}></div>
        <div className="absolute top-0 right-0 w-1 h-full bg-gradient-to-b from-transparent via-blue-300 to-transparent opacity-15 animate-pulse" style={{ animationDelay: '0.7s' }}></div>
      </div>
      
      {/* Content */}
      <div className="relative z-10 flex flex-col min-h-screen">
      {/* Header */}
      <header className="bg-blue-700 text-white p-4 shadow-md transition-all duration-500 ease-in-out header-with-waves">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bol md:text-3xl lg:text-4xl" >  فرم تعهد نامه کلینیک های زیبایی
          </h1>
          
        </div>
      </header>

      {/* Main Content / Hero Section */}
      <main className="flex-grow flex items-center justify-center py-10 transition-all duration-500 ease-in-out">
        <div className="w-full mx-auto px-4 sm:px-6 lg:px-8" style={{ maxWidth: "98%" }}>
          {/* Optional: Add a hero section or introduction here */}
          <div className="text-center mb-8">
            <h2 className="text-4xl font-extrabold text-gray-900 sm:text-5xl lg:text-6xl transition-all duration-500 ease-in-out">
              فرم جامع خود اظهاری پزشکی
            </h2>
            <p className="mt-4 text-xl text-gray-600 transition-all duration-500 ease-in-out">
              لطفاً فرم زیر را جهت تکمیل اطلاعات شخصی و پزشکی خود پر نمایید.
            </p>
          </div>
          <BotoxForm />
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-blue-700 text-white p-4 text-center mt-auto transition-all duration-500 ease-in-out footer-with-waves">
        <p>&copy; farzad pooladi   . تمامی حقوق محفوظ است.</p>
      </footer>
      </div>
    </div>
  );
} 