from django.db import models
from django.conf import settings


class Department(models.Model):
    name = models.CharField(max_length=100, unique=True, help_text="Name of the medical department")
    description = models.TextField(help_text="Description of the department and its specializations")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'routing_department'
        verbose_name = 'Department'
        verbose_name_plural = 'Departments'
        ordering = ['name']
    
    def __str__(self):
        return self.name


class RoutingResult(models.Model):
    symptom_entry = models.OneToOneField(
        'symptoms.SymptomEntry',
        on_delete=models.CASCADE,
        related_name='routing_result',
        help_text="The symptom entry this result is for"
    )
    department = models.ForeignKey(
        Department,
        on_delete=models.CASCADE,
        related_name='routing_results',
        help_text="Recommended department"
    )
    confidence_score = models.FloatField(
        help_text="Confidence level of the recommendation (0.0 to 1.0)"
    )
    response_text = models.TextField(
        help_text="Detailed explanation of the recommendation"
    )
    generated_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'routing_routing_result'
        verbose_name = 'Routing Result'
        verbose_name_plural = 'Routing Results'
        ordering = ['-generated_at']
    
    def __str__(self):
        return f"Routing to {self.department.name} - {self.confidence_score:.2f}"
    
    @property
    def confidence_percentage(self):
        return round(self.confidence_score * 100, 2)
    
    @property
    def confidence_level(self):
        if self.confidence_score >= 0.8:
            return "High"
        elif self.confidence_score >= 0.6:
            return "Medium"
        else:
            return "Low"
