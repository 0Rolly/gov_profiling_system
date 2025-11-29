# employees/views/administrator_views.py
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib import messages
from django.db import transaction
from ..models import Employee, Department, FingerprintData, ActivityLog, AttendanceLog
from django.utils import timezone

def admin_dashboard(request):
    if request.session.get('role') != 'ADMIN':
        return redirect('login')

    total_employees = Employee.objects.count()
    total_departments = Department.objects.count()
    
    # Get today's date
    today = timezone.now().date()
    
    # Get today's attendance logs with employee details
    today_attendance_logs = AttendanceLog.objects.filter(
        timestamp__date=today
    ).select_related('employee', 'employee__department').order_by('-timestamp')
    
    # Count today's attendance records
    today_attendance_count = today_attendance_logs.count()

    context = {
        'total_employees': total_employees,
        'total_departments': total_departments,
        'today_attendance': today_attendance_count,
        'today_attendance_logs': today_attendance_logs,  # Add detailed logs
    }
    return render(request, 'main/administrator.html', context)

def employee_management(request):
    if request.session.get('role') != 'ADMIN':
        return redirect('login')

    employees = Employee.objects.select_related('department').all()
    departments = Department.objects.all()

    dept_filter = request.GET.get('department')
    if dept_filter:
        employees = employees.filter(department__id=dept_filter)

    context = {
        'employees': employees,
        'departments': departments,
        'selected_dept': dept_filter,
    }
    return render(request, 'main/administrator.html', context)

def add_employee(request):
    if request.session.get('role') != 'ADMIN':
        return redirect('login')

    if request.method == "POST":
        full_name = request.POST.get("full_name")
        department_id = request.POST.get("department")
        position = request.POST.get("position")
        birthdate = request.POST.get("birthdate")
        email = request.POST.get("email")
        phone = request.POST.get("phone")
        employee_id = request.POST.get("employee_id")
        password = request.POST.get("password")

        if Employee.objects.filter(employee_id=employee_id).exists():
            messages.error(request, "Employee ID already exists.")
            return redirect('add_employee')

        department = get_object_or_404(Department, id=department_id)

        with transaction.atomic():
            employee = Employee.objects.create(
                employee_id=employee_id,
                full_name=full_name,
                department=department,
                position=position,
                birthdate=birthdate,
                email=email,
                phone=phone,
                password=password,
                role='EMPLOYEE'
            )

            # Log activity
            admin = Employee.objects.get(id=request.session['employee_id'])
            ActivityLog.objects.create(
                admin=admin,
                action="Employee Added",
                description=f"Added new employee: {employee.full_name} (ID: {employee.employee_id})"
            )

            messages.success(request, "Employee saved. Please enroll fingerprint.")
            request.session['pending_employee_id'] = employee.id
            return redirect('enroll_fingerprint')

    departments = Department.objects.all()
    return render(request, 'main/administrator.html', {'departments': departments})

def enroll_fingerprint(request):
    if request.session.get('role') != 'ADMIN':
        return redirect('login')

    employee_id = request.session.get('pending_employee_id')
    if not employee_id:
        messages.error(request, "No employee selected for enrollment.")
        return redirect('add_employee')

    employee = get_object_or_404(Employee, id=employee_id)

    if request.method == "POST":
        # This will be handled via JS + ZKTeco SDK
        # Simulate fingerprint capture success
        template_data = b"dummy_fingerprint_template_data"  # Replace with real SDK data
        FingerprintData.objects.create(
            employee=employee,
            fingerprint_template=template_data
        )
        del request.session['pending_employee_id']
        messages.success(request, "Fingerprint enrolled successfully!")
        return redirect('employee_management')

    return render(request, 'main/administrator.html', {'employee': employee})

def time_in_out_logs(request):
    if request.session.get('role') != 'ADMIN':
        return redirect('login')

    logs = AttendanceLog.objects.select_related('employee__department').all().order_by('-timestamp')
    start_date = request.GET.get('start_date')
    end_date = request.GET.get('end_date')

    if start_date and end_date:
        logs = logs.filter(timestamp__date__range=[start_date, end_date])

    return render(request, 'main/administrator.html', {'logs': logs})

def reports(request):
    if request.session.get('role') != 'ADMIN':
        return redirect('login')

    activity_logs = ActivityLog.objects.select_related('admin').all().order_by('-timestamp')
    attendance_logs = AttendanceLog.objects.select_related('employee').all().order_by('-timestamp')
    departments = Department.objects.all()
    positions = Employee.objects.values_list('position', flat=True).distinct()

    return render(request, 'main/administrator.html', {
        'activity_logs': activity_logs,
        'attendance_logs': attendance_logs,
        'departments': departments,
        'positions': positions,
    })
