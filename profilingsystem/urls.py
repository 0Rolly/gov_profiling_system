# profilingsystem/urls.py
from django.urls import path
from .views.auth_views import login_view, logout_view
from .views.administrator_views import (
    admin_dashboard, 
    employee_management, 
    add_employee, 
    enroll_fingerprint, 
    time_in_out_logs, 
    reports
)
from .views.employee_views import (
    employee_dashboard, 
    clock_in_out, 
    attendance_history
)

urlpatterns = [
    # Login & Logout
    path('', login_view, name='login'),
    path('logout/', logout_view, name='logout'),
    
    # Administrator URLs
    path('administrator/dashboard/', admin_dashboard, name='admin_dashboard'),
    path('administrator/employees/', employee_management, name='employee_management'),
    path('administrator/add-employee/', add_employee, name='add_employee'),
    path('administrator/enroll-fingerprint/', enroll_fingerprint, name='enroll_fingerprint'),
    path('administrator/logs/', time_in_out_logs, name='time_in_out_logs'),
    path('administrator/reports/', reports, name='reports'),

    # Employee URLs - Fixed paths
    path('employee/dashboard/', employee_dashboard, name='employee_dashboard'),
    path('employee/clock-in-out/', clock_in_out, name='clock_in_out'),
    path('employee/attendance/', attendance_history, name='attendance_history'),
]