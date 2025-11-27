const TOTAL_STEPS = 3;

document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // 1. INITIALIZE ELEMENTS
    // ==========================================
    const form = document.getElementById('user-application-form');
    const progressBarFill = document.getElementById('progress-bar');
    const purposeSelect = document.getElementById('purpose');
    const specifyPurposeGroup = document.getElementById('specify-purpose-group');
    const specifyInput = document.getElementById('specify_purpose');
    
    // Terms & Submit Button
    const termsCheckbox = document.getElementById('terms_condition');
    const submitBtn = document.getElementById('submit-btn');

    // Exit Warning Modal Elements
    const exitModal = document.getElementById('exit-warning-modal');
    const confirmExitBtn = document.getElementById('confirm-exit-btn');
    const modalRefDisplay = document.getElementById('modal-ref-display');
    let pendingDestination = null;

    // Terms Modal Elements
    const termsModal = document.getElementById('terms-modal');
    const termsLink = document.querySelector('.terms-link');


    // ==========================================
    // 2. VALIDATION LOGIC (On Step Change)
    // ==========================================
    function validateField(field) {
        field.classList.remove('error');
        
        // Handle Checkbox Wrapper Styling
        if (field.type === 'checkbox') {
            const wrapper = field.closest('.checkbox-wrapper');
            if(wrapper) wrapper.classList.remove('error-border');
        }

        // Checkbox Validation
        if (field.type === 'checkbox') {
            if (!field.checked) {
                const wrapper = field.closest('.checkbox-wrapper');
                if(wrapper) wrapper.classList.add('error-border');
                return false;
            }
        } 
        // Text/Select Validation
        else {
            if (!field.value || field.value.trim() === "") {
                field.classList.add('error');
                return false;
            }
        }
        return true;
    }

    // Expose to window so HTML onclick can access if needed
    window.validateStep = function(stepNumber) {
        const stepElement = document.getElementById(`step-${stepNumber}`);
        const requiredFields = stepElement.querySelectorAll('[required]');
        let stepIsValid = true;

        requiredFields.forEach(field => {
            if (!validateField(field)) stepIsValid = false;
        });

        // Special validation for "Other" purpose
        if (stepNumber === 3 && purposeSelect.value === 'Other') {
            if (!validateField(specifyInput)) stepIsValid = false;
        }

        return stepIsValid;
    }

    // Helper: Red Border Flash for Real-time validation
    function flashError(element) {
        element.style.borderColor = '#dc3545';
        element.style.transition = 'border-color 0.2s';
        setTimeout(() => element.style.borderColor = '', 500);
    }


    // ==========================================
    // 3. REAL-TIME INPUT VALIDATION & MASKS
    // ==========================================

    // --- A. First & Middle Name: Allow Letters, Spaces, Hyphens ---
    const namesWithHyphens = ['first_name', 'middle_name'];
    namesWithHyphens.forEach(fieldId => {
        const inputElement = document.getElementById(fieldId);
        if (inputElement) {
            inputElement.addEventListener('input', (e) => {
                const originalValue = e.target.value;
                // Allow letters, spaces, and hyphens only
                let sanitizedValue = originalValue.replace(/[^a-zA-Z\s-]/g, '');
                sanitizedValue = sanitizedValue.toUpperCase();

                if (originalValue !== sanitizedValue) {
                    e.target.value = sanitizedValue;
                    flashError(e.target);
                } else {
                    e.target.value = originalValue.toUpperCase();
                }
            });
        }
    });

    // --- B. Last Name & Nationality: Allow Letters, Spaces ONLY (No Hyphens) ---
    const strictTextFields = ['last_name', 'nationality'];
    strictTextFields.forEach(fieldId => {
        const inputElement = document.getElementById(fieldId);
        if (inputElement) {
            inputElement.addEventListener('input', (e) => {
                const originalValue = e.target.value;
                let sanitizedValue = originalValue.replace(/[^a-zA-Z\s]/g, '');
                sanitizedValue = sanitizedValue.toUpperCase();

                if (originalValue !== sanitizedValue) {
                    e.target.value = sanitizedValue;
                    flashError(e.target);
                } else {
                    e.target.value = originalValue.toUpperCase();
                }
            });
        }
    });

    // --- C. Birth Date Validation ---
    const birthDateInput = document.getElementById('birth_date');
    if (birthDateInput) {
        const currentYear = new Date().getFullYear();
        const today = new Date().toISOString().split('T')[0];

        birthDateInput.setAttribute('max', today);
        birthDateInput.setAttribute('min', '1900-01-01');

        // Reuse validation logic for both change and blur
        const handleDateValidation = function(e) {
            if (!this.value) return;

            const selectedDate = new Date(this.value);
            const inputYear = selectedDate.getFullYear();

            if (inputYear < 1900 || inputYear > currentYear) {
                // Ignore incomplete typing (Year < 1000) unless user leaves field (blur)
                if (inputYear < 1000 && e.type !== 'blur') {
                    return;
                }

                // Show error modal only for "realistic" wrong years to avoid spamming
                if (inputYear > 1000) {
                    showCustomError(`Please enter a valid birth year between 1900 and ${currentYear}.`);
                }

                this.value = ''; 
                flashError(this);
            } else {
                this.style.borderColor = '#28a745'; 
            }
        };

        birthDateInput.addEventListener('change', handleDateValidation);
        birthDateInput.addEventListener('blur', handleDateValidation);
    }

    // --- D. Contact Details Validation ---
    const phoneInput = document.getElementById('phone_no');
    if (phoneInput) {
        phoneInput.addEventListener('input', (e) => {
            const originalValue = e.target.value;
            let sanitizedValue = originalValue.replace(/[^0-9]/g, ''); // Numbers only

            if (sanitizedValue.length > 11) {
                sanitizedValue = sanitizedValue.slice(0, 11);
            }

            if (originalValue !== sanitizedValue) {
                e.target.value = sanitizedValue;
                flashError(e.target);
            }
        });
    }

    const emailInput = document.getElementById('email_address');
    if (emailInput) {
        emailInput.addEventListener('blur', function() {
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (this.value && !emailPattern.test(this.value)) {
                showCustomError("Please enter a valid email address (e.g., juan@example.com).");
                flashError(this);
            }
        });
    }

    const addressInput = document.getElementById('address');
    if (addressInput) {
        addressInput.addEventListener('input', (e) => {
             const originalValue = e.target.value;
             let sanitizedValue = originalValue.replace(/[^a-zA-Z0-9\s.,#\/-]/g, '');
             sanitizedValue = sanitizedValue.toUpperCase();

             if (originalValue !== sanitizedValue) {
                 e.target.value = sanitizedValue;
                 flashError(e.target);
             } else {
                  e.target.value = originalValue.toUpperCase();
             }
        });
    }

    // --- E. Booking & Purpose Validation ---

    // 1. Preferred Pickup Date: Must be Future, Reasonable Year
    const pickupDateInput = document.getElementById('preferred_date');
    if (pickupDateInput) {
        const today = new Date().toISOString().split('T')[0];
        const currentYear = new Date().getFullYear();
        const maxYear = currentYear + 1; // Limit booking to current year + 1

        // Set HTML constraints
        pickupDateInput.setAttribute('min', today);
        pickupDateInput.setAttribute('max', `${maxYear}-12-31`);

        const handlePickupValidation = function(e) {
            if (!this.value) return;

            const selectedDate = new Date(this.value);
            const inputYear = selectedDate.getFullYear();

            // Create a date object for "today at midnight" to compare correctly
            const now = new Date();
            now.setHours(0,0,0,0);

            // Ignore incomplete typing
            if (inputYear < 1000 && e.type !== 'blur') {
                return;
            }

            if (selectedDate < now) {
                showCustomError("Pickup date cannot be in the past.");
                this.value = '';
                flashError(this);
            } else if (inputYear > maxYear) {
                showCustomError(`Please enter a realistic year (up to ${maxYear}).`);
                this.value = '';
                flashError(this);
            } else {
                this.style.borderColor = '#28a745';
            }
        };

        pickupDateInput.addEventListener('change', handlePickupValidation);
        pickupDateInput.addEventListener('blur', handlePickupValidation);
    }

    // 2. Specify Purpose: Auto-Caps
    const specifyPurposeInput = document.getElementById('specify_purpose');
    if (specifyPurposeInput) {
        specifyPurposeInput.addEventListener('input', (e) => {
            const originalValue = e.target.value;
            const upperValue = originalValue.toUpperCase();

            if (originalValue !== upperValue) {
                e.target.value = upperValue;
            }
        });
    }


    // ==========================================
    // 4. NAVIGATION LOGIC (Stepper)
    // ==========================================
    window.nextStep = function(currentStep) {
        if (!validateStep(currentStep)) return;
        const next = currentStep + 1;
        switchStep(currentStep, next);
    }

    window.prevStep = function(currentStep) {
        const prev = currentStep - 1;
        switchStep(currentStep, prev);
    }

    function switchStep(from, to) {
        document.getElementById(`step-${from}`).classList.add('hidden');
        document.getElementById(`step-${from}`).classList.remove('current-step');
        
        document.getElementById(`step-${to}`).classList.remove('hidden');
        document.getElementById(`step-${to}`).classList.add('current-step');

        updateStepperUI(to);
    }

    function updateStepperUI(activeStep) {
        for (let i = 1; i <= TOTAL_STEPS; i++) {
            const indicator = document.getElementById(`step-indicator-${i}`);
            const circle = indicator.querySelector('.step-circle');
            
            indicator.classList.remove('active', 'complete');
            circle.innerHTML = i;

            if (i < activeStep) {
                indicator.classList.add('complete');
                circle.innerHTML = '<i class="fas fa-check"></i>';
            } else if (i === activeStep) {
                indicator.classList.add('active');
            }
        }

        let widthPercentage = 0;
        if (activeStep === 1) widthPercentage = 0;
        else if (activeStep === 2) widthPercentage = 50;
        else if (activeStep === 3) widthPercentage = 100;

        progressBarFill.style.width = `${widthPercentage}%`;
    }


    // ==========================================
    // 5. SUBMISSION LOGIC (CONNECTED TO BACKEND)
    // ==========================================
    window.submitApplication = async function() {
        // Double check validation before submitting
        if (!validateStep(3)) return;

        // 1. Gather all form data
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        // Handle the "Other" purpose logic:
        if (data.purpose === 'Other') {
            data.purpose = data.specify_purpose;
        }
        
        // NOTE: I removed the "delete data.specify_purpose" line.
        // Some backends fail if they see extra fields, but others ignore them.
        // If your old code worked, it might have been sending it. 
        // If you see errors, uncomment the next line:
        // delete data.specify_purpose;

        // UI: Show loading state
        const originalBtnText = submitBtn.innerText;
        submitBtn.innerText = "Processing...";
        submitBtn.disabled = true;

        try {
            // 2. SEND DATA TO BACKEND
            // >>> FIX: SEND 'data' DIRECTLY (Uses raw HTML names like 'first_name') <<<
            const response = await fetch('http://localhost:8081/api/appointments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data) 
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`HTTP error! status: ${response.status}, details: ${errorText}`);
            }

            const result = await response.json();

            // 3. SHOW SUCCESS SCREEN
            document.getElementById('generated-ref-number').innerText = result.referenceNumber;
            document.querySelector('.stepper-wrapper').style.display = 'none';
            document.getElementById('step-3').classList.add('hidden');
            document.getElementById('step-3').classList.remove('current-step');
            document.getElementById('success-step').classList.remove('hidden');
            document.getElementById('success-step').classList.add('current-step');

        } catch (error) {
            console.error('Submission error details:', error);
            showCustomError(`Submission Failed: ${error.message}. Ensure backend is running.`);
            document.getElementById('generated-ref-number').innerText = 'ERROR';
            
            // Reset button
            submitBtn.innerText = originalBtnText;
            submitBtn.disabled = false;
        }
    }


    // ==========================================
    // 6. CONDITIONAL FIELD & CHECKBOX LOGIC
    // ==========================================
    function updateSpecifyPurposeVisibility() {
        if (purposeSelect.value === 'Other') {
            specifyPurposeGroup.classList.remove('hidden');
            specifyInput.setAttribute('required', 'required');
        } else {
            specifyPurposeGroup.classList.add('hidden');
            specifyInput.removeAttribute('required');
        }
    }

    function toggleSubmitButton() {
        if (termsCheckbox && submitBtn) {
            if (termsCheckbox.checked) {
                submitBtn.disabled = false;
            } else {
                submitBtn.disabled = true;
            }
        }
    }

    // Attach listeners
    if (purposeSelect) purposeSelect.addEventListener('change', updateSpecifyPurposeVisibility);
    if (termsCheckbox) termsCheckbox.addEventListener('change', toggleSubmitButton);


    // ==========================================
    // 7. MODALS & WARNING LOGIC
    // ==========================================
    
    // --- A. Terms and Conditions Modal ---
    if (termsLink) {
        termsLink.addEventListener('click', function(e) {
            e.preventDefault();
            termsModal.style.display = 'flex';
        });
    }

    window.closeTermsModal = function() {
        termsModal.style.display = 'none';
    }

    window.acceptTerms = function() {
        termsModal.style.display = 'none';
        if (termsCheckbox) {
            termsCheckbox.checked = true;
            toggleSubmitButton();
            // Clear error style if present
            const wrapper = termsCheckbox.closest('.checkbox-wrapper');
            if(wrapper) wrapper.classList.remove('error-border');
        }
    }

    // --- B. Exit Warning Logic ---
    let isIntentionalExit = false;

    window.attemptLeave = function(destination) {
        const refText = document.getElementById('generated-ref-number').innerText;
        const isSuccessVisible = !document.getElementById('success-step').classList.contains('hidden');

        // Only warn if they have a Reference Number (Success) AND try to leave
        if (refText && refText !== 'LOADING...' && isSuccessVisible) {
            pendingDestination = destination;
            if(modalRefDisplay) modalRefDisplay.innerText = refText;
            if(exitModal) exitModal.style.display = 'flex';
        } else {
            executeNavigation(destination);
        }
    }

    function executeNavigation(dest) {
        isIntentionalExit = true; // Allow exit without browser popup

        if (dest === 'reload') {
            location.reload();
        } else if (dest) {
            window.location.href = dest;
        }
    }

    if (confirmExitBtn) {
        confirmExitBtn.onclick = function() {
            if(exitModal) exitModal.style.display = 'none';
            executeNavigation(pendingDestination);
        };
    }

    window.closeWarningModal = function() {
        if(exitModal) exitModal.style.display = 'none';
        pendingDestination = null;
    }

    window.copyRefFromModal = function() {
        if(modalRefDisplay) {
            navigator.clipboard.writeText(modalRefDisplay.innerText)
                .then(() => alert("Copied to clipboard!"))
                .catch(console.error);
        }
    }

    // Browser Close/Reload Protection
    window.addEventListener('beforeunload', function (e) {
        const refText = document.getElementById('generated-ref-number').innerText;
        const isSuccessVisible = !document.getElementById('success-step').classList.contains('hidden');

        if (refText && refText !== 'LOADING...' && isSuccessVisible && !isIntentionalExit) {
            e.preventDefault();
            e.returnValue = '';
        }
    });

    // ==========================================
    // 8. INITIAL SETUP
    // ==========================================
    updateStepperUI(1);
    updateSpecifyPurposeVisibility();
    toggleSubmitButton();

}); // END OF DOMContentLoaded


// ==========================================
// 9. GLOBAL ERROR MODAL FUNCTIONS
// ==========================================
// These function must be outside DOMContentLoaded to be accessible by inline HTML onclick events

function showCustomError(message) {
    const modal = document.getElementById('custom-error-modal');
    const msgElement = document.getElementById('error-modal-message');

    if (modal && msgElement) {
        msgElement.innerText = message;
        modal.style.display = 'flex';
    } else {
        // Fallback if modal HTML isn't present
        console.warn("Custom error modal not found in HTML");
        alert(message);
    }
}

function closeErrorModal() {
    const modal = document.getElementById('custom-error-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}