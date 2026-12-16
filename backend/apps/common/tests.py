import json
from types import SimpleNamespace
from unittest.mock import patch

from django.core.cache import cache
from django.test import SimpleTestCase, override_settings
from rest_framework.test import APIRequestFactory

from config.urls import AICodeDoctorView, AIGenerateQuizView
from apps.accounts.views import LoginView


@override_settings(GROQ_API_KEY='test-groq-key', GROQ_MODEL='test-model')
class AIEndpointTests(SimpleTestCase):
    def setUp(self):
        cache.clear()
        self.addCleanup(cache.clear)
        self.factory = APIRequestFactory()

    @patch('config.urls.Groq')
    def test_code_review_returns_provider_result_without_exposing_client_credentials(self, groq):
        groq.return_value.chat.completions.create.return_value = SimpleNamespace(
            choices=[SimpleNamespace(message=SimpleNamespace(content='Use a guard clause.'))]
        )

        response = AICodeDoctorView.as_view()(self.factory.post(
            '/api/v1/ai/code-doctor/',
            {'language': 'python', 'code': 'print("hello")'},
            format='json',
        ))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['data']['result'], 'Use a guard clause.')
        self.assertEqual(response.data['data']['language'], 'python')
        groq.assert_called_once_with(api_key='test-groq-key', timeout=55.0, max_retries=0)

    @patch('config.urls.Groq')
    def test_code_review_rejects_oversized_code_before_calling_provider(self, groq):
        response = AICodeDoctorView.as_view()(self.factory.post(
            '/api/v1/ai/code-doctor/',
            {'language': 'python', 'code': 'x' * 40_001},
            format='json',
        ))

        self.assertEqual(response.status_code, 413)
        groq.assert_not_called()

    @patch('config.urls.Groq')
    def test_quiz_response_is_validated_and_provider_errors_are_not_returned(self, groq):
        groq.return_value.chat.completions.create.side_effect = RuntimeError('private provider detail')

        with self.assertLogs('config.urls', level='ERROR'):
            response = AIGenerateQuizView.as_view()(self.factory.post(
                '/api/v1/ai/generate-quiz/', {'language': 'python'}, format='json',
            ))

        self.assertEqual(response.status_code, 502)
        self.assertNotIn('private provider detail', str(response.data))

    @patch('config.urls.Groq')
    def test_quiz_generation_returns_exactly_four_validated_questions(self, groq):
        questions = [
            {
                'question': f'Question {index + 1}?',
                'options': ['A', 'B', 'C', 'D'],
                'correctIndex': index % 4,
                'explanation': 'Read the examples.',
            }
            for index in range(4)
        ]
        groq.return_value.chat.completions.create.return_value = SimpleNamespace(
            choices=[SimpleNamespace(message=SimpleNamespace(content=json.dumps({'questions': questions})))]
        )

        response = AIGenerateQuizView.as_view()(self.factory.post(
            '/api/v1/ai/generate-quiz/',
            {'language': 'python', 'topic': 'lists'},
            format='json',
        ))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['data']['questions'], questions)
        self.assertEqual(response.data['data']['language'], 'python')

    def test_ai_endpoint_is_throttled_by_ip(self):
        view = AICodeDoctorView.as_view()
        response = None
        for _ in range(11):
            response = view(self.factory.post(
                '/api/v1/ai/code-doctor/', {'language': 'python'}, format='json',
            ))

        self.assertEqual(response.status_code, 429)

    def test_login_endpoint_is_throttled_by_ip(self):
        view = LoginView.as_view()
        response = None
        for _ in range(11):
            response = view(self.factory.post(
                '/api/v1/auth/login/', {'email': '', 'password': ''}, format='json',
            ))

        self.assertEqual(response.status_code, 429)
