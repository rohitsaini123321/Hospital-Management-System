from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import StaffProfile
from .serializers import StaffProfileSerializer
from core.permissions import IsStaff, IsAdminUser

class StaffProfileViewSet(viewsets.ModelViewSet):
    queryset = StaffProfile.objects.all()
    serializer_class = StaffProfileSerializer

    def get_permissions(self):
        # Only admin or staff can view/edit staff list
        if self.action in ['list', 'retrieve']:
            return [permissions.IsAuthenticated(), (IsStaff | IsAdminUser)()]
        # Only admins can create/delete staff profiles generally
        return [permissions.IsAuthenticated(), IsAdminUser()]

    def perform_create(self, serializer):
        serializer.save()

    @action(detail=False, methods=['get', 'put', 'patch'], permission_classes=[permissions.IsAuthenticated, IsStaff])
    def me(self, request):
        """
        Endpoint to retrieve/update the current staff member's profile.
        """
        try:
            profile = request.user.staff_profile
        except StaffProfile.DoesNotExist:
            if request.method == 'GET':
                return Response({"detail": "Staff profile not found."}, status=status.HTTP_404_NOT_FOUND)
            # Create a shell profile for PUT/PATCH
            profile = StaffProfile.objects.create(
                user=request.user,
                role=StaffProfile.RoleChoices.NURSE,
                department="General",
                shift_start="09:00:00",
                shift_end="17:00:00"
            )

        if request.method == 'GET':
            serializer = self.get_serializer(profile)
            return Response(serializer.data)
            
        serializer = self.get_serializer(profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)
