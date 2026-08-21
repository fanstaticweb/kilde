/**
 * KILDE Retreat - Warm Nordic Minimalism
 * Interactive elements: Custom Datepicker (WarmCalendar), Sticky scroll observer, mobile nav.
 */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize components
    initMobileMenu();
    initScrollTracker();
    initSpacesObserver();
    initBookingWorkflow();
    handleMobileSpaces();
});

/**
 * 1. Mobile Menu Toggle
 */
function initMobileMenu() {
    const toggle = document.querySelector('.mobile-menu-toggle');
    const nav = document.querySelector('.mobile-nav');
    
    if (!toggle || !nav) return;

    toggle.addEventListener('click', () => {
        const isActive = toggle.classList.toggle('is-active');
        nav.classList.toggle('is-active', isActive);
        
        // Disable body scroll when menu is active
        document.body.style.overflow = isActive ? 'hidden' : '';
    });

    // Close mobile nav when clicking a link
    const mobileLinks = document.querySelectorAll('.mobile-nav-item');
    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            toggle.classList.remove('is-active');
            nav.classList.remove('is-active');
            document.body.style.overflow = '';
        });
    });
}

// Global mobile menu toggle wrapper for onClick actions in index.html
window.toggleMobileMenu = () => {
    const toggle = document.querySelector('.mobile-menu-toggle');
    const nav = document.querySelector('.mobile-nav');
    if (toggle && nav) {
        toggle.classList.remove('is-active');
        nav.classList.remove('is-active');
        document.body.style.overflow = '';
    }
};

/**
 * 2. Scroll Indicator & Booking Bar Visibility Tracker
 */
function initScrollTracker() {
    const scrollIndicator = document.getElementById('scroll-indicator');
    const bookingBar = document.querySelector('.booking-bar-wrapper');
    
    let lastScrollY = window.scrollY;

    window.addEventListener('scroll', () => {
        const currentScrollY = window.scrollY;

        // Fade out Hero scroll indicator
        if (scrollIndicator) {
            if (currentScrollY > 100) {
                scrollIndicator.style.opacity = '0';
                scrollIndicator.style.pointerEvents = 'none';
            } else {
                scrollIndicator.style.opacity = '0.8';
                scrollIndicator.style.pointerEvents = 'all';
            }
        }

        // Hide/Show floating booking bar based on scroll direction
        if (bookingBar) {
            if (currentScrollY > lastScrollY && currentScrollY > 300) {
                bookingBar.classList.add('is-hidden');
            } else {
                bookingBar.classList.remove('is-hidden');
            }
        }

        lastScrollY = currentScrollY;
    }, { passive: true });
}

/**
 * 3. Spaces Split-Screen Active State Observer
 * Links the scrolling images on the right with the sticky text elements on the left.
 */
function initSpacesObserver() {
    if (window.innerWidth <= 992) return;

    const imageBlocks = document.querySelectorAll('.room-image-block');
    const infoBlocks = document.querySelectorAll('.room-info');

    const observerOptions = {
        root: null,
        rootMargin: '-25% 0px -35% 0px',
        threshold: 0.2
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const activeRoomNum = entry.target.getAttribute('data-room');
                
                infoBlocks.forEach(info => {
                    const roomNum = info.getAttribute('data-room');
                    if (roomNum === activeRoomNum) {
                        info.classList.add('is-active');
                    } else {
                        info.classList.remove('is-active');
                    }
                });
            }
        });
    }, observerOptions);

    imageBlocks.forEach(block => observer.observe(block));
}

/**
 * 4. Progressive Enhancement: Mobile layout reconstruction
 * Clones images from the scrolling column and injects them inline for clean mobile stacking.
 */
