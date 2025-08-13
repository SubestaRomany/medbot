import re
import random
from typing import Tuple, Dict
from .models import Department, RoutingResult
from symptoms.models import SymptomEntry


class SymptomAnalysisService:
       
    SYMPTOM_KEYWORDS = {
        'cardiology': [
            'chest pain', 'heart', 'cardiac', 'palpitation', 'shortness of breath',
            'دقات القلب', 'ألم الصدر', 'قلب', 'خفقان', 'ضيق التنفس'
        ],
        'neurology': [
            'headache', 'migraine', 'seizure', 'dizziness', 'memory loss',
            'صداع', 'شقيقة', 'دوخة', 'فقدان الذاكرة', 'تشنج'
        ],
        'gastroenterology': [
            'stomach pain', 'nausea', 'vomiting', 'diarrhea', 'constipation',
            'ألم المعدة', 'غثيان', 'قيء', 'إسهال', 'إمساك'
        ],
        'orthopedics': [
            'bone pain', 'joint pain', 'fracture', 'back pain', 'muscle pain',
            'ألم العظام', 'ألم المفاصل', 'كسر', 'ألم الظهر', 'ألم العضلات'
        ],
        'dermatology': [
            'skin rash', 'itching', 'acne', 'skin lesion', 'eczema',
            'طفح جلدي', 'حكة', 'حب الشباب', 'أكزيما', 'التهاب الجلد'
        ],
        'general_medicine': [
            'fever', 'fatigue', 'weakness', 'cold', 'flu',
            'حمى', 'تعب', 'ضعف', 'برد', 'إنفلونزا'
        ]
    }
    
    @classmethod
    def analyze_symptoms(cls, symptom_entry: SymptomEntry) -> Tuple[str, float, str]:
        symptom_text = symptom_entry.symptom_text.lower()
        department_scores = {}

        for dept_name, keywords in cls.SYMPTOM_KEYWORDS.items():
            score = 0
            matched_keywords = []
            
            for keyword in keywords:
                if keyword.lower() in symptom_text:
                    score += 1
                    matched_keywords.append(keyword)   
            if score > 0:
                department_scores[dept_name] = {
                    'score': score,
                    'keywords': matched_keywords
                }
        if not department_scores:
            return cls._get_general_medicine_result()
        best_dept = max(department_scores.items(), key=lambda x: x[1]['score'])
        dept_name = best_dept[0]
        dept_data = best_dept[1]
        base_confidence = min(0.9, 0.4 + (dept_data['score'] * 0.15))
        
        text_length = len(symptom_text.split())
        if text_length < 5:
            base_confidence *= 0.8
        elif text_length > 20:
            base_confidence *= 1.1
        
        confidence = min(1.0, base_confidence)
        
        explanation = cls._generate_explanation(dept_name, dept_data['keywords'], confidence)
        
        return dept_name, confidence, explanation
    
    @classmethod
    def _get_general_medicine_result(cls) -> Tuple[str, float, str]:
        return (
            'general_medicine',
            0.6,
            "Based on the symptoms described, we recommend starting with a general medicine consultation. "
            "The doctor can perform an initial assessment and refer you to a specialist if needed."
        )
    
    @classmethod
    def _generate_explanation(cls, dept_name: str, matched_keywords: list, confidence: float) -> str:
        dept_explanations = {
            'cardiology': "The symptoms you described suggest a potential cardiovascular concern. "
                         "A cardiologist specializes in heart and blood vessel conditions.",
            'neurology': "Your symptoms may be related to the nervous system. "
                        "A neurologist can evaluate neurological conditions and disorders.",
            'gastroenterology': "The symptoms indicate a possible digestive system issue. "
                               "A gastroenterologist specializes in digestive tract disorders.",
            'orthopedics': "Your symptoms suggest a musculoskeletal concern. "
                          "An orthopedic specialist focuses on bones, joints, and muscles.",
            'dermatology': "The symptoms you described appear to be skin-related. "
                          "A dermatologist specializes in skin, hair, and nail conditions.",
            'general_medicine': "Based on your symptoms, a general practitioner can provide "
                               "comprehensive care and refer to specialists if needed."
        }
        
        base_explanation = dept_explanations.get(dept_name, "")
        
        if confidence >= 0.8:
            confidence_text = "We have high confidence in this recommendation."
        elif confidence >= 0.6:
            confidence_text = "We have moderate confidence in this recommendation."
        else:
            confidence_text = "This is a preliminary recommendation. Please consult with a healthcare provider for proper evaluation."
        
        matched_text = f" Key symptoms identified: {', '.join(matched_keywords[:3])}." if matched_keywords else ""
        
        return f"{base_explanation}{matched_text} {confidence_text}"
    
    @classmethod
    def create_routing_result(cls, symptom_entry: SymptomEntry) -> RoutingResult:
        dept_name, confidence, explanation = cls.analyze_symptoms(symptom_entry)
        
        department, created = Department.objects.get_or_create(
            name=dept_name,
            defaults={
                'description': cls._get_department_description(dept_name)
            }
        )
        
        routing_result = RoutingResult.objects.create(
            symptom_entry=symptom_entry,
            department=department,
            confidence_score=confidence,
            response_text=explanation
        )
        
        return routing_result
    
    @classmethod
    def _get_department_description(cls, dept_name: str) -> str:
        descriptions = {
            'cardiology': 'Specializes in heart and cardiovascular system disorders',
            'neurology': 'Focuses on nervous system and brain-related conditions',
            'gastroenterology': 'Deals with digestive system and gastrointestinal disorders',
            'orthopedics': 'Specializes in musculoskeletal system, bones, and joints',
            'dermatology': 'Focuses on skin, hair, and nail conditions',
            'general_medicine': 'Provides comprehensive primary healthcare services'
        }
        return descriptions.get(dept_name, 'Medical department')

