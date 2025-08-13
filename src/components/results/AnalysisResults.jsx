
import React, { useState, useEffect } from 'react';
import { 
  Brain, 
  Target, 
  TrendingUp, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  Info,
  Stethoscope,
  RefreshCw
} from 'lucide-react';
import apiService from '../../services/api';

const AnalysisResults = ({ symptomId, routingResult, onRefresh }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [analysisData, setAnalysisData] = useState(routingResult || null);

  useEffect(() => {
    if (symptomId && !routingResult) {
      loadAnalysisResults();
    } else if (routingResult) {
      setAnalysisData(routingResult);
    }
  }, [symptomId, routingResult]);

  const loadAnalysisResults = async () => {
    if (!symptomId) return;

    setLoading(true);
    setError('');

    try {
      const symptomData = await apiService.getSymptomEntry(symptomId);
      if (symptomData.routing_result) {
        setAnalysisData(symptomData.routing_result);
      } else {
        setError('لم يتم العثور على نتائج تحليل لهذه الأعراض');
      }
    } catch (err) {
      console.error('Failed to load analysis results:', err);
      setError('فشل في تحميل نتائج التحليل');
    } finally {
      setLoading(false);
    }
  };

  const getConfidenceStyle = (level) => {
    switch (level?.toLowerCase()) {
      case 'high':
        return 'confidence-high border px-3 py-1 rounded-full';
      case 'medium':
        return 'confidence-medium border px-3 py-1 rounded-full';
      case 'low':
        return 'confidence-low border px-3 py-1 rounded-full';
      default:
        return 'bg-gray-100 text-gray-600 border border-gray-200 px-3 py-1 rounded-full';
    }
  };
  const getConfidenceLevelText = (level) => {
    switch (level?.toLowerCase()) {
      case 'high':
        return 'عالية';
      case 'medium':
        return 'متوسطة';
      case 'low':
        return 'منخفضة';
      default:
        return 'غير محدد';
    }
  };

  const getDepartmentStyle = (departmentName) => {
    const name = departmentName?.toLowerCase();
    switch (name) {
      case 'cardiology':
        return 'dept-cardiology';
      case 'neurology':
        return 'dept-neurology';
      case 'gastroenterology':
        return 'dept-gastroenterology';
      case 'orthopedics':
        return 'dept-orthopedics';
      case 'dermatology':
        return 'dept-dermatology';
      case 'general_medicine':
        return 'dept-general_medicine';
      default:
        return 'border-l-4 border-gray-500 bg-gray-50';
    }
  };
  const getDepartmentNameArabic = (departmentName) => {
    switch (departmentName?.toLowerCase()) {
      case 'cardiology':
        return 'أمراض القلب';
      case 'neurology':
        return 'الأعصاب';
      case 'gastroenterology':
        return 'الجهاز الهضمي';
      case 'orthopedics':
        return 'العظام';
      case 'dermatology':
        return 'الجلدية';
      case 'general_medicine':
        return 'الطب العام';
      default:
        return departmentName;
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="medbot-card p-6">
        <div className="flex items-center justify-center py-8">
          <div className="loading-spinner mr-3"></div>
          <span className="medbot-text-secondary">جاري تحميل نتائج التحليل...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="medbot-card p-6">
        <div className="text-center py-8">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={loadAnalysisResults}
            className="medbot-button-secondary flex items-center space-x-2 mx-auto"
          >
            <RefreshCw className="w-4 h-4" />
            <span>إعادة المحاولة</span>
          </button>
        </div>
      </div>
    );
  }

  if (!analysisData) {
    return (
      <div className="medbot-card p-6">
        <div className="text-center py-8">
          <Brain className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="medbot-text-secondary">لا توجد نتائج تحليل متاحة</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="medbot-card p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mr-4">
              <Brain className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold medbot-text-primary">
                نتائج تحليل الأعراض
              </h2>
              <p className="medbot-text-secondary">
                التوصية الطبية المقترحة
              </p>
            </div>
          </div>
          {onRefresh && (
            <button
              onClick={onRefresh}
              className="medbot-button-secondary flex items-center space-x-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>تحديث</span>
            </button>
          )}
        </div>
        <div className="flex items-center text-sm medbot-text-muted mb-4">
          <Clock className="w-4 h-4 mr-2" />
          <span>تم التحليل في: {formatDate(analysisData.generated_at)}</span>
        </div>
      </div>

      <div className={`medbot-card p-6 ${getDepartmentStyle(analysisData.department?.name)}`}>
        <div className="flex items-center mb-4">
          <Stethoscope className="w-8 h-8 text-blue-600 mr-3" />
          <div>
            <h3 className="text-lg font-bold medbot-text-primary">
              القسم المُوصى به
            </h3>
            <p className="medbot-text-secondary">
              بناءً على تحليل الأعراض المدخلة
            </p>
          </div>
        </div>

        <div className="bg-white/80 rounded-lg p-4 mb-4">
          <h4 className="text-xl font-bold text-blue-800 mb-2">
            {getDepartmentNameArabic(analysisData.department?.name)}
          </h4>
          <p className="medbot-text-secondary">
            {analysisData.department?.description}
          </p>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Target className="w-5 h-5 text-blue-600 mr-2" />
            <span className="font-medium medbot-text-primary">مستوى الثقة:</span>
          </div>
          <div className="flex items-center space-x-3">
            <span className={getConfidenceStyle(analysisData.confidence_level)}>
              {getConfidenceLevelText(analysisData.confidence_level)}
            </span>
            <span className="font-bold text-lg medbot-text-primary">
              {analysisData.confidence_percentage?.toFixed(0)}%
            </span>
          </div>
        </div>
      </div>
      <div className="medbot-card p-6">
        <div className="flex items-center mb-4">
          <Info className="w-6 h-6 text-blue-600 mr-3" />
          <h3 className="text-lg font-bold medbot-text-primary">
            تفسير التحليل
          </h3>
        </div>
        
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="medbot-text-primary leading-relaxed">
            {analysisData.response_text}
          </p>
        </div>
      </div>
      <div className="medbot-card p-6">
        <div className="flex items-center mb-4">
          <TrendingUp className="w-6 h-6 text-green-600 mr-3" />
          <h3 className="text-lg font-bold medbot-text-primary">
            مستويات الثقة
          </h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="confidence-high border rounded-lg p-3">
            <div className="flex items-center mb-2">
              <CheckCircle className="w-5 h-5 mr-2" />
              <span className="font-medium">عالية (80-100%)</span>
            </div>
            <p className="text-sm">توصية قوية بناءً على تطابق واضح مع الأعراض</p>
          </div>
          
          <div className="confidence-medium border rounded-lg p-3">
            <div className="flex items-center mb-2">
              <Info className="w-5 h-5 mr-2" />
              <span className="font-medium">متوسطة (50-79%)</span>
            </div>
            <p className="text-sm">توصية محتملة تحتاج لمراجعة إضافية</p>
          </div>
          
          <div className="confidence-low border rounded-lg p-3">
            <div className="flex items-center mb-2">
              <AlertTriangle className="w-5 h-5 mr-2" />
              <span className="font-medium">منخفضة (أقل من 50%)</span>
            </div>
            <p className="text-sm">يُنصح بمراجعة طبيب عام أولاً</p>
          </div>
        </div>
      </div>
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-start">
          <AlertTriangle className="w-6 h-6 text-yellow-600 mr-3 mt-1 flex-shrink-0" />
          <div>
            <h4 className="font-medium text-yellow-800 mb-2">
              تنبيه مهم
            </h4>
            <p className="text-yellow-700 text-sm leading-relaxed">
              هذا التحليل هو مجرد توصية أولية وليس تشخيصاً طبياً. يجب استشارة طبيب مختص للحصول على تشخيص دقيق وعلاج مناسب. 
              لا تتجاهل الأعراض الخطيرة أو تؤجل زيارة الطبيب.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisResults;