function handleMobileSpaces() {
    const isMobile = window.innerWidth <= 992;
    if (!isMobile) return;

    const infoBlocks = document.querySelectorAll('.room-info');
    
    infoBlocks.forEach(info => {
        if (info.querySelector('.room-img-mobile')) return;
        
        const roomNum = info.getAttribute('data-room');
        const correspondingBlock = document.querySelector(`.room-image-block[data-room="${roomNum}"]`);
        
        if (correspondingBlock) {
            const originalImg = correspondingBlock.querySelector('img');
            if (originalImg) {
                const mobileImg = originalImg.cloneNode(true);
                mobileImg.classList.add('room-img-mobile');
                
                mobileImg.style.width = '100%';
                mobileImg.style.marginTop = '2rem';
                mobileImg.style.aspectRatio = '4/3';
                mobileImg.style.objectFit = 'cover';
                mobileImg.style.filter = 'grayscale(8%) sepia(5%)';
                
                info.appendChild(mobileImg);
            }
        }
    });
}

// Re-evaluate on resize (with debounce)
let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        if (window.innerWidth <= 992) {
            handleMobileSpaces();
        } else {
            const mobileImgs = document.querySelectorAll('.room-img-mobile');
            mobileImgs.forEach(img => img.remove());
            initSpacesObserver();
        }
    }, 250);
});


/**
 * 5. CUSTOM DATEPICKER (WarmCalendar Class)
 * Hand-crafted, modern, accessible date picker matching Japandi aesthetics.
 */
class WarmCalendar {
    constructor(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;
        
        this.trigger = this.container.querySelector('.datepicker-trigger');
        this.valueSpan = this.container.querySelector('.datepicker-value');
        this.hiddenInput = this.container.querySelector('input[type="hidden"]');
        this.position = this.container.getAttribute('data-position') || 'down';
        
        this.minDate = options.minDate ? this.clearTime(new Date(options.minDate)) : null;
        this.selectedDate = options.defaultDate ? this.clearTime(new Date(options.defaultDate)) : null;
        this.onChange = options.onChange || null;
        
        const viewDate = this.selectedDate || new Date();
        this.currentYear = viewDate.getFullYear();
        this.currentMonth = viewDate.getMonth();
        
        this.popover = null;
        this.months = [
            'January', 'February', 'March', 'April', 'May', 'June', 
            'July', 'August', 'September', 'October', 'November', 'December'
        ];
        this.weekdays = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
        
        this.init();
    }
    
    clearTime(date) {
        if (!date) return null;
        const d = new Date(date);
        d.setHours(0, 0, 0, 0);
        return d;
    }
    
