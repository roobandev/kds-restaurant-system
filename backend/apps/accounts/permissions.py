from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsAdmin(BasePermission):
    """Allows access only to Admin users."""

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_admin)


class IsAdminOrReadOnly(BasePermission):
    """
    Anyone authenticated can read (GET/HEAD/OPTIONS), but only Admin users
    can create/update/delete. Used for master data like Tables, Categories,
    and Menu Items, which Captains/Kitchen staff need to read but not edit.
    """

    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False
        if request.method in SAFE_METHODS:
            return True
        return request.user.is_admin


class IsCaptainOrAdmin(BasePermission):
    """Allows access to Captains (waiters) and Admins - used for order creation."""

    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and (user.is_captain or user.is_admin))


class IsKitchenOrAdmin(BasePermission):
    """Allows access to Kitchen staff and Admins - used for order status updates."""

    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and (user.is_kitchen or user.is_admin))
