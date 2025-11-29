// employees/static/js/employee.js
document.addEventListener("DOMContentLoaded", () => {
  const sections = document.querySelectorAll(".content-section");
  const navLinks = document.querySelectorAll(".nav-link[data-section]");
  
  // Update current time
  function updateCurrentTime() {
    const now = new Date();
    const options = { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    };
    const timeElement = document.getElementById('current-time');
    if (timeElement) {
      timeElement.textContent = now.toLocaleDateString('en-US', options);
    }
  }
  
  // Update time immediately and every second
  updateCurrentTime();
  setInterval(updateCurrentTime, 1000);

  // Section Navigation - Fixed version
  function switchSection(sectionId) {
    // Update active states for navigation
    navLinks.forEach(nav => nav.classList.remove("active"));
    
    // Activate the clicked nav link
    const activeNav = document.querySelector(`[data-section="${sectionId}"]`);
    if (activeNav) {
      activeNav.classList.add("active");
    }
    
    // Hide all sections and show target
    sections.forEach(sec => {
      sec.classList.remove("active");
    });
    
    const targetElement = document.getElementById(sectionId);
    if (targetElement) {
      targetElement.classList.add("active");
    }
  }

  // Navigation link click handlers
  navLinks.forEach(link => {
    link.addEventListener("click", e => {
      e.preventDefault(); // Prevent default link behavior
      e.stopPropagation(); // Stop event bubbling
      
      const targetSection = link.getAttribute("data-section");
      if (targetSection) {
        switchSection(targetSection);
      }
    });
  });

  // Quick action buttons
  const quickActionButtons = document.querySelectorAll('.action-btn[data-section]');
  quickActionButtons.forEach(button => {
    button.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      const targetSection = button.getAttribute('data-section');
      if (targetSection) {
        switchSection(targetSection);
      }
    });
  });

  // Enhanced Fingerprint Scan Simulation
  const scanBtn = document.getElementById("scan-fingerprint-btn");
  const status = document.getElementById("fingerprint-status");
  const clockControls = document.getElementById("clock-controls");
  const scannerIcon = document.getElementById("scanner-icon");

  if (scanBtn) {
    scanBtn.addEventListener("click", (e) => {
      e.preventDefault(); // Prevent any default behavior
      e.stopPropagation(); // Stop event bubbling
      
      status.innerHTML = '<div class="status-message"><i class="fas fa-sync-alt fa-spin"></i> Scanning fingerprint... Please place your finger on the scanner.</div>';
      scanBtn.disabled = true;
      if (scannerIcon) scannerIcon.classList.add('scanning');

      // Simulate 3s scan with progress
      let progress = 0;
      const progressInterval = setInterval(() => {
        progress += 33;
        if (progress >= 100) {
          clearInterval(progressInterval);
          status.innerHTML = '<div class="status-message success"><i class="fas fa-check-circle"></i> Fingerprint verified successfully! Identity confirmed.</div>';
          if (clockControls) clockControls.style.display = "block";
          scanBtn.disabled = false;
          if (scannerIcon) scannerIcon.classList.remove('scanning');
        }
      }, 1000);
    });
  }

  // Helper to read cookie for CSRF token
  function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
      const cookies = document.cookie.split(';');
      for (let i = 0; i < cookies.length; i++) {
        const cookie = cookies[i].trim();
        if (cookie.substring(0, name.length + 1) === (name + '=')) {
          cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
          break;
        }
      }
    }
    return cookieValue;
  }

  // Enhanced Clock In/Out with confirmation
  function setupClockButton(buttonId, action) {
    const button = document.getElementById(buttonId);
    if (button) {
      button.addEventListener("click", (e) => {
        e.preventDefault(); // Prevent any default behavior
        e.stopPropagation(); // Stop event bubbling
        
        const confirmMessage = action === 'IN' 
          ? 'Are you sure you want to Clock In and start your work day?'
          : 'Are you sure you want to Clock Out and end your work day?';
        
        if (confirm(confirmMessage)) {
          const url = button.dataset.url;
          const csrftoken = getCookie('csrftoken');
          
          // Show loading state
          const originalText = button.innerHTML;
          button.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Processing...`;
          button.disabled = true;
          
          fetch(url, { 
            method: "POST", 
            headers: { 
              'X-CSRFToken': csrftoken,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ action: action.toLowerCase() })
          })
          .then(response => response.json())
          .then(data => {
            if (data.success) {
              // Show success message
              const successMessage = action === 'IN' 
                ? '✅ Clock In successful! Have a productive day.'
                : '✅ Clock Out successful! Thank you for your work today.';
              
              alert(successMessage);
              location.reload();
            } else {
              alert('❌ ' + (data.message || 'Operation failed. Please try again.'));
              button.innerHTML = originalText;
              button.disabled = false;
            }
          })
          .catch(error => {
            console.error('Error:', error);
            alert('❌ Network error. Please check your connection and try again.');
            button.innerHTML = originalText;
            button.disabled = false;
          });
        }
      });
    }
  }

  // Setup clock buttons
  setupClockButton('clock-in-btn', 'IN');
  setupClockButton('clock-out-btn', 'OUT');

  // Form submission handlers
  const filterForm = document.querySelector('.filter-form');
  if (filterForm) {
    filterForm.addEventListener('submit', function(e) {
      // Allow form to submit normally, no prevention needed
      const submitBtn = this.querySelector('button[type="submit"]');
      if (submitBtn) {
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Filtering...`;
        submitBtn.disabled = true;
        
        // Re-enable button after a short delay in case form submission fails
        setTimeout(() => {
          submitBtn.innerHTML = originalText;
          submitBtn.disabled = false;
        }, 3000);
      }
    });
  }

  setupAjaxFilter();

  // Prevent any accidental navigation for all buttons
  document.addEventListener('click', (e) => {
    // If it's a button that should stay in the current section
    if (e.target.tagName === 'BUTTON' || e.target.closest('button')) {
      const button = e.target.tagName === 'BUTTON' ? e.target : e.target.closest('button');
      if (button.type !== 'submit' && !button.href) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
  });
});

