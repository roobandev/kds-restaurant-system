from rest_framework.pagination import PageNumberPagination


class StandardResultsPagination(PageNumberPagination):
    """
    Standard pagination used across the API. Clients may override the page
    size with ?page_size=, up to a sane maximum, which the Kitchen Display
    uses to pull a large batch of today's orders in one request.
    """
    page_size = 50
    page_size_query_param = 'page_size'
    max_page_size = 500
