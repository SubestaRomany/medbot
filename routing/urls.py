from django.urls import path
from . import views

app_name = 'routing'

urlpatterns = [
    path('departments/', views.DepartmentListView.as_view(), name='department-list'),
    path('departments/<int:pk>/', views.DepartmentDetailView.as_view(), name='department-detail'),
    path('departments/create/', views.create_department, name='department-create'),
    path('results/', views.RoutingResultListView.as_view(), name='result-list'),
    path('results/<int:pk>/', views.RoutingResultDetailView.as_view(), name='result-detail'),
    path('history/', views.user_routing_history, name='routing-history'),
    path('analyze/', views.analyze_symptoms, name='analyze-symptoms'),
    path('admin/analytics/', views.routing_analytics, name='admin-analytics'),
]

