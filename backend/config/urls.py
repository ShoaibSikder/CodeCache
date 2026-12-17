"""
URL configuration for CodeCache project.
"""

import json
import logging

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.db import DatabaseError, connection
from django.http import HttpResponse, JsonResponse
from django.urls import include, path
from django.views.decorators.http import require_safe
from groq import Groq
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView


logger = logging.getLogger(__name__)
AI_MAX_CODE_LENGTH = 40_000
AI_MAX_LANGUAGE_LENGTH = 64
AI_MAX_TOPIC_LENGTH = 500


def robots_txt(request):
    # The Render hostname serves the API and administration only; public site pages live on Vercel.
    return HttpResponse('User-agent: *\nDisallow: /\n', content_type='text/plain; charset=utf-8')


@require_safe
def health_check(request):
    response = JsonResponse({"service": "CodeCache API", "status": "ok"})
    if request.method == "HEAD":
        content_length = len(response.content)
        response.content = b""
        response["Content-Length"] = str(content_length)
    return response


@require_safe
def warmup(request):
    try:
        with connection.cursor() as cursor:
            cursor.execute('SELECT 1')
            cursor.fetchone()
    except DatabaseError:
        logger.exception('Warmup database check failed.')
        return JsonResponse({"status": "unavailable"}, status=503)
    return JsonResponse({"status": "warm"})


class AICodeDoctorView(APIView):
    """POST /api/v1/ai/code-doctor/ with bounded input and per-user/IP throttling."""
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'ai_features'

    def post(self, request):
        body = request.data if isinstance(request.data, dict) else {}
        code = body.get('code')
        language = body.get('language', 'javascript')
        if not isinstance(code, str) or not code.strip():
            return _api_error(status.HTTP_400_BAD_REQUEST, 'Code is required.')
        if len(code) > AI_MAX_CODE_LENGTH:
            return _api_error(status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, 'Code exceeds the 40,000 character limit.')
        if not isinstance(language, str) or not language.strip() or len(language) > AI_MAX_LANGUAGE_LENGTH:
            return _api_error(status.HTTP_400_BAD_REQUEST, 'Provide a valid programming language.')
        if not settings.GROQ_API_KEY:
            return _api_error(status.HTTP_503_SERVICE_UNAVAILABLE, 'AI analysis is temporarily unavailable.')

        system_prompt = (
            "You are CodeCache's code reviewer. Identify bugs, explain them, suggest a corrected version, "
            "and keep the review concise and practical."
        )
        user_prompt = f"Language: {language.strip()}\n\nCode:\n```\n{code}\n```\n\nReview this code."
        try:
            completion = Groq(
                api_key=settings.GROQ_API_KEY,
                timeout=55.0,
                max_retries=0,
            ).chat.completions.create(
                model=settings.GROQ_MODEL,
                messages=[
                    {'role': 'system', 'content': system_prompt},
                    {'role': 'user', 'content': user_prompt},
                ],
                temperature=0.3,
                max_tokens=2048,
            )
            result = completion.choices[0].message.content
            if not isinstance(result, str) or not result.strip():
                raise ValueError('The AI provider returned an empty response.')
        except Exception:
            logger.exception('AI code review request failed.')
            return _api_error(status.HTTP_502_BAD_GATEWAY, 'AI analysis failed. Please try again shortly.')

        return Response({'success': True, 'data': {'result': result, 'language': language.strip()}})


class AIGenerateQuizView(APIView):
    """POST /api/v1/ai/generate-quiz/ with bounded input and validated output."""
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'ai_features'

    def post(self, request):
        body = request.data if isinstance(request.data, dict) else {}
        language = body.get('language', 'programming')
        topic = body.get('topic', '')
        if not isinstance(language, str) or not language.strip() or len(language) > AI_MAX_LANGUAGE_LENGTH:
            return _api_error(status.HTTP_400_BAD_REQUEST, 'Provide a valid programming language.')
        if not isinstance(topic, str) or len(topic) > AI_MAX_TOPIC_LENGTH:
            return _api_error(status.HTTP_400_BAD_REQUEST, 'Topic must be 500 characters or fewer.')
        if not settings.GROQ_API_KEY:
            return _api_error(status.HTTP_503_SERVICE_UNAVAILABLE, 'Quiz generation is temporarily unavailable.')

        language = language.strip()
        topic = topic.strip()
        topic_text = f' Topic focus: {topic}.' if topic else ''
        prompt = (
            f'Generate 4 beginner-friendly multiple-choice quiz questions for {language}.'
            f'{topic_text} Return only valid JSON with this shape: '
            '{"questions":[{"question":"...","options":["...","...","...","..."],'
            '"correctIndex":0,"explanation":"..."}]}. '
            'Use exactly four options per question. correctIndex must be 0, 1, 2, or 3.'
        )
        try:
            completion = Groq(
                api_key=settings.GROQ_API_KEY,
                timeout=55.0,
                max_retries=0,
            ).chat.completions.create(
                model=settings.GROQ_MODEL,
                messages=[
                    {'role': 'system', 'content': 'You generate concise valid JSON only.'},
                    {'role': 'user', 'content': prompt},
                ],
                temperature=0.5,
                max_tokens=1600,
                response_format={'type': 'json_object'},
            )
            payload = json.loads(completion.choices[0].message.content)
            questions = payload.get('questions') if isinstance(payload, dict) else None
            if not isinstance(questions, list) or len(questions) != 4:
                raise ValueError('The AI provider returned an invalid quiz.')
            for question in questions:
                if not isinstance(question, dict):
                    raise ValueError('The AI provider returned an invalid question.')
                options = question.get('options')
                correct_index = question.get('correctIndex')
                if (
                    not isinstance(question.get('question'), str)
                    or not question['question'].strip()
                    or not isinstance(options, list)
                    or len(options) != 4
                    or any(not isinstance(option, str) or not option.strip() for option in options)
                    or type(correct_index) is not int
                    or not 0 <= correct_index < 4
                ):
                    raise ValueError('The AI provider returned an invalid question.')
                if not isinstance(question.get('explanation', ''), str):
                    question['explanation'] = ''
        except Exception:
            logger.exception('AI quiz generation request failed.')
            return _api_error(status.HTTP_502_BAD_GATEWAY, 'Quiz generation failed. Please try again shortly.')

        return Response({'success': True, 'data': {'questions': questions, 'language': language}})


def _api_error(code, message):
    return Response(
        {'success': False, 'error': {'code': code, 'message': message}, 'data': None},
        status=code,
    )


urlpatterns = [
    path('robots.txt', robots_txt),
    path('', health_check),
    path('warmup/', warmup),
    path('admin/', admin.site.urls),
    path('api/v1/auth/', include('apps.accounts.urls')),
    path('api/v1/languages/', include('apps.languages.urls')),
    path('api/v1/admin/languages/', include('apps.languages.admin_urls')),
    path('api/v1/admin/sections/', include('apps.content.section_urls')),
    path('api/v1/admin/subsections/', include('apps.content.subsection_urls')),
    path('api/v1/admin/content-items/', include('apps.content.contentitem_urls')),
    path('api/v1/search/', include('apps.search.urls')),
    path('api/v1/analytics/', include('apps.analytics.urls')),
    path('api/v1/playground/', include('apps.playground.urls')),
    path('api/v1/learning/', include('apps.learning.urls')),
    path('api/v1/ai/code-doctor/', AICodeDoctorView.as_view(), name='ai-code-doctor'),
    path('api/v1/ai/generate-quiz/', AIGenerateQuizView.as_view(), name='ai-generate-quiz'),
]

if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
