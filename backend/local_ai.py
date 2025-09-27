import sys
import random
import requests
from bs4 import BeautifulSoup
import sys

query = " ".join(sys.argv[1:])
url = f"https://en.wikipedia.org/wiki/{query.replace(' ', '_')}"

try:
    r = requests.get(url)
    soup = BeautifulSoup(r.text, "html.parser")
    first_para = soup.find("p").text
    print(first_para.strip())
except:
    print("No result found")

# Some Ayurveda-flavored fallback responses
responses = [
    "I'm not fully sure, but in Ayurveda it's often advised to consult a practitioner regarding: {query}",
    "Ayurveda emphasizes balance — you may want to explore remedies for: {query}",
    "According to Ayurvedic principles, natural lifestyle and herbs might help with: {query}",
    "I'm not certain, but Ayurveda suggests seeking guidance for: {query}",
    "You could look into Ayurvedic practices like yoga, diet, or herbs for: {query}",
    "Please note, Ayurveda recommends consulting a qualified practitioner, especially for: {query}"
]

def simple_ai_response(query):
    template = random.choice(responses)  # Pick a random Ayurveda-themed answer
    return template.format(query=query)

if __name__ == "__main__":
    user_query = " ".join(sys.argv[1:])
    print(simple_ai_response(user_query))
