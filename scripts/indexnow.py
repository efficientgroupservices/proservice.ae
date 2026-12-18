#!/usr/bin/env python3
"""Tells Bing, Yandex and other IndexNow engines (Bing's index also feeds ChatGPT search) that the site's pages changed.
Runs automatically after each push (see .github/workflows/indexnow.yml), or by hand:
    python3 scripts/indexnow.py
The key file public/342712a83abd7aa7d7b94a981dde8a5f.txt proves you own the site."""
import json, re, urllib.request
HOST = 'proservice.ae'; KEY = '342712a83abd7aa7d7b94a981dde8a5f'
xml = urllib.request.urlopen(f'https://{HOST}/sitemap.xml', timeout=30).read().decode()
urls = re.findall(r'<loc>(.*?)</loc>', xml)
body = json.dumps({'host': HOST, 'key': KEY, 'keyLocation': f'https://{HOST}/{KEY}.txt', 'urlList': urls}).encode()
req = urllib.request.Request('https://api.indexnow.org/indexnow', data=body, headers={'Content-Type': 'application/json; charset=utf-8'})
print(len(urls), 'URLs submitted, status', urllib.request.urlopen(req, timeout=30).status)
