from django.urls import path
from . import views

app_name = 'symptoms'

urlpatterns = [
    path('create/', views.SymptomEntryCreateView.as_view(), name='create'),
    path('list/', views.SymptomEntryListView.as_view(), name='list'),
    path('<int:pk>/', views.SymptomEntryDetailView.as_view(), name='detail'),
    path('<int:pk>/update/', views.SymptomEntryUpdateView.as_view(), name='update'),
    path('<int:pk>/delete/', views.SymptomEntryDeleteView.as_view(), name='delete'),
    path('history/', views.user_symptom_history, name='history'),
    path('admin/all/', views.all_symptoms_admin, name='admin-all'),
]

