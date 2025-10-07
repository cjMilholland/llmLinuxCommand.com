from django.shortcuts import render
from django.http import JsonResponse
from django.conf import settings
from anthropic import Anthropic
import json

def index(request):
    return render(request, 'commandgen/index.html')

def generate_command(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            user_query = data.get('query', '')
            
            client = Anthropic(api_key=settings.ANTHROPIC_API_KEY)
            
            message = client.messages.create(
                model="claude-sonnet-4-20250514",
                max_tokens=500,
                system="You are a Linux command expert. Return ONLY the exact Linux command needed, with a brief one-line explanation if necessary. Be extremely concise. Format: command on first line, optional brief explanation on second line.",
                messages=[
                    {"role": "user", "content": user_query}
                ]
            )
            
            response_text = message.content[0].text
            
            return JsonResponse({
                'success': True,
                'command': response_text
            })
            
        except Exception as e:
            return JsonResponse({
                'success': False,
                'error': str(e)
            }, status=500)
    
    return JsonResponse({'error': 'Invalid request method'}, status=400)
