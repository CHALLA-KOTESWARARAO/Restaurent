from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required, user_passes_test
from django.contrib.auth.models import User
from django.contrib import messages
from django.conf import settings
from django.core.mail import send_mail

from rest_framework.decorators import (
    api_view,
    authentication_classes,
    permission_classes,
)
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import status

from django.db.models import Sum, F
from datetime import datetime

from .models import Dish, Order, OrderItem
from .serializers import DishSerializer, OrderSerializer

import random, string


# ----------------------------------------------
# Only admin allowed (web views)
# ----------------------------------------------
def admin_required(view):
    return user_passes_test(lambda u: u.is_staff)(view)


# ----------------------------------------------
# WEB LOGIN / LOGOUT
# ----------------------------------------------
def admin_login(request):
    if request.method == "POST":
        username = request.POST.get("username")
        password = request.POST.get("password")

        user = authenticate(request, username=username, password=password)

        if user and user.is_staff:
            login(request, user)
            return redirect("dashboard")
        messages.error(request, "Invalid credentials or not admin")

    return render(request, "restaurant/login.html")


def admin_logout(request):
    logout(request)
    return redirect("login")


# ----------------------------------------------
# JWT LOGIN FOR REACT
# ----------------------------------------------
@api_view(["POST"])
@permission_classes([AllowAny])
def api_login(request):
    username = request.data.get("username")
    password = request.data.get("password")

    if not username or not password:
        return Response({"error": "Username and password required"}, status=400)

    user = authenticate(username=username, password=password)
    if user and user.is_staff:
        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "access": str(refresh.access_token),
                "refresh": str(refresh),
            }
        )
    return Response({"error": "Invalid credentials"}, status=401)


# ----------------------------------------------
# WEB DASHBOARD
# ----------------------------------------------
@login_required
@admin_required
def dashboard(request):
    return render(
        request,
        "restaurant/dashboard.html",
        {
            "dish_count": Dish.objects.count(),
            "order_count": Order.objects.count(),
        },
    )


# =====================================================
# WEB DISH CRUD (HTML FORMS)
# =====================================================
@login_required
@admin_required
def dishes_list(request):
    dishes = Dish.objects.all()
    return render(request, "restaurant/dishes_list.html", {"dishes": dishes})


@login_required
@admin_required
def add_dish(request):
    if request.method == "POST":
        name = request.POST["name"]
        price = request.POST["price"]
        desc = request.POST.get("description", "")
        image = request.FILES.get("image")
        Dish.objects.create(name=name, price=price, description=desc, image=image)
        return redirect("dishes_list")

    return render(request, "restaurant/dish_add.html")


@login_required
@admin_required
def edit_dish(request, pk):
    dish = get_object_or_404(Dish, id=pk)

    if request.method == "POST":
        dish.name = request.POST["name"]
        dish.price = request.POST["price"]
        dish.description = request.POST.get("description", "")
        if "image" in request.FILES:
            dish.image = request.FILES["image"]
        dish.save()
        return redirect("dishes_list")

    return render(request, "restaurant/dish_edit.html", {"dish": dish})


@login_required
@admin_required
def delete_dish(request, pk):
    dish = get_object_or_404(Dish, id=pk)
    dish.delete()
    return redirect("dishes_list")


# =====================================================
# WEB ORDER CRUD (HTML FORMS)
# =====================================================
@login_required
@admin_required
def orders_list(request):
    orders = Order.objects.all().order_by("-id")
    return render(request, "restaurant/orders_list.html", {"orders": orders})


@login_required
@admin_required
def add_order(request):
    dishes = Dish.objects.all()

    if request.method == "POST":
        customer = request.POST["customer_name"]
        table = request.POST["table_number"]

        order = Order.objects.create(customer_name=customer, table_number=table)

        for dish in dishes:
            qty = request.POST.get(f"qty_{dish.id}")
            if qty and int(qty) > 0:
                OrderItem.objects.create(
                    order=order, dish=dish, quantity=int(qty), price=dish.price
                )

        return redirect("orders_list")

    return render(request, "restaurant/order_add.html", {"dishes": dishes})


@login_required
@admin_required
def edit_order(request, pk):
    order = get_object_or_404(Order, id=pk)
    dishes = Dish.objects.all()

    if request.method == "POST":
        order.customer_name = request.POST["customer_name"]
        order.table_number = request.POST["table_number"]
        order.status = request.POST["status"]
        order.save()

        order.items.all().delete()
        for d in dishes:
            qty = request.POST.get(f"qty_{d.id}")
            if qty and int(qty) > 0:
                OrderItem.objects.create(
                    order=order, dish=d, quantity=int(qty), price=d.price
                )

        return redirect("orders_list")

    return render(
        request, "restaurant/order_edit.html", {"order": order, "dishes": dishes}
    )