    init() {
        // Create popover element
        this.popover = document.createElement('div');
        this.popover.className = `datepicker-popover popover-${this.position}`;
        this.container.appendChild(this.popover);
        
        // Render initial UI
        this.updateTriggerDisplay();
        
        // Click events
        this.trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggle();
        });
        
        // Document level close on clicking outside
        document.addEventListener('click', (e) => {
            if (!this.container.contains(e.target)) {
                this.close();
            }
        });
        
        // Accessible Keyboard listeners
        this.trigger.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.toggle();
            }
        });
    }
    
    render() {
        this.popover.innerHTML = '';
        
        // Header row
        const header = document.createElement('div');
        header.className = 'calendar-header';
        
        const prevBtn = document.createElement('button');
        prevBtn.type = 'button';
        prevBtn.className = 'calendar-nav-btn prev';
        prevBtn.innerHTML = '&#8592;';
        prevBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.prevMonth();
        });
        
        const nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = 'calendar-nav-btn next';
        nextBtn.innerHTML = '&#8594;';
        nextBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.nextMonth();
        });
        
        const title = document.createElement('span');
        title.className = 'calendar-month-year';
        title.textContent = `${this.months[this.currentMonth]} ${this.currentYear}`;
        
        header.appendChild(prevBtn);
        header.appendChild(title);
        header.appendChild(nextBtn);
        this.popover.appendChild(header);
        
        // Weekday abbreviations
        const weekdaysGrid = document.createElement('div');
        weekdaysGrid.className = 'calendar-weekdays';
        this.weekdays.forEach(day => {
            const dayEl = document.createElement('span');
            dayEl.textContent = day;
            weekdaysGrid.appendChild(dayEl);
        });
        this.popover.appendChild(weekdaysGrid);
        
        // Days Grid
        const daysGrid = document.createElement('div');
        daysGrid.className = 'calendar-days';
        
        const firstDayOfMonth = new Date(this.currentYear, this.currentMonth, 1);
        const lastDayOfMonth = new Date(this.currentYear, this.currentMonth + 1, 0);
        
        // Monday-first offset calculation
        let firstDayIndex = firstDayOfMonth.getDay();
        if (firstDayIndex === 0) firstDayIndex = 7;
        
        // Fill empty initial slots
        for (let i = 1; i < firstDayIndex; i++) {
            const emptyCell = document.createElement('span');
            emptyCell.className = 'calendar-day empty';
            daysGrid.appendChild(emptyCell);
        }
        
        // Calendar monthly days
        const totalDays = lastDayOfMonth.getDate();
        const today = this.clearTime(new Date());
        
        for (let day = 1; day <= totalDays; day++) {
            const dayDate = new Date(this.currentYear, this.currentMonth, day);
            const dayButton = document.createElement('button');
            dayButton.type = 'button';
            dayButton.className = 'calendar-day';
            dayButton.textContent = day;
            
            // Check Selected Day
            if (this.selectedDate && this.selectedDate.getTime() === dayDate.getTime()) {
                dayButton.classList.add('selected');
            }
            
            // Check Today
            if (today.getTime() === dayDate.getTime()) {
                dayButton.classList.add('today');
            }
            
            // Check Min Date (prevents booking in the past or before check-in)
            if (this.minDate && dayDate.getTime() < this.minDate.getTime()) {
                dayButton.classList.add('disabled');
                dayButton.disabled = true;
            }
            
            dayButton.addEventListener('click', (e) => {
                e.stopPropagation();
                this.selectDate(dayDate);
            });
            
            daysGrid.appendChild(dayButton);
        }
        
        this.popover.appendChild(daysGrid);
    }
    
    toggle() {
        // Close other calendars first to prevent overlaps
        document.querySelectorAll('.datepicker-popover').forEach(pop => {
            if (pop !== this.popover) {
                pop.classList.remove('is-active');
                pop.parentElement.classList.remove('is-open');
            }
        });
        
        const isOpen = this.popover.classList.toggle('is-active');
        this.container.classList.toggle('is-open', isOpen);
        
        if (isOpen) {
            this.render();
        }
    }
    
    close() {
        this.popover.classList.remove('is-active');
        this.container.classList.remove('is-open');
    }
    
    prevMonth() {
        if (this.currentMonth === 0) {
            this.currentMonth = 11;
            this.currentYear--;
        } else {
            this.currentMonth--;
        }
        this.render();
    }
    
    nextMonth() {
        if (this.currentMonth === 11) {
            this.currentMonth = 0;
            this.currentYear++;
        } else {
            this.currentMonth++;
        }
        this.render();
    }
    
    selectDate(date) {
        this.selectedDate = date;
        this.updateTriggerDisplay();
        this.close();
        
        if (this.onChange) {
            this.onChange(date);
        }
    }
    
    setSelectedDate(date) {
        this.selectedDate = this.clearTime(date);
        if (this.selectedDate) {
            this.currentYear = this.selectedDate.getFullYear();
            this.currentMonth = this.selectedDate.getMonth();
        }
        this.updateTriggerDisplay();
    }
    
    setMinDate(date) {
        this.minDate = this.clearTime(date);
        if (this.selectedDate && this.selectedDate < this.minDate) {
            this.setSelectedDate(this.minDate);
        }
    }
    
    updateTriggerDisplay() {
        if (this.selectedDate) {
            const y = this.selectedDate.getFullYear();
            const m = String(this.selectedDate.getMonth() + 1).padStart(2, '0');
            const d = String(this.selectedDate.getDate()).padStart(2, '0');
            const monthShort = this.months[this.selectedDate.getMonth()].slice(0, 3);
            
            this.valueSpan.textContent = `${monthShort} ${d}, ${y}`;
            this.hiddenInput.value = `${y}-${m}-${d}`;
        } else {
            this.valueSpan.textContent = 'Select date';
            this.hiddenInput.value = '';
        }
    }
}

