from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import LoginView, LogoutView, MeView, UserViewSet, CaptainListView

router = DefaultRouter()
router.register('users', UserViewSet, basename='user')

urlpatterns = [
    path('login/', LoginView.as_view(), name='login'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('me/', MeView.as_view(), name='me'),
    path('captains/', CaptainListView.as_view(), name='captain-list'),
    path('', include(router.urls)),
]
