# employees/views/auth_views.py
from django.shortcuts import render, redirect
from django.contrib import messages
from django.db import transaction
from django.contrib.auth.hashers import check_password
from ..models import Employee

# profilingsystem/views/auth_views.py
from django.shortcuts import render, redirect
from django.contrib import messages
from django.contrib.auth.hashers import check_password, make_password
from ..models import Employee

# employees/views/auth_views.py
from django.contrib.auth.hashers import check_password
from django.shortcuts import render, redirect
from ..models import Employee

def login_view(request):
    if request.method == 'POST':
        employee_id = request.POST.get('employee_id')
        birthdate = request.POST.get('birthdate')
        password = request.POST.get('password')
        
        print(f"Login attempt - ID: {employee_id}, Birthdate: {birthdate}")

        try:
            employee = Employee.objects.get(employee_id=employee_id)
            print(f"Employee found: {employee.full_name}, Role: {employee.role}")
            
            # Check birthdate
            birthdate_match = str(employee.birthdate) == birthdate
            print(f"Birthdate match: {birthdate_match}")
            
            # Check password using Django's check_password
            password_match = check_password(password, employee.password)
            print(f"Password match: {password_match}")
            
            if birthdate_match and password_match:
                # Login successful
                request.session['employee_id'] = employee.id
                request.session['role'] = employee.role
                request.session['full_name'] = employee.full_name
                
                if employee.role == 'ADMIN':
                    return redirect('admin_dashboard')
                else:
                    return redirect('employee_dashboard')
            else:
                error_message = "Invalid credentials. Please check your ID, birthdate, and password."
                if not birthdate_match:
                    error_message = "Birthdate does not match our records."
                elif not password_match:
                    error_message = "Invalid password."
                
                return render(request, 'main/login.html', {'error_message': error_message})
                
        except Employee.DoesNotExist:
            print("Employee not found")
            return render(request, 'main/login.html', {'error_message': 'Employee ID not found.'})
    
    return render(request, 'main/login.html')


def logout_view(request):
    request.session.flush()
    return redirect('login')