// Add some visual enhancements
function addVisualEffects() {
  // Add subtle animations to cards on load
  const cards = document.querySelectorAll('.stat-card, .action-btn');
  cards.forEach((card, index) => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';
    
    setTimeout(() => {
      card.style.transition = 'all 0.5s ease';
      card.style.opacity = '1';
      card.style.transform = 'translateY(0)';
    }, index * 100);
  });
}

// Initialize when DOM is loaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', addVisualEffects);
} else {
  addVisualEffects();
}

// Additional safety: Override any hashchange events
window.addEventListener('hashchange', function(e) {
  // Prevent automatic scrolling to sections based on URL hash
  e.preventDefault();
  return false;
});

// Single date AJAX filter setup
function setupAjaxFilter() {
  const filterForm = document.getElementById('attendance-filter');
  const viewTodayBtn = document.getElementById('view-today-btn');
  const viewAllBtn = document.getElementById('view-all-btn');
  
  if (filterForm) {
    // Handle form submission
    filterForm.addEventListener('submit', function(e) {
      e.preventDefault();
      applyDateFilter();
    });

    // Handle "Today" button
    if (viewTodayBtn) {
      viewTodayBtn.addEventListener('click', function() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('selected_date').value = today;
        applyDateFilter();
      });
    }

    // Handle "View All" button
    if (viewAllBtn) {
      viewAllBtn.addEventListener('click', function() {
        document.getElementById('selected_date').value = '';
        applyDateFilter();
      });
    }
  }

  function applyDateFilter() {
    const form = document.getElementById('attendance-filter');
    const formData = new FormData(form);
    const url = form.getAttribute('action');
    const submitBtn = form.querySelector('button[type="submit"]');
    const recordsPanel = document.querySelector('.records-panel');

    // Show loading state
    const originalText = submitBtn ? submitBtn.innerHTML : '';
    if (submitBtn) {
      submitBtn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Loading...`;
      submitBtn.disabled = true;
    }

    // Show loading in the entire records panel
    if (recordsPanel) {
      const originalContent = recordsPanel.innerHTML;
      recordsPanel.innerHTML = `
        <div style="text-align: center; padding: 40px; color: #6b7280;">
          <i class="fas fa-spinner fa-spin fa-2x"></i>
          <p style="margin-top: 10px;">Loading attendance records...</p>
        </div>
      `;
    }

    // Build URL with query parameters
    const params = new URLSearchParams(formData);
    const fullUrl = `${url}?${params.toString()}`;

    // Send AJAX request
    fetch(fullUrl)
      .then(response => {
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.text();
      })
      .then(html => {
        // Parse the HTML response
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        
        // Find the entire records panel in the response
        const newRecordsPanel = doc.querySelector('.records-panel');
        
        if (newRecordsPanel && recordsPanel) {
          // Replace the entire records panel content
          recordsPanel.innerHTML = newRecordsPanel.innerHTML;
          
          // Re-initialize the filter setup since we replaced the HTML
          setTimeout(() => {
            setupAjaxFilter();
          }, 100);
        } else {
          throw new Error('Could not find records data in response');
        }
        
        // Restore button state
        if (submitBtn) {
          submitBtn.innerHTML = originalText;
          submitBtn.disabled = false;
        }
      })
      .catch(error => {
        console.error('Filter error:', error);
        
        // Show error message
        if (recordsPanel) {
          recordsPanel.innerHTML = `
            <div style="text-align: center; padding: 40px; color: #dc2626;">
              <i class="fas fa-exclamation-triangle fa-2x"></i>
              <p style="margin-top: 10px;">Error loading records. Please try again.</p>
              <button onclick="location.reload()" class="gov-button primary" style="margin-top: 10px;">
                <i class="fas fa-redo"></i>
                Reload Page
              </button>
            </div>
          `;
        }
        
        // Restore button state
        if (submitBtn) {
          submitBtn.innerHTML = originalText;
          submitBtn.disabled = false;
        }
      });
  }
}