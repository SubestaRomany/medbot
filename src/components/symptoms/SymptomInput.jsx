
import React, { useState } from 'react';
import { Send, Mic, FileText, AlertCircle, CheckCircle } from 'lucide-react';
import apiService from '../../services/api';

const SymptomInput = ({ onSymptomCreated, onAnalyzeSymptom }) => {
  const [formData, setFormData] = useState({
    symptom_text: '',
    voice_input_url: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState('');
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
    
    if (successMessage) {
      setSuccessMessage('');
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.symptom_text.trim()) {
      newErrors.symptom_text = 'وصف الأعراض مطلوب';
    } else if (formData.symptom_text.trim().length < 10) {
      newErrors.symptom_text = 'يرجى كتابة وصف أكثر تفصيلاً للأعراض (10 أحرف على الأقل)';
    }

    if (formData.voice_input_url && formData.voice_input_url.trim()) {
      try {
        new URL(formData.voice_input_url);
      } catch {
        newErrors.voice_input_url = 'رابط التسجيل الصوتي غير صحيح';
      }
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
    setSuccessMessage('');

    try {
      const symptomData = {
        symptom_text: formData.symptom_text.trim(),
        voice_input_url: formData.voice_input_url.trim() || undefined,
      };

      const createdSymptom = await apiService.createSymptomEntry(symptomData);
      
      setSuccessMessage('تم حفظ الأعراض بنجاح!');
      setFormData({
        symptom_text: '',
        voice_input_url: '',
      });
      if (onSymptomCreated) {
        onSymptomCreated(createdSymptom);
      }

    } catch (error) {
      console.error('Failed to create symptom entry:', error);
      setErrors({ 
        general: error.message || 'فشل في حفظ الأعراض. يرجى المحاولة مرة أخرى.' 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAnalyze = () => {
    if (onAnalyzeSymptom) {
      onAnalyzeSymptom();
    }
  };

  const getCharacterCount = () => {
    return formData.symptom_text.length;
  };

  const isFormValid = () => {
    return formData.symptom_text.trim().length >= 10;
  };

  return (
    <div className="medbot-card p-6">
      <div className="flex items-center mb-6">
        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4">
          <FileText className="w-6 h-6 text-blue-600" />
        </div>
        <div>
          <h2 className="text-xl font-bold medbot-text-primary">
            إدخال الأعراض
          </h2>
          <p className="medbot-text-secondary">
            صف الأعراض التي تشعر بها بالتفصيل
          </p>
        </div>
      </div>

      {errors.general && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 flex items-center">
          <AlertCircle className="w-5 h-5 mr-2" />
          {errors.general}
        </div>
      )}

      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6 flex items-center">
          <CheckCircle className="w-5 h-5 mr-2" />
          {successMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="symptom_text" className="block text-sm font-medium medbot-text-primary mb-2">
            وصف الأعراض *
          </label>
          <textarea
            id="symptom_text"
            name="symptom_text"
            value={formData.symptom_text}
            onChange={handleInputChange}
            rows={6}
            className={`medbot-input resize-none ${errors.symptom_text ? 'border-red-500 focus:ring-red-500' : ''}`}
            placeholder="اكتب وصفاً مفصلاً للأعراض التي تشعر بها، مثل: متى بدأت، شدتها، مكان الألم، الأعراض المصاحبة، إلخ..."
            disabled={isSubmitting}
          />
          <div className="flex justify-between items-center mt-2">
            {errors.symptom_text ? (
              <p className="text-sm text-red-600">{errors.symptom_text}</p>
            ) : (
              <p className="text-sm medbot-text-muted">
                يرجى كتابة وصف مفصل للحصول على توصية دقيقة
              </p>
            )}
            <span className={`text-sm ${getCharacterCount() >= 10 ? 'text-green-600' : 'text-gray-400'}`}>
              {getCharacterCount()} حرف
            </span>
          </div>
        </div>
        <div>
          <label htmlFor="voice_input_url" className="block text-sm font-medium medbot-text-primary mb-2">
            رابط التسجيل الصوتي (اختياري)
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Mic className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="url"
              id="voice_input_url"
              name="voice_input_url"
              value={formData.voice_input_url}
              onChange={handleInputChange}
              className={`medbot-input pl-10 ${errors.voice_input_url ? 'border-red-500 focus:ring-red-500' : ''}`}
              placeholder="https://example.com/voice-recording.mp3"
              disabled={isSubmitting}
            />
          </div>
          {errors.voice_input_url && (
            <p className="mt-1 text-sm text-red-600">{errors.voice_input_url}</p>
          )}
          <p className="mt-1 text-sm medbot-text-muted">
            يمكنك إرفاق رابط لتسجيل صوتي يصف الأعراض (اختياري)
          </p>
        </div>

        <div className="flex space-x-4">
          <button
            type="submit"
            disabled={!isFormValid() || isSubmitting}
            className="medbot-button flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <div className="loading-spinner"></div>
                <span>جاري الحفظ...</span>
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                <span>حفظ الأعراض</span>
              </>
            )}
          </button>

          {onAnalyzeSymptom && (
            <button
              type="button"
              onClick={handleAnalyze}
              className="medbot-button-secondary flex items-center space-x-2"
              disabled={isSubmitting}
            >
              <FileText className="w-5 h-5" />
              <span>عرض التحليلات السابقة</span>
            </button>
          )}
        </div>
      </form>

      <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h3 className="font-medium medbot-text-primary mb-2">
          نصائح لوصف أفضل للأعراض:
        </h3>
        <ul className="text-sm medbot-text-secondary space-y-1">
          <li>• اذكر متى بدأت الأعراض وكم تستمر</li>
          <li>• صف شدة الألم أو الانزعاج (خفيف، متوسط، شديد)</li>
          <li>• حدد مكان الأعراض بدقة</li>
          <li>• اذكر أي أعراض مصاحبة أخرى</li>
          <li>• اذكر ما يخفف أو يزيد من الأعراض</li>
        </ul>
      </div>
    </div>
  );
};

export default SymptomInput;

