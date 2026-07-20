from rest_framework import viewsets, status, filters
from rest_framework.authtoken.models import Token
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import User
from .permissions import IsAdmin
from .serializers import (
    UserSerializer,
    UserCreateUpdateSerializer,
    LoginSerializer,
)


class LoginView(APIView):
    """
    POST /api/auth/login/
    body: { "username": "...", "password": "..." }
    Returns an auth token + the user's profile (including role), which the
    frontend uses to decide which screens/routes to expose.
    """
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        token, _ = Token.objects.get_or_create(user=user)
        return Response({
            'token': token.key,
            'user': UserSerializer(user).data,
        })


class LogoutView(APIView):
    """POST /api/auth/logout/ - invalidates the current auth token."""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        Token.objects.filter(user=request.user).delete()
        return Response({'detail': 'Logged out successfully.'}, status=status.HTTP_200_OK)


class MeView(APIView):
    """GET /api/auth/me/ - returns the currently authenticated user's profile."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)


class UserViewSet(viewsets.ModelViewSet):
    """
    Admin-only CRUD for staff accounts (Captains & Kitchen Staff).

    Supports ?role=CAPTAIN or ?role=KITCHEN to filter, which the waiter
    order screen uses to populate the "Captain Name" dropdown.
    """
    queryset = User.objects.all().order_by('first_name', 'username')
    permission_classes = [IsAdmin]
    filter_backends = [filters.SearchFilter]
    search_fields = ['username', 'first_name', 'last_name']

    def get_serializer_class(self):
        if self.action in ('create', 'update', 'partial_update'):
            return UserCreateUpdateSerializer
        return UserSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        role = self.request.query_params.get('role')
        if role:
            qs = qs.filter(role=role.upper())
        return qs


class CaptainListView(APIView):
    """
    GET /api/auth/captains/
    Lightweight, non-admin-restricted endpoint that any authenticated staff
    member (e.g. a captain creating an order) can call to populate the
    "Captain Name" dropdown, without needing full user-management access.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        captains = User.objects.filter(
            role=User.Role.CAPTAIN, is_active=True, is_active_staff=True
        ).order_by('first_name', 'username')
        return Response(UserSerializer(captains, many=True).data)
