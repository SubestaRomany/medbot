
import React, { useState } from 'react';
import { Eye, EyeOff, UserPlus, User, Mail, Lock, Calendar, Users } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const RegisterForm = ({ onSwitchToLogin, onRegisterSuccess }) => {
  const { register, loading } = useAuth();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    password_confirm: '',
    first_name: '',
    last_name: '',
    age: '',
    gender: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.username.trim()) {
      newErrors.username = 'اسم المستخدم مطلوب';
    } else if (formData.username.length < 3) {
      newErrors.username = 'اسم المستخدم يجب أن يكون 3 أحرف على الأقل';
    } else if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      newErrors.username = 'اسم المستخدم يجب أن يحتوي على أحرف وأرقام فقط';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'البريد الإلكتروني مطلوب';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'البريد الإلكتروني غير صحيح';
    }

    if (!formData.password) {
      newErrors.password = 'كلمة المرور مطلوبة';
    } else if (formData.password.length < 8) {
      newErrors.password = 'كلمة المرور يجب أن تكون 8 أحرف على الأقل';
    }
    if (!formData.password_confirm) {
      newErrors.password_confirm = 'تأكيد كلمة المرور مطلوب';
    } else if (formData.password !== formData.password_confirm) {
      newErrors.password_confirm = 'كلمات المرور غير متطابقة';
    }

    if (formData.age && (isNaN(formData.age) || formData.age < 1 || formData.age > 120)) {
      newErrors.age = 'العمر يجب أن يكون رقم صحيح بين 1 و 120';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      const registrationData = {
        ...formData,
        age: formData.age ? parseInt(formData.age) : undefined,
      };

      const result = await register(registrationData);
      
      if (result.success) {
        if (onRegisterSuccess) {
          onRegisterSuccess(result.user);
        }
      } else {
        setErrors({ 
          general: result.error || 'فشل في إنشاء الحساب. يرجى المحاولة مرة أخرى.' 
        });
      }
    } catch (error) {
      setErrors({ 
        general: 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.' 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="medbot-card p-8 w-full max-w-md mx-auto">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <UserPlus className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold medbot-text-primary mb-2">
          إنشاء حساب جديد
        </h2>
        <p className="medbot-text-secondary">
          أدخل بياناتك لإنشاء حساب في MedBot
        </p>
      </div>

      {errors.general && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {errors.general}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="username" className="block text-sm font-medium medbot-text-primary mb-2">
            اسم المستخدم *
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <User className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleInputChange}
              className={`medbot-input pl-10 ${errors.username ? 'border-red-500 focus:ring-red-500' : ''}`}
              placeholder="أدخل اسم المستخدم"
              disabled={isSubmitting || loading}
            />
          </div>
          {errors.username && (
            <p className="mt-1 text-sm text-red-600">{errors.username}</p>
          )}
        </div>
        <div>
          <label htmlFor="email" className="block text-sm font-medium medbot-text-primary mb-2">
            البريد الإلكتروني *
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Mail className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className={`medbot-input pl-10 ${errors.email ? 'border-red-500 focus:ring-red-500' : ''}`}
              placeholder="أدخل البريد الإلكتروني"
              disabled={isSubmitting || loading}
            />
          </div>
          {errors.email && (
            <p className="mt-1 text-sm text-red-600">{errors.email}</p>
          )}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="first_name" className="block text-sm font-medium medbot-text-primary mb-2">
              الاسم الأول
            </label>
            <input
              type="text"
              id="first_name"
              name="first_name"
              value={formData.first_name}
              onChange={handleInputChange}
              className="medbot-input"
              placeholder="الاسم الأول"
              disabled={isSubmitting || loading}
            />
          </div>
          <div>
            <label htmlFor="last_name" className="block text-sm font-medium medbot-text-primary mb-2">
              اسم العائلة
            </label>
            <input
              type="text"
              id="last_name"
              name="last_name"
              value={formData.last_name}
              onChange={handleInputChange}
              className="medbot-input"
              placeholder="اسم العائلة"
              disabled={isSubmitting || loading}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="age" className="block text-sm font-medium medbot-text-primary mb-2">
              العمر
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Calendar className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="number"
                id="age"
                name="age"
                value={formData.age}
                onChange={handleInputChange}
                className={`medbot-input pl-10 ${errors.age ? 'border-red-500 focus:ring-red-500' : ''}`}
                placeholder="العمر"
                min="1"
                max="120"
                disabled={isSubmitting || loading}
              />
            </div>
            {errors.age && (
              <p className="mt-1 text-sm text-red-600">{errors.age}</p>
            )}
          </div>
          <div>
            <label htmlFor="gender" className="block text-sm font-medium medbot-text-primary mb-2">
              الجنس
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Users className="h-5 w-5 text-gray-400" />
              </div>
              <select
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleInputChange}
                className="medbot-input pl-10"
                disabled={isSubmitting || loading}
              >
                <option value="">اختر الجنس</option>
                <option value="M">ذكر</option>
                <option value="F">أنثى</option>
                <option value="O">آخر</option>
              </select>
            </div>
          </div>
        </div>
        <div>
          <label htmlFor="password" className="block text-sm font-medium medbot-text-primary mb-2">
            كلمة المرور *
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type={showPassword ? 'text' : 'password'}
              id="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              className={`medbot-input pl-10 pr-10 ${errors.password ? 'border-red-500 focus:ring-red-500' : ''}`}
              placeholder="أدخل كلمة المرور"
              disabled={isSubmitting || loading}
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
              onClick={() => setShowPassword(!showPassword)}
              disabled={isSubmitting || loading}
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
              ) : (
                <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1 text-sm text-red-600">{errors.password}</p>
          )}
        </div>
        <div>
          <label htmlFor="password_confirm" className="block text-sm font-medium medbot-text-primary mb-2">
            تأكيد كلمة المرور *
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              id="password_confirm"
              name="password_confirm"
              value={formData.password_confirm}
              onChange={handleInputChange}
              className={`medbot-input pl-10 pr-10 ${errors.password_confirm ? 'border-red-500 focus:ring-red-500' : ''}`}
              placeholder="أعد إدخال كلمة المرور"
              disabled={isSubmitting || loading}
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              disabled={isSubmitting || loading}
            >
              {showConfirmPassword ? (
                <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
              ) : (
                <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
              )}
            </button>
          </div>
          {errors.password_confirm && (
            <p className="mt-1 text-sm text-red-600">{errors.password_confirm}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting || loading}
          className="medbot-button w-full flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed mt-6"
        >
          {isSubmitting || loading ? (
            <>
              <div className="loading-spinner"></div>
              <span>جاري إنشاء الحساب...</span>
            </>
          ) : (
            <>
              <UserPlus className="w-5 h-5" />
              <span>إنشاء الحساب</span>
            </>
          )}
        </button>
      </form>

      <div className="mt-6 text-center">
        <p className="medbot-text-secondary">
          لديك حساب بالفعل؟{' '}
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="text-blue-600 hover:text-blue-700 font-medium transition-colors duration-200"
            disabled={isSubmitting || loading}
          >
            تسجيل الدخول
          </button>
        </p>
      </div>
    </div>
  );
};

export default RegisterForm;

