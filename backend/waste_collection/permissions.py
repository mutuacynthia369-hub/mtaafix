from rest_framework.permissions import BasePermission


# Only administrators can access admin endpoints
class IsAdminUser(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == 'ADMIN'
        )


# Only collectors can access collector endpoints
class IsCollectorUser(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == 'COLLECTOR'
        )