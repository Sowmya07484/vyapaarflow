
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

from .views import (
    BusinessViewSet,
    CustomerViewSet,
    ProductViewSet,
    OrderViewSet,
    RegisterView,
)

router = DefaultRouter()
router.register("businesses", BusinessViewSet, basename="business")
router.register("customers", CustomerViewSet, basename="customer")
router.register("products", ProductViewSet, basename="product")
router.register("orders", OrderViewSet, basename="order")

urlpatterns = [
    path("", include(router.urls)),
    path("auth/login/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("auth/register/", RegisterView.as_view(), name="user_register"),
    path("auth/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
]