/**
 * 6. Datepicker Workflow Coordination & Validations
 */
let barCheckinCal, barCheckoutCal, modalCheckinCal, modalCheckoutCal;

function initBookingWorkflow() {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const dayAfterTomorrow = new Date(tomorrow);
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);
    
    // Bar check-in picker (Opens up)
    barCheckinCal = new WarmCalendar('bar-checkin-container', {
        minDate: today,
        defaultDate: tomorrow,
        onChange: (date) => {
            const nextDay = new Date(date);
            nextDay.setDate(nextDay.getDate() + 1);
            barCheckoutCal.setMinDate(nextDay);
            
            // Sync to Modal counterpart
            if (modalCheckinCal) {
                modalCheckinCal.setSelectedDate(date);
                modalCheckoutCal.setMinDate(nextDay);
            }
        }
    });
    
    // Bar check-out picker (Opens up)
    barCheckoutCal = new WarmCalendar('bar-checkout-container', {
        minDate: tomorrow,
        defaultDate: dayAfterTomorrow,
        onChange: (date) => {
            // Sync to Modal counterpart
            if (modalCheckoutCal) {
                modalCheckoutCal.setSelectedDate(date);
            }
        }
    });
    
    // Modal check-in picker (Opens down)
    modalCheckinCal = new WarmCalendar('modal-checkin-container', {
        minDate: today,
        defaultDate: tomorrow,
        onChange: (date) => {
            const nextDay = new Date(date);
            nextDay.setDate(nextDay.getDate() + 1);
            modalCheckoutCal.setMinDate(nextDay);
            
            // Sync back to Bar counterpart
            if (barCheckinCal) {
                barCheckinCal.setSelectedDate(date);
                barCheckoutCal.setMinDate(nextDay);
            }
        }
    });
    
    // Modal check-out picker (Opens down)
    modalCheckoutCal = new WarmCalendar('modal-checkout-container', {
        minDate: tomorrow,
        defaultDate: dayAfterTomorrow,
        onChange: (date) => {
            // Sync back to Bar counterpart
            if (barCheckoutCal) {
                barCheckoutCal.setSelectedDate(date);
            }
        }
    });
}

/**
 * Sync values and display modal overlay
 */
window.openBookingModal = () => {
    const dialog = document.getElementById('booking-dialog');
    const barGuests = document.getElementById('bar-guests');
    const modalGuests = document.getElementById('modal-guests');

    if (dialog && barGuests && modalGuests) {
        // Sync dates from bar to modal
        if (barCheckinCal && barCheckoutCal && modalCheckinCal && modalCheckoutCal) {
            modalCheckinCal.setSelectedDate(barCheckinCal.selectedDate);
            
            const nextDay = new Date(barCheckinCal.selectedDate);
            nextDay.setDate(nextDay.getDate() + 1);
            modalCheckoutCal.setMinDate(nextDay);
            
            modalCheckoutCal.setSelectedDate(barCheckoutCal.selectedDate);
        }

        // Sync guests dropdown
        modalGuests.value = barGuests.value;

        // Reset display
        document.getElementById('booking-step-form').style.display = 'block';
        document.getElementById('booking-step-success').style.display = 'none';

        dialog.showModal();
    }
};

/**
 * Handles submittal of booking requests, switching to success screen
 */
window.submitBooking = () => {
    const formSection = document.getElementById('booking-step-form');
    const successSection = document.getElementById('booking-step-success');

    if (formSection && successSection) {
        formSection.style.display = 'none';
        successSection.style.display = 'block';
    }
};

/**
 * Closes and resets the booking dialog
 */
window.closeBookingDialog = () => {
    const dialog = document.getElementById('booking-dialog');
    if (dialog) {
        dialog.close();
        
        // Reset form inputs inside modal (keeping datepickers synced)
        const form = dialog.querySelector('form');
        if (form) {
            const textInputs = form.querySelectorAll('input[type="text"], input[type="email"]');
            textInputs.forEach(input => input.value = '');
        }
    }
};
