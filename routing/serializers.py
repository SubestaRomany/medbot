from rest_framework import serializers
from .models import Department, RoutingResult
from symptoms.models import SymptomEntry


class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = ('id', 'name', 'description', 'created_at', 'updated_at')
        read_only_fields = ('id', 'created_at', 'updated_at')


class RoutingResultSerializer(serializers.ModelSerializer):
    department = DepartmentSerializer(read_only=True)
    confidence_percentage = serializers.ReadOnlyField()
    confidence_level = serializers.ReadOnlyField()
    symptom_entry_id = serializers.IntegerField(write_only=True)
    department_id = serializers.IntegerField(write_only=True)
    
    class Meta:
        model = RoutingResult
        fields = ('id', 'symptom_entry_id', 'department', 'department_id',
                 'confidence_score', 'confidence_percentage', 'confidence_level',
                 'response_text', 'generated_at')
        read_only_fields = ('id', 'generated_at')
    
    def validate_confidence_score(self, value):
        if not 0.0 <= value <= 1.0:
            raise serializers.ValidationError(
                "Confidence score must be between 0.0 and 1.0"
            )
        return value
    
    def validate_symptom_entry_id(self, value):
        try:
            symptom_entry = SymptomEntry.objects.get(id=value)
            if hasattr(symptom_entry, 'routing_result'):
                raise serializers.ValidationError(
                    "This symptom entry already has a routing result"
                )
            return value
        except SymptomEntry.DoesNotExist:
            raise serializers.ValidationError("Symptom entry not found")
    
    def validate_department_id(self, value):
        try:
            Department.objects.get(id=value)
            return value
        except Department.DoesNotExist:
            raise serializers.ValidationError("Department not found")


class RoutingResultCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = RoutingResult
        fields = ('symptom_entry', 'department', 'confidence_score', 'response_text')
    
    def validate_confidence_score(self, value):
        if not 0.0 <= value <= 1.0:
            raise serializers.ValidationError(
                "Confidence score must be between 0.0 and 1.0"
            )
        return value


class RoutingAnalysisSerializer(serializers.Serializer):
    symptom_entry_id = serializers.IntegerField()
    
    def validate_symptom_entry_id(self, value):
        try:
            symptom_entry = SymptomEntry.objects.get(id=value)
            if hasattr(symptom_entry, 'routing_result'):
                raise serializers.ValidationError(
                    "This symptom entry already has a routing result"
                )
            return value
        except SymptomEntry.DoesNotExist:
            raise serializers.ValidationError("Symptom entry not found")

