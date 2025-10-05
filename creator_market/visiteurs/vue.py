import requests, json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from .models import Produit

def get_context(question):
    produits = Produit.objects.all()
    for p in produits:
        if p.nom.lower() in question.lower():
            return f"{p.nom} - {p.description} (Prix: {p.prix} FCFA)"
    return "Pas d'information trouvée."

@csrf_exempt
def chat_with_ai(request):
    if request.method == "POST":
        body = json.loads(request.body.decode("utf-8"))
        question = body.get("question", "")
        context = get_context(question)

        response = requests.post("http://localhost:11434/api/generate", json={
            "model": "mistral",
            "prompt": f"Contexte site e-commerce : {context}\nQuestion: {question}"
        })

        data = response.json()
        return JsonResponse({"answer": data.get("response", "")})