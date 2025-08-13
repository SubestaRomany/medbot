from django.contrib import admin
from .models import Department, RoutingResult


@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'created_at', 'updated_at')
    list_filter = ('created_at', 'updated_at')
    search_fields = ('name', 'description')
    ordering = ('name',)
    readonly_fields = ('created_at', 'updated_at')
    
    fieldsets = (
        ('Department Information', {
            'fields': ('name', 'description')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(RoutingResult)
class RoutingResultAdmin(admin.ModelAdmin):
    list_display = ('id', 'get_user', 'department', 'confidence_percentage', 'confidence_level', 'generated_at')
    list_filter = ('department', 'generated_at', 'confidence_score')
    search_fields = ('symptom_entry__user__username', 'department__name', 'response_text')
    ordering = ('-generated_at',)
    readonly_fields = ('generated_at', 'confidence_percentage', 'confidence_level')
    
    fieldsets = (
        ('Routing Information', {
            'fields': ('symptom_entry', 'department')
        }),
        ('Analysis Results', {
            'fields': ('confidence_score', 'confidence_percentage', 'confidence_level', 'response_text')
        }),
        ('Timestamps', {
            'fields': ('generated_at',),
            'classes': ('collapse',)
        }),
    )
    
    def get_user(self, obj):
        return obj.symptom_entry.user.username
    get_user.short_description = 'User'
    get_user.admin_order_field = 'symptom_entry__user__username'
