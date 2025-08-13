from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from .models import SymptomEntry
from .serializers import (
    SymptomEntryCreateSerializer,
    SymptomEntrySerializer,
    SymptomEntryDetailSerializer
)


class SymptomEntryCreateView(generics.CreateAPIView):
    serializer_class = SymptomEntryCreateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class SymptomEntryListView(generics.ListAPIView):
    serializer_class = SymptomEntrySerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return SymptomEntry.objects.filter(user=self.request.user)


class SymptomEntryDetailView(generics.RetrieveAPIView):
    serializer_class = SymptomEntryDetailSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return SymptomEntry.objects.filter(user=self.request.user)


class SymptomEntryUpdateView(generics.UpdateAPIView):
    serializer_class = SymptomEntryCreateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return SymptomEntry.objects.filter(user=self.request.user)
    
    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        if hasattr(instance, 'routing_result'):
            return Response({
                'error': 'Cannot update symptom entry that already has a routing result'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        return super().update(request, *args, **kwargs)


class SymptomEntryDeleteView(generics.DestroyAPIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return SymptomEntry.objects.filter(user=self.request.user)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def user_symptom_history(request):
    symptoms = SymptomEntry.objects.filter(user=request.user).order_by('-created_at')
    page_size = 10
    page = int(request.GET.get('page', 1))
    start = (page - 1) * page_size
    end = start + page_size
    
    paginated_symptoms = symptoms[start:end]
    serializer = SymptomEntrySerializer(paginated_symptoms, many=True)
    
    return Response({
        'results': serializer.data,
        'count': symptoms.count(),
        'page': page,
        'has_next': end < symptoms.count(),
        'has_previous': page > 1
    })


@api_view(['GET'])
@permission_classes([permissions.IsAdminUser])
def all_symptoms_admin(request):
    symptoms = SymptomEntry.objects.all().order_by('-created_at')
    serializer = SymptomEntrySerializer(symptoms, many=True)
    return Response(serializer.data)
