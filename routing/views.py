from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from .models import Department, RoutingResult
from symptoms.models import SymptomEntry
from .serializers import (
    DepartmentSerializer,
    RoutingResultSerializer,
    RoutingAnalysisSerializer
)
from .services import SymptomAnalysisService


class DepartmentListView(generics.ListAPIView):
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer
    permission_classes = [permissions.IsAuthenticated]


class DepartmentDetailView(generics.RetrieveAPIView):
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer
    permission_classes = [permissions.IsAuthenticated]


class RoutingResultListView(generics.ListAPIView):
    serializer_class = RoutingResultSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return RoutingResult.objects.filter(
            symptom_entry__user=self.request.user
        ).order_by('-generated_at')


class RoutingResultDetailView(generics.RetrieveAPIView):
    serializer_class = RoutingResultSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return RoutingResult.objects.filter(
            symptom_entry__user=self.request.user
        )


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def analyze_symptoms(request):
    serializer = RoutingAnalysisSerializer(data=request.data)
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    symptom_entry_id = serializer.validated_data['symptom_entry_id']
    
    try:
        symptom_entry = SymptomEntry.objects.get(
            id=symptom_entry_id,
            user=request.user
        )
    except SymptomEntry.DoesNotExist:
        return Response({
            'error': 'Symptom entry not found or access denied'
        }, status=status.HTTP_404_NOT_FOUND)
    
    if hasattr(symptom_entry, 'routing_result'):
        return Response({
            'error': 'Routing result already exists for this symptom entry',
            'routing_result': RoutingResultSerializer(symptom_entry.routing_result).data
        }, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        routing_result = SymptomAnalysisService.create_routing_result(symptom_entry)
        
        return Response({
            'message': 'Symptom analysis completed successfully',
            'routing_result': RoutingResultSerializer(routing_result).data
        }, status=status.HTTP_201_CREATED)
        
    except Exception as e:
        return Response({
            'error': f'Error during symptom analysis: {str(e)}'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def user_routing_history(request):
    routing_results = RoutingResult.objects.filter(
        symptom_entry__user=request.user
    ).order_by('-generated_at')
    page_size = 10
    page = int(request.GET.get('page', 1))
    start = (page - 1) * page_size
    end = start + page_size
    
    paginated_results = routing_results[start:end]
    serializer = RoutingResultSerializer(paginated_results, many=True)
    
    return Response({
        'results': serializer.data,
        'count': routing_results.count(),
        'page': page,
        'has_next': end < routing_results.count(),
        'has_previous': page > 1
    })


@api_view(['GET'])
@permission_classes([permissions.IsAdminUser])
def routing_analytics(request):
    total_routings = RoutingResult.objects.count()
    dept_stats = {}
    for dept in Department.objects.all():
        count = RoutingResult.objects.filter(department=dept).count()
        dept_stats[dept.name] = count
    high_confidence = RoutingResult.objects.filter(confidence_score__gte=0.8).count()
    medium_confidence = RoutingResult.objects.filter(
        confidence_score__gte=0.6, confidence_score__lt=0.8
    ).count()
    low_confidence = RoutingResult.objects.filter(confidence_score__lt=0.6).count()
    
    return Response({
        'total_routings': total_routings,
        'department_distribution': dept_stats,
        'confidence_distribution': {
            'high': high_confidence,
            'medium': medium_confidence,
            'low': low_confidence
        }
    })


@api_view(['POST'])
@permission_classes([permissions.IsAdminUser])
def create_department(request):
    serializer = DepartmentSerializer(data=request.data)
    if serializer.is_valid():
        department = serializer.save()
        return Response(
            DepartmentSerializer(department).data,
            status=status.HTTP_201_CREATED
        )
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
