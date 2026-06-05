import time
from django.core.cache import cache
from django.http import JsonResponse

class RateLimitMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        # We can bypass admin panel or static files so admin operations aren't rate limited.
        # Also bypass rate limiting for the cached doctor list endpoint since it returns cached data.
        if (request.path.startswith('/admin/') or request.path.startswith('/static/') or
                (request.method == 'GET' and request.path.startswith('/api/doctors/profiles/all'))):
            return self.get_response(request)

        # Retrieve client IP
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')

        cache_key = f"rate_limit_{ip}"
        now = time.time()
        
        # Get history of requests for this IP
        request_history = cache.get(cache_key, [])
        
        # Keep only requests within the last 60 seconds (1 minute)
        request_history = [t for t in request_history if now - t < 60]
        
        if len(request_history) >= 5:
            response = JsonResponse(
                {"detail": "Too Many Requests. Only 5 requests per minute are allowed."},
                status=429
            )
            # Add standard RateLimit headers
            response['Retry-After'] = str(int(60 - (now - request_history[0])))
            return response
            
        request_history.append(now)
        cache.set(cache_key, request_history, 60)
        
        response = self.get_response(request)
        return response
