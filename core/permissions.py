from rest_framework import permissions

class IsAdminUser(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'ADMIN'


class IsDoctor(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'DOCTOR'


class IsPatient(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'PATIENT'


class IsStaff(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == 'STAFF'


class IsDoctorOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user and request.user.is_authenticated and request.user.role == 'DOCTOR'


class IsOwnerOrStaffReadOnly(permissions.BasePermission):
    """
    Object-level permission:
    - Owners (e.g. the specific patient/doctor) can read/write.
    - Staff users can read.
    """
    def has_object_permission(self, request, view, obj):
        # Admin gets full access
        if request.user.role == 'ADMIN':
            return True
            
        # Check if staff is reading
        if request.user.role == 'STAFF' and request.method in permissions.SAFE_METHODS:
            return True
            
        # Check ownership
        user_field = getattr(obj, 'user', None)
        if user_field and user_field == request.user:
            return True
            
        # In case the object points to doctor profile or patient profile
        profile_user = getattr(getattr(obj, 'doctor', None), 'user', None) or getattr(getattr(obj, 'patient', None), 'user', None)
        if profile_user and profile_user == request.user:
            return True
            
        return False