@login_required
@admin_required
def delete_order(request, pk):
    order = get_object_or_404(Order, id=pk)
    order.delete()
    return redirect("orders_list")


# =====================================================
# FORGOT PASSWORD (WEB)
# =====================================================
def generate_password():
    chars = string.ascii_letters + string.digits
    return "".join(random.choice(chars) for _ in range(10))


def forgot_password(request):
    if request.method == "POST":
        email = request.POST["email"]
        try:
            admin = User.objects.get(email=email, is_staff=True)
        except User.DoesNotExist:
            messages.error(request, "Admin not found")
            return redirect("forgot_password")

        new_pass = generate_password()
        admin.set_password(new_pass)
        admin.save()

        send_mail(
            "Admin Password Reset",
            f"Your new password is: {new_pass}",
            settings.DEFAULT_FROM_EMAIL,
            [email],
        )
        messages.success(request, "New password has been emailed!")
        return redirect("login")

    return render(request, "restaurant/forgot_password.html")


# =====================================================
# API: DISH CRUD (JSON) FOR REACT
# =====================================================
@api_view(["GET", "POST"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def api_dish_list_create(request):
    if request.method == "GET":
        dishes = Dish.objects.all().order_by("-created_at")
        serializer = DishSerializer(dishes, many=True)
        return Response(serializer.data)

    # POST
    data = request.data.copy()
    # For multipart, request.FILES holds the image
    image = request.FILES.get("image")
    if image:
        data["image"] = image

    serializer = DishSerializer(data=data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["GET", "PUT", "DELETE"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def api_dish_detail(request, pk):
    dish = get_object_or_404(Dish, pk=pk)

    if request.method == "GET":
        serializer = DishSerializer(dish)
        return Response(serializer.data)

    if request.method == "PUT":
        data = request.data.copy()
        image = request.FILES.get("image")
        if image:
            data["image"] = image
        serializer = DishSerializer(dish, data=data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    if request.method == "DELETE":
        dish.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# =====================================================
# API: ORDER CRUD (JSON) FOR REACT
# =====================================================
@api_view(["GET", "POST"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def api_order_list_create(request):
    if request.method == "GET":
        orders = Order.objects.all().order_by("-created_at")
        serializer = OrderSerializer(orders, many=True)
        return Response(serializer.data)

    serializer = OrderSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(["GET", "PUT", "DELETE"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def api_order_detail(request, pk):
    order = get_object_or_404(Order, pk=pk)

    if request.method == "GET":
        serializer = OrderSerializer(order)
        return Response(serializer.data)

    if request.method == "PUT":
        serializer = OrderSerializer(order, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    if request.method == "DELETE":
        order.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# =====================================================
# API: DAILY SALES REPORT
# =====================================================
@api_view(["GET"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def daily_sales_report(request):
    date_str = request.GET.get("date")
    if date_str:
        try:
            target_date = datetime.strptime(date_str, "%Y-%m-%d").date()
        except ValueError:
            return Response(
                {"error": "Invalid date format. Use YYYY-MM-DD."},
                status=status.HTTP_400_BAD_REQUEST,
            )
    else:
        target_date = datetime.today().date()

    orders = Order.objects.filter(created_at__date=target_date)
    total_orders = orders.count()
    items = OrderItem.objects.filter(order__in=orders)
    total_sales = (
        items.aggregate(total=Sum(F("price") * F("quantity")))["total"] or 0
    )

    dish_summary = (
        items.values("dish__id", "dish__name")
        .annotate(
            total_quantity=Sum("quantity"),
            total_amount=Sum(F("price") * F("quantity")),
        )
        .order_by("-total_amount")
    )

    return Response(
        {
            "date": str(target_date),
            "total_orders": total_orders,
            "total_sales": float(total_sales),
            "dish_breakdown": [
                {
                    "dish_id": row["dish__id"],
                    "dish_name": row["dish__name"],
                    "total_quantity": row["total_quantity"],
                    "total_amount": float(row["total_amount"] or 0),
                }
                for row in dish_summary
            ],
        }
    )


# =====================================================
# API: FORGOT PASSWORD (JSON) FOR REACT
# =====================================================
@api_view(["POST"])
@permission_classes([AllowAny])
def api_forgot_password(request):
    email = request.data.get("email")
    if not email:
        return Response({"error": "Email required"}, status=400)

    try:
        admin = User.objects.get(email=email, is_staff=True)
    except User.DoesNotExist:
        return Response({"error": "Admin not found"}, status=404)

    new_pass = generate_password()
    admin.set_password(new_pass)
    admin.save()

    send_mail(
        "Admin Password Reset",
        f"Your new password is: {new_pass}",
        settings.DEFAULT_FROM_EMAIL,
        [email],
    )
    return Response({"message": "New password sent to email"})
