from rest_framework.permissions import BasePermission


class IsFan(BasePermission):
    message = 'Fan role required.'

    def has_permission(self, request, view):
        return bool(request.user and getattr(request.user, 'role', None) == 'fan')


class IsGateStaff(BasePermission):
    message = 'Gate staff role required.'

    def has_permission(self, request, view):
        return bool(request.user and getattr(request.user, 'role', None) == 'gate_staff')
