from rest_framework import serializers
from .models import StaffProfile
from core.serializers import UserSerializer

class StaffProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    user_id = serializers.IntegerField(write_only=True, required=False)

    class Meta:
        model = StaffProfile
        fields = (
            'id', 'user', 'user_id', 'role', 'department', 
            'shift_start', 'shift_end', 'is_active'
        )

    def create(self, validated_data):
        user_id = validated_data.pop('user_id', None)
        if user_id:
            validated_data['user_id'] = user_id
        else:
            request = self.context.get('request')
            if request and request.user:
                validated_data['user'] = request.user
        return super().create(validated_data)
