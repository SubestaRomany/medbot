/**
 * Main App Component for MedBot Frontend
 * Handles routing, authentication state, and main application layout
 */

import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LoginForm from './components/auth/LoginForm';
import RegisterForm from './components/auth/RegisterForm';
import Dashboard from './components/dashboard/Dashboard';
import { Stethoscope, Heart, Brain, Shield } from 'lucide-react';
import './App.css';

// Loading component
const LoadingScreen = () => (
  <div className="min-h-screen medbot-gradient flex items-center justify-center">
    <div className="text-center">
      <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
        <Stethoscope className="w-8 h-8 text-white" />
      </div>
      <h2 className="text-2xl font-bold text-white mb-2">MedBot</h2>
      <p className="text-white/80">جاري التحميل...</p>
    </div>
  </div>
);

// Welcome/Landing component for unauthenticated users
const WelcomePage = ({ onShowLogin, onShowRegister }) => (
  <div className="min-h-screen medbot-gradient">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <header className="py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center mr-4">
              <Stethoscope className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">MedBot</h1>
              <p className="text-white/80">نظام تحليل الأعراض الطبية الذكي</p>
            </div>
          </div>
          
          <div className="flex space-x-4">
            <button
              onClick={onShowLogin}
              className="bg-white/20 hover:bg-white/30 text-white px-6 py-2 rounded-lg transition-colors duration-200"
            >
              تسجيل الدخول
            </button>
            <button
              onClick={onShowRegister}
              className="bg-white text-blue-600 hover:bg-white/90 px-6 py-2 rounded-lg transition-colors duration-200 font-medium"
            >
              إنشاء حساب
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="py-20 text-center">
        <h2 className="text-5xl font-bold text-white mb-6">
          مرحباً بك في MedBot
        </h2>
        <p className="text-xl text-white/90 mb-12 max-w-3xl mx-auto leading-relaxed">
          نظام ذكي لتحليل الأعراض الطبية وتوجيهك للتخصص المناسب. 
          أدخل أعراضك واحصل على توصيات طبية مدروسة بناءً على تحليل متقدم.
        </p>
        
        <div className="flex justify-center space-x-6 mb-16">
          <button
            onClick={onShowRegister}
            className="bg-white text-blue-600 hover:bg-white/90 px-8 py-4 rounded-lg transition-colors duration-200 font-bold text-lg"
          >
            ابدأ الآن مجاناً
          </button>
          <button
            onClick={onShowLogin}
            className="bg-white/20 hover:bg-white/30 text-white px-8 py-4 rounded-lg transition-colors duration-200 font-bold text-lg border border-white/30"
          >
            لديك حساب؟ ادخل
          </button>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-16">
        <h3 className="text-3xl font-bold text-white text-center mb-12">
          لماذا تختار MedBot؟
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="medbot-card p-8 text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Brain className="w-8 h-8 text-blue-600" />
            </div>
            <h4 className="text-xl font-bold medbot-text-primary mb-4">
              تحليل ذكي
            </h4>
            <p className="medbot-text-secondary leading-relaxed">
              خوارزمية متطورة تحلل الأعراض وتقدم توصيات دقيقة بناءً على قاعدة معرفية طبية واسعة
            </p>
          </div>

          <div className="medbot-card p-8 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Heart className="w-8 h-8 text-green-600" />
            </div>
            <h4 className="text-xl font-bold medbot-text-primary mb-4">
              سهل الاستخدام
            </h4>
            <p className="medbot-text-secondary leading-relaxed">
              واجهة بسيطة وسهلة تمكنك من إدخال الأعراض والحصول على النتائج في دقائق معدودة
            </p>
          </div>

          <div className="medbot-card p-8 text-center">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Shield className="w-8 h-8 text-purple-600" />
            </div>
            <h4 className="text-xl font-bold medbot-text-primary mb-4">
              آمن وموثوق
            </h4>
            <p className="medbot-text-secondary leading-relaxed">
              حماية كاملة لبياناتك الطبية مع الالتزام بأعلى معايير الخصوصية والأمان
            </p>
          </div>
        </div>
      </div>

      {/* How it works */}
      <div className="py-16">
        <h3 className="text-3xl font-bold text-white text-center mb-12">
          كيف يعمل النظام؟
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold text-xl">
              1
            </div>
            <h4 className="text-xl font-bold text-white mb-3">أدخل الأعراض</h4>
            <p className="text-white/80">
              اكتب وصفاً مفصلاً للأعراض التي تشعر بها
            </p>
          </div>

          <div className="text-center">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold text-xl">
              2
            </div>
            <h4 className="text-xl font-bold text-white mb-3">احصل على التحليل</h4>
            <p className="text-white/80">
              النظام يحلل الأعراض ويقدم توصيات مدروسة
            </p>
          </div>

          <div className="text-center">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 text-white font-bold text-xl">
              3
            </div>
            <h4 className="text-xl font-bold text-white mb-3">راجع الطبيب</h4>
            <p className="text-white/80">
              توجه للتخصص المناسب بناءً على التوصية
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-8 border-t border-white/20">
        <div className="text-center text-white/60">
          <p>&copy; 2024 MedBot. جميع الحقوق محفوظة.</p>
          <p className="mt-2 text-sm">
            هذا النظام للاستشارة الأولية فقط وليس بديلاً عن الاستشارة الطبية المتخصصة
          </p>
        </div>
      </footer>
    </div>
  </div>
);

// Main App Content Component
const AppContent = () => {
  const { user, loading } = useAuth();
  const [authMode, setAuthMode] = useState(null); // null, 'login', 'register'

  if (loading) {
    return <LoadingScreen />;
  }

  if (user) {
    return <Dashboard />;
  }

  if (authMode === 'login') {
    return (
      <div className="min-h-screen medbot-gradient flex items-center justify-center p-4">
        <LoginForm
          onSwitchToRegister={() => setAuthMode('register')}
          onLoginSuccess={() => setAuthMode(null)}
        />
      </div>
    );
  }

  if (authMode === 'register') {
    return (
      <div className="min-h-screen medbot-gradient flex items-center justify-center p-4">
        <RegisterForm
          onSwitchToLogin={() => setAuthMode('login')}
          onRegisterSuccess={() => setAuthMode(null)}
        />
      </div>
    );
  }

  return (
    <WelcomePage
      onShowLogin={() => setAuthMode('login')}
      onShowRegister={() => setAuthMode('register')}
    />
  );
};

// Main App Component
function App() {
  return (
    <AuthProvider>
      <div className="App">
        <AppContent />
      </div>
    </AuthProvider>
  );
}

export default App;