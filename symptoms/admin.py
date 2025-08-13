from django.contrib import admin
from .models import SymptomEntry


@admin.register(SymptomEntry)
class SymptomEntryAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'symptom_preview', 'has_voice_input', 'created_at')
    list_filter = ('created_at', 'updated_at')
    search_fields = ('user__username', 'user__email', 'symptom_text')
    ordering = ('-created_at',)
    readonly_fields = ('created_at', 'updated_at')
    
    fieldsets = (
        ('User Information', {
            'fields': ('user',)
        }),
        ('Symptom Details', {
            'fields': ('symptom_text', 'voice_input_url')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def symptom_preview(self, obj):
        return obj.symptom_preview
    symptom_preview.short_description = 'Symptom Preview'
