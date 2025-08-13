
import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  History, 
  Brain, 
  User, 
  LogOut, 
  FileText, 
  TrendingUp,
  Calendar,
  Stethoscope
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import SymptomInput from '../symptoms/SymptomInput';
import AnalysisResults from '../results/AnalysisResults';
import apiService from '../../services/api';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('input');
  const [symptoms, setSymptoms] = useState([]);
  const [routingResults, setRoutingResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedSymptom, setSelectedSymptom] = useState(null);
  const [stats, setStats] = useState({
    totalSymptoms: 0,
    totalAnalyses: 0,
    lastAnalysis: null
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadSymptoms(),
        loadRoutingResults(),
        loadStats()
      ]);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSymptoms = async () => {
    try {
      const response = await apiService.getSymptomEntries();
      setSymptoms(response.results || []);
    } catch (error) {
      console.error('Failed to load symptoms:', error);
    }
  };

  const loadRoutingResults = async () => {
    try {
      const response = await apiService.getRoutingResults();
      setRoutingResults(response.results || []);
    } catch (error) {
      console.error('Failed to load routing results:', error);
    }
  };
  const loadStats = async () => {
    try {
      const [symptomsResponse, routingResponse] = await Promise.all([
        apiService.getSymptomEntries(),
        apiService.getRoutingResults()
      ]);

      const totalSymptoms = symptomsResponse.count || 0;
      const totalAnalyses = routingResponse.count || 0;
      const lastAnalysis = routingResponse.results?.[0]?.generated_at || null;

      setStats({
        totalSymptoms,
        totalAnalyses,
        lastAnalysis
      });
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const handleSymptomCreated = async (newSymptom) => {
    await loadSymptoms();
    await loadStats();
    
    try {
      const analysisResult = await apiService.analyzeSymptoms(newSymptom.id);
      await loadRoutingResults();
      await loadStats();
      setSelectedSymptom(newSymptom.id);
      setActiveTab('results');
    } catch (error) {
      console.error('Failed to analyze symptom:', error);
    }
  };

  const handleAnalyzeSymptom = (symptomId) => {
    setSelectedSymptom(symptomId);
    setActiveTab('results');
  };

  const handleLogout = async () => {
    await logout();
  };
  const formatDate = (dateString) => {
    if (!dateString) return 'غير متاح';
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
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

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="medbot-gradient shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center mr-4">
                <Stethoscope className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">MedBot</h1>
                <p className="text-white/80">نظام تحليل الأعراض الطبية</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-white text-right">
                <p className="font-medium">مرحباً، {user?.first_name || user?.username}</p>
                <p className="text-white/80 text-sm">{user?.email}</p>
              </div>
              <button
                onClick={handleLogout}
                className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-colors duration-200 flex items-center space-x-2"
              >
                <LogOut className="w-4 h-4" />
                <span>تسجيل الخروج</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="medbot-card p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold medbot-text-primary">{stats.totalSymptoms}</p>
                <p className="medbot-text-secondary">إجمالي الأعراض</p>
              </div>
            </div>
          </div>

          <div className="medbot-card p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mr-4">
                <Brain className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold medbot-text-primary">{stats.totalAnalyses}</p>
                <p className="medbot-text-secondary">التحليلات المكتملة</p>
              </div>
            </div>
          </div>

          <div className="medbot-card p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mr-4">
                <Calendar className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-lg font-bold medbot-text-primary">
                  {formatDate(stats.lastAnalysis)}
                </p>
                <p className="medbot-text-secondary">آخر تحليل</p>
              </div>
            </div>
          </div>
        </div>
        <div className="medbot-card p-1 mb-8">
          <div className="flex space-x-1">
            <button
              onClick={() => setActiveTab('input')}
              className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-lg transition-colors duration-200 ${
                activeTab === 'input'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Plus className="w-5 h-5" />
              <span>إدخال أعراض جديدة</span>
            </button>
            
            <button
              onClick={() => setActiveTab('history')}
              className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-lg transition-colors duration-200 ${
                activeTab === 'history'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <History className="w-5 h-5" />
              <span>تاريخ الأعراض</span>
            </button>
            
            <button
              onClick={() => setActiveTab('results')}
              className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-lg transition-colors duration-200 ${
                activeTab === 'results'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <TrendingUp className="w-5 h-5" />
              <span>نتائج التحليل</span>
            </button>
          </div>
        </div>

       
        <div className="fade-in">
          {activeTab === 'input' && (
            <SymptomInput
              onSymptomCreated={handleSymptomCreated}
              onAnalyzeSymptom={() => setActiveTab('history')}
            />
          )}

          {activeTab === 'history' && (
            <div className="medbot-card p-6">
              <h2 className="text-xl font-bold medbot-text-primary mb-6">
                تاريخ الأعراض
              </h2>
              
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="loading-spinner mr-3"></div>
                  <span className="medbot-text-secondary">جاري التحميل...</span>
                </div>
              ) : symptoms.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="medbot-text-secondary">لا توجد أعراض مسجلة بعد</p>
                  <button
                    onClick={() => setActiveTab('input')}
                    className="medbot-button mt-4"
                  >
                    إضافة أعراض جديدة
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {symptoms.map((symptom) => (
                    <div key={symptom.id} className="symptom-card">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex-1">
                          <p className="medbot-text-primary font-medium mb-2">
                            {symptom.symptom_preview}
                          </p>
                          <div className="flex items-center text-sm medbot-text-muted">
                            <Calendar className="w-4 h-4 mr-1" />
                            <span>{formatDate(symptom.created_at)}</span>
                            {symptom.has_routing_result && (
                              <span className="department-badge mr-2">
                                تم التحليل
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          {symptom.has_routing_result && (
                            <button
                              onClick={() => handleAnalyzeSymptom(symptom.id)}
                              className="medbot-button-secondary text-sm"
                            >
                              عرض النتائج
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'results' && (
            <div>
              {selectedSymptom ? (
                <AnalysisResults
                  symptomId={selectedSymptom}
                  onRefresh={() => loadDashboardData()}
                />
              ) : routingResults.length === 0 ? (
                <div className="medbot-card p-6">
                  <div className="text-center py-8">
                    <Brain className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="medbot-text-secondary">لا توجد نتائج تحليل متاحة</p>
                    <button
                      onClick={() => setActiveTab('input')}
                      className="medbot-button mt-4"
                    >
                      إضافة أعراض جديدة
                    </button>
                  </div>
                </div>
              ) : (
                <div className="medbot-card p-6">
                  <h2 className="text-xl font-bold medbot-text-primary mb-6">
                    نتائج التحليل السابقة
                  </h2>
                  
                  <div className="space-y-4">
                    {routingResults.map((result) => (
                      <div key={result.id} className="symptom-card">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <h3 className="font-medium medbot-text-primary mb-2">
                              {getDepartmentNameArabic(result.department?.name)}
                            </h3>
                            <p className="text-sm medbot-text-secondary mb-2">
                              {result.department?.description}
                            </p>
                            <div className="flex items-center text-sm medbot-text-muted">
                              <Calendar className="w-4 h-4 mr-1" />
                              <span>{formatDate(result.generated_at)}</span>
                              <span className="mx-2">•</span>
                              <span>الثقة: {result.confidence_percentage?.toFixed(0)}%</span>
                            </div>
                          </div>
                          <button
                            onClick={() => setSelectedSymptom(result.id)}
                            className="medbot-button-secondary text-sm"
                          >
                            عرض التفاصيل
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

