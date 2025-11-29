// employees/static/js/administrator.js
document.addEventListener("DOMContentLoaded", () => {
  const sections = document.querySelectorAll(".content-section");
  const navLinks = document.querySelectorAll(".sidebar-nav .nav-link");

  // Tab Navigation
  navLinks.forEach(link => {
    link.addEventListener("click", e => {
      e.preventDefault();
      const targetId = link.getAttribute("href").slice(1);
      
      // Update active states
      navLinks.forEach(nav => nav.classList.remove("active"));
      link.classList.add("active");
      
      sections.forEach(sec => sec.classList.remove("active"));
      document.getElementById(targetId).classList.add("active");
      
      // Scroll to top when switching sections
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  // Enhanced Fingerprint Scan Simulation
  const scanBtn = document.getElementById("start-scan");
  const result = document.getElementById("scan-result");
  const form = document.getElementById("fingerprint-form");
  const scannerIcon = document.getElementById("scanner-icon");

  if (scanBtn) {
    scanBtn.addEventListener("click", () => {
      result.innerHTML = `
        <div class="scanner-status" style="background: #fef3c7; color: #d97706;">
          <i class="fas fa-sync-alt fa-spin"></i>
          Scanning... Please place your finger on the scanner.
        </div>
      `;
      scanBtn.disabled = true;
      scannerIcon.classList.add('scanning');

      // Simulate 3s scan with progress
      setTimeout(() => {
        result.innerHTML = `
          <div class="scanner-status" style="background: #d1fae5; color: #059669;">
            <i class="fas fa-check-circle"></i>
            Fingerprint captured successfully! Template stored securely.
          </div>
        `;
        form.classList.remove('hidden');
        scanBtn.disabled = false;
        scannerIcon.classList.remove('scanning');
      }, 3000);
    });
  }

  // Enhanced Export to CSV
  window.exportToCSV = () => {
    const table = document.querySelector(".report-section table");
    if (!table) {
      alert('No table found to export.');
      return;
    }

    let csv = [];
    const rows = table.querySelectorAll("tr");

    for (let row of rows) {
      let cols = [...row.querySelectorAll("td, th")].map(el => {
        // Remove icons and extra formatting
        let text = el.innerText;
        // Clean up the text
        text = text.replace(/[\n\r]+|[\s]{2,}/g, ' ').trim();
        return `"${text}"`;
      });
      csv.push(cols.join(","));
    }

    const csvFile = new Blob([csv.join("\n")], { type: "text/csv" });
    const downloadLink = document.createElement("a");
    const timestamp = new Date().toISOString().slice(0,10).replace(/-/g, '');
    downloadLink.download = `government_report_${timestamp}.csv`;
    downloadLink.href = URL.createObjectURL(csvFile);
    downloadLink.style.display = "none";
    
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  // PDF Report Generation (placeholder)
  window.generatePDF = () => {
    alert('PDF generation feature would be implemented with a proper PDF library.');
    // This would typically use a library like jsPDF or make an API call
  };

  // Form validation and enhancements
  const forms = document.querySelectorAll('form');
  forms.forEach(form => {
    form.addEventListener('submit', function(e) {
      const submitBtn = this.querySelector('button[type="submit"]');
      if (submitBtn) {
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
        submitBtn.disabled = true;
        
        // Re-enable after 3 seconds in case of error
        setTimeout(() => {
          submitBtn.innerHTML = originalText;
          submitBtn.disabled = false;
        }, 3000);
      }
    });
  });

  // Date input enhancements
  const dateInputs = document.querySelectorAll('input[type="date"]');
  dateInputs.forEach(input => {
    // Set max date to today
    input.max = new Date().toISOString().split('T')[0];
  });

  // Auto-focus first input in forms
  const firstInputs = document.querySelectorAll('.form-card input:first-of-type');
  firstInputs.forEach(input => {
    setTimeout(() => input.focus(), 100);
  });

  // Add smooth scrolling for better UX
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      if (this.getAttribute('href') !== '#') {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
          target.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
        }
      }
    });
  });

  // Initialize tooltips for better UX
  function initTooltips() {
    const elements = document.querySelectorAll('[data-tooltip]');
    elements.forEach(el => {
      el.addEventListener('mouseenter', showTooltip);
      el.addEventListener('mouseleave', hideTooltip);
    });
  }

  function showTooltip(e) {
    const tooltip = document.createElement('div');
    tooltip.className = 'gov-tooltip';
    tooltip.textContent = this.getAttribute('data-tooltip');
    document.body.appendChild(tooltip);
    
    const rect = this.getBoundingClientRect();
    tooltip.style.left = rect.left + 'px';
    tooltip.style.top = (rect.top - tooltip.offsetHeight - 5) + 'px';
  }

  function hideTooltip() {
    const tooltip = document.querySelector('.gov-tooltip');
    if (tooltip) {
      tooltip.remove();
    }
  }

  // Initialize tooltips
  initTooltips();
});

// Add some visual enhancements
function addVisualEffects() {
  // Add subtle animations to cards on load
  const cards = document.querySelectorAll('.stat-card, .form-card, .report-section');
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