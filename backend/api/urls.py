from django.urls import path
from . import views

urlpatterns = [
    path('health/', views.health),
    path('me/', views.me),

    path('matches/', views.matches_list_create),
    path('matches/<int:pk>/', views.match_detail),

    path('seats/', views.seats_list_create),
    path('seats/<int:pk>/', views.seat_detail),

    path('tickets/', views.tickets_list_create),
    path('tickets/<int:pk>/', views.ticket_detail),
    path('tickets/scan/', views.scan_ticket),

    path('analytics/sales-per-section/', views.sales_per_section),
]
