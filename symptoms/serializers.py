from rest_framework import serializers
from .models import SymptomEntry


class SymptomEntryCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = SymptomEntry
        fields = ('symptom_text', 'voice_input_url')
    
    def validate_symptom_text(self, value):
        if not value or len(value.strip()) < 10:
            raise serializers.ValidationError(
                "Symptom description must be at least 10 characters long."
            )
        return value.strip()
    
    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class SymptomEntrySerializer(serializers.ModelSerializer):
    user = serializers.StringRelatedField(read_only=True)
    symptom_preview = serializers.ReadOnlyField()
    has_voice_input = serializers.ReadOnlyField()
    has_routing_result = serializers.SerializerMethodField()
    
    class Meta:
        model = SymptomEntry
        fields = ('id', 'user', 'symptom_text', 'voice_input_url', 
                 'symptom_preview', 'has_voice_input', 'has_routing_result',
                 'created_at', 'updated_at')
        read_only_fields = ('id', 'user', 'created_at', 'updated_at')
    
    def get_has_routing_result(self, obj):
        return hasattr(obj, 'routing_result')


class SymptomEntryDetailSerializer(serializers.ModelSerializer):
    user = serializers.StringRelatedField(read_only=True)
    routing_result = serializers.SerializerMethodField()
    
    class Meta:
        model = SymptomEntry
        fields = ('id', 'user', 'symptom_text', 'voice_input_url', 
                 'routing_result', 'created_at', 'updated_at')
        read_only_fields = ('id', 'user', 'created_at', 'updated_at')
    
    def get_routing_result(self, obj):
        if hasattr(obj, 'routing_result'):
            from routing.serializers import RoutingResultSerializer
            return RoutingResultSerializer(obj.routing_result).data
        return None

