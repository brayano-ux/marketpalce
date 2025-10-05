# from django.shortcuts import render
# from rest_framework.views import APIView
# from rest_framework.response import Response
# from tasks.models import Task
# from users.models import Profile
# from api.models import ChatMessage
# import requests
# import json
# from api.models import ChatMessage


# class TestAPIView(APIView):
#     template_name = 'chatbot.html'


# class GeminiAPIView(APIView):
#     template_name = 'chatbot.html'

#     def post(self, request):
#         data = request.data.get('prompt')
#         if not data:
#             return Response({'error': 'Le champ "prompt" est requis.'}, status=400)

#         api_key = 'AIzaSyA10bVL9UxXjFdxchhkBHosRSRfjMRnub4'
#         endpoint = f'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={api_key}'
#         headers = {'Content-Type': 'application/json'}
#         payload = {
#             "contents": [
#                 {"parts": [{"text":
#                             f"  repond normalement tous ce qui concerne l,informatique au cas contraire renvoie le  ce numero 657300644:{data}"}]}
#             ]
#         }

#         try:
#             response = requests.post(endpoint, headers=headers, data=json.dumps(payload))
#             if response.status_code == 200:
#                 result = response.json()
#                 generated_text = result['candidates'][0]['content']['parts'][0]['text']

#                 ChatMessage.objects.create(message=data, is_user=True)
#                 ChatMessage.objects.create(message=generated_text, is_user=False)

#                 all_messages = ChatMessage.objects.all()
#                 return render(request, self.template_name, {'chats': all_messages})
#             else:
#                 return Response({
#                     'error': 'Erreur depuis Gemini',
#                     'status_code': response.status_code,
#                     'details': response.text
#                 }, status=response.status_code)

#         except Exception as e:
#             return Response({'error': 'Échec de la requête Gemini', 'details': str(e)}, status=500)

#     def get(self, request):
#         all_messages = ChatMessage.objects.all()
#         return render(request, self.template_name, {'chats': all_messages})

# def chat_view(request):
#     return render(request, 'chatbot.html')