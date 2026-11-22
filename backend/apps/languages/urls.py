"""
Public URL configuration for the languages app.
"""

from django.urls import path
from .views import LanguageListView, LanguageDetailView, LessonOutlineView, LessonSectionView

urlpatterns = [
    path('', LanguageListView.as_view(), name='language-list'),
    path('<str:slug>/', LanguageDetailView.as_view(), name='language-detail'),
    path('<str:slug>/outline/', LessonOutlineView.as_view(), name='lesson-outline'),
    path('<str:slug>/sections/<uuid:section_id>/', LessonSectionView.as_view(), name='lesson-section'),
]
