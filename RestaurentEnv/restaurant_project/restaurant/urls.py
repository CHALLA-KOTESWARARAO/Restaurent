from django.urls import path
from . import views

urlpatterns = [
    # Web admin
    path("", views.admin_login, name="login"),
    path("logout/", views.admin_logout, name="logout"),
    path("forgot-password/", views.forgot_password, name="forgot_password"),
    path("dashboard/", views.dashboard, name="dashboard"),

    # Web CRUD pages
    path("dishes/", views.dishes_list, name="dishes_list"),
    path("dishes/add/", views.add_dish, name="add_dish"),
    path("dishes/edit/<int:pk>/", views.edit_dish, name="edit_dish"),
    path("dishes/delete/<int:pk>/", views.delete_dish, name="delete_dish"),

    path("orders/", views.orders_list, name="orders_list"),
    path("orders/add/", views.add_order, name="add_order"),
    path("orders/edit/<int:pk>/", views.edit_order, name="edit_order"),
    path("orders/delete/<int:pk>/", views.delete_order, name="delete_order"),

    # API for React
    path("api/login/", views.api_login, name="api_login"),
    path("api/forgot-password/", views.api_forgot_password, name="api_forgot_password"),
    path("api/dishes/", views.api_dish_list_create, name="api_dishes"),
    path("api/dishes/<int:pk>/", views.api_dish_detail, name="api_dish_detail"),
    path("api/orders/", views.api_order_list_create, name="api_orders"),
    path("api/orders/<int:pk>/", views.api_order_detail, name="api_order_detail"),
    path(
        "api/reports/daily-sales/",
        views.daily_sales_report,
        name="daily_sales_report",
    ),
]
