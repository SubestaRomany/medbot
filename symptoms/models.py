from django.db import models
from django.conf import settings


class SymptomEntry(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='symptom_entries',
        help_text="User who submitted the symptom"
    )
    symptom_text = models.TextField(help_text="Description of symptoms in text format")
    voice_input_url = models.URLField(
        null=True, 
        blank=True, 
        help_text="URL to voice recording if symptoms were submitted via voice"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'symptoms_symptom_entry'
        verbose_name = 'Symptom Entry'
        verbose_name_plural = 'Symptom Entries'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Symptom by {self.user.username} - {self.created_at.strftime('%Y-%m-%d %H:%M')}"
    
    @property
    def has_voice_input(self):
        return bool(self.voice_input_url)
    
    @property
    def symptom_preview(self):
        return self.symptom_text[:100] + "..." if len(self.symptom_text) > 100 else self.symptom_text
