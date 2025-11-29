# employees/views/employee_views.py
from django.shortcuts import render, redirect
from django.contrib import messages
from django.utils import timezone
from django.http import JsonResponse
from ..models import Employee, AttendanceLog, FingerprintData
from django.shortcuts import get_object_or_404
from datetime import datetime, timedelta
from django.template.loader import render_to_string


def get_time_greeting():
    """Return a greeting based on the current time of day."""
    hour = datetime.now().hour
    if hour < 12:
        return "Good Morning"
    elif hour < 18:
        return "Good Afternoon"
    else:
        return "Good Evening"

def employee_dashboard(request):
    if request.session.get('role') != 'EMPLOYEE':
        return redirect('login')

    employee_id = request.session.get('employee_id')
    employee = get_object_or_404(Employee, id=employee_id)
    
    # Get today's logs
    today = timezone.now()
    today_logs = AttendanceLog.objects.filter(
        employee=employee,
        timestamp__date=today.date()
    ).order_by('-timestamp')
    
    # Calculate monthly attendance
    monthly_attendance = AttendanceLog.objects.filter(
        employee=employee,
        timestamp__month=today.month,
        timestamp__year=today.year
    ).count()
    
    context = {
        'employee': employee,
        'today_logs': today_logs,
        'monthly_attendance': monthly_attendance,
        'current_date': today.strftime("%B %d, %Y"),
        'time_greeting': get_time_greeting(),
        'active_section': 'dashboard'
    }
    return render(request, 'main/employee.html', context)

def clock_in_out(request):
    if not request.session.get('employee_id') or request.session.get('role') != 'EMPLOYEE':
        return JsonResponse({'success': False, 'message': 'Not authorized'}, status=403)

    if request.method == "POST":
        emp_id = request.session['employee_id']
        employee = get_object_or_404(Employee, id=emp_id)

        # Get the last log for this employee
        last_log = AttendanceLog.objects.filter(employee=employee).order_by('-timestamp').first()

        # Prevent rapid consecutive actions (within 30 seconds)
        if last_log and (timezone.now() - last_log.timestamp).seconds < 30:
            return JsonResponse({
                'success': False, 
                'message': 'Please wait 30 seconds between clock actions'
            })

        # Determine action: OUT if last was IN, otherwise IN
        action = 'OUT' if last_log and last_log.action_type == 'IN' else 'IN'

        # Create the attendance log
        attendance_log = AttendanceLog.objects.create(
            employee=employee,
            action_type=action
        )

        return JsonResponse({
            'success': True,
            'message': f'Successfully clocked {action.lower()} at {attendance_log.timestamp.strftime("%H:%M:%S")}',
            'action': action,
            'timestamp': attendance_log.timestamp.isoformat()
        })
    
    else:
        # Handle GET request - return the clock in/out section
        employee_id = request.session.get('employee_id')
        employee = get_object_or_404(Employee, id=employee_id)
        
        today = timezone.now()
        today_logs = AttendanceLog.objects.filter(
            employee=employee,
            timestamp__date=today.date()
        ).order_by('-timestamp')
        
        monthly_attendance = AttendanceLog.objects.filter(
            employee=employee,
            timestamp__month=today.month,
            timestamp__year=today.year
        ).count()
        
        context = {
            'employee': employee,
            'today_logs': today_logs,
            'monthly_attendance': monthly_attendance,
            'current_date': today.strftime("%B %d, %Y"),
            'time_greeting': get_time_greeting(),
            'active_section': 'clockinout'
        }
        return render(request, 'main/employee.html', context)

def attendance_history(request):
    if request.session.get('role') != 'EMPLOYEE':
        return redirect('login')

    employee_id = request.session.get('employee_id')
    employee = get_object_or_404(Employee, id=employee_id)
    
    selected_date = request.GET.get('selected_date')
    logs = AttendanceLog.objects.filter(employee=employee).order_by('-timestamp')
    
    if selected_date:
        logs = logs.filter(timestamp__date=selected_date)
    
    # Group logs by date
    date_groups = []
    unique_dates = set()
    
    for log in logs:
        unique_dates.add(log.timestamp.date())
    
    for date in sorted(unique_dates, reverse=True):
        date_logs = logs.filter(timestamp__date=date)
        time_ins = [log.timestamp for log in date_logs if log.action_type == 'IN']
        time_outs = [log.timestamp for log in date_logs if log.action_type == 'OUT']
        
        date_groups.append({
            'date': date,
            'time_ins': time_ins,
            'time_outs': time_outs
        })
    
    # Calculate monthly attendance
    today = timezone.now()
    monthly_attendance = AttendanceLog.objects.filter(
        employee=employee,
        timestamp__month=today.month,
        timestamp__year=today.year
    ).count()
    
    today_logs = AttendanceLog.objects.filter(
        employee=employee,
        timestamp__date=today.date()
    ).order_by('-timestamp')
    
    context = {
        'employee': employee,
        'logs': logs,
        'date_groups': date_groups,  # Use this for simpler template
        'selected_date': selected_date,
        'monthly_attendance': monthly_attendance,
        'today_logs': today_logs,
        'current_date': timezone.now().strftime("%B %d, %Y"),
        'time_greeting': get_time_greeting(),
        'active_section': 'attendance'
    }
    
    return render(request, 'main/employee.html', context)