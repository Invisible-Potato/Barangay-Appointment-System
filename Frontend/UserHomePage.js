document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // 1. GLOBAL ELEMENT SELECTION
    // ==========================================
    const splashScreen = document.querySelector('.splash-screen');
    const splashLogo = document.querySelector('.splash-logo');
    const modal = document.getElementById('data-privacy-modal');
    const acceptBtn = document.getElementById('accept-dpa-btn');
    const closeBtn = document.querySelector('.close-btn');
    const trackingForm = document.getElementById('tracking-form');
    const referenceInput = document.getElementById('reference-number');
    const statusDisplay = document.getElementById('status-display');

    // ==========================================
    // 2. SIMPLIFIED SPLASH SCREEN & MODAL LOGIC
    // ==========================================

    // Check if user has accepted DPA
    const hasAcceptedDPA = localStorage.getItem('dpaAccepted');
    const hasVisitedSession = sessionStorage.getItem('hasVisitedHome');

    console.log('DPA Accepted:', hasAcceptedDPA);
    console.log('Session Visited:', hasVisitedSession);

    function showModal() {
        console.log('Showing modal...');
        if (modal) {
            modal.style.display = 'flex';
            document.body.style.overflow = 'hidden'; // Prevent scrolling
        }
    }

    function hideModal() {
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto'; // Re-enable scrolling
        }
    }

    // Handle splash screen
    if (!hasVisitedSession && splashScreen && splashLogo) {
        splashScreen.style.display = 'flex';

        splashLogo.addEventListener('animationend', () => {
            splashScreen.classList.add('fade-out-container');
            setTimeout(() => {
                splashScreen.remove();
                // After splash, show modal if needed
                if (!hasAcceptedDPA) {
                    showModal();
                }
            }, 500);
        });

        sessionStorage.setItem('hasVisitedHome', 'true');
    } else {
        // No splash screen needed
        if (splashScreen) splashScreen.remove();

        // Show modal if needed
        if (!hasAcceptedDPA) {
            // Small delay to ensure DOM is ready
            setTimeout(showModal, 100);
        }
    }

    // Modal button handlers
    if (acceptBtn) {
        acceptBtn.addEventListener('click', () => {
            localStorage.setItem('dpaAccepted', 'true');
            hideModal();
        });
    }

    if (closeBtn) {
        closeBtn.addEventListener('click', hideModal);
    }

    // Close modal when clicking outside content
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                hideModal();
            }
        });
    }

    // ==========================================
    // 3. APPLICATION TRACKING LOGIC
    // ==========================================
    if (trackingForm) {
        trackingForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Basic validation
            if (!referenceInput.value.trim()) {
                statusDisplay.innerHTML = 'Please enter a reference number';
                statusDisplay.style.backgroundColor = '#f8d7da';
                statusDisplay.style.color = '#721c24';
                statusDisplay.style.display = 'block';
                return;
            }

            const refNo = referenceInput.value.trim().toUpperCase();

            // Reset status display UI
            statusDisplay.innerHTML = 'Checking status...';
            statusDisplay.style.backgroundColor = '#fff3cd';
            statusDisplay.style.display = 'block';
            statusDisplay.style.color = '#333';

            // CORRECT ENDPOINT - matches your Spring Boot controller
            const trackEndpoint = `http://localhost:8081/api/appointments/track/${refNo}`;

            console.log('Tracking endpoint:', trackEndpoint);

            try {
                const response = await fetch(trackEndpoint);

                // Handle 404 (Not Found) specifically
                if (response.status === 404) {
                    statusDisplay.innerHTML = `❌ Reference number <strong>${refNo}</strong> not found.`;
                    statusDisplay.style.backgroundColor = '#f8d7da';
                    statusDisplay.style.color = '#721c24';
                    return;
                }

                if (!response.ok) {
                    throw new Error(`Server error: ${response.status}`);
                }

                const data = await response.json();
                console.log('Tracking response:', data);

                // Logic to display different messages based on status
                const status = data.status || 'PENDING';
                let statusText = '';
                let bgColor = '#d4edda';

                // Create the HTML structure
                statusText = `
                    <div style="margin-bottom: 10px;">
                        <strong>${refNo}</strong>
                    </div>
                    <div style="font-size: 1.3em; font-weight: bold; margin: 10px 0;">
                        ${status.replace(/_/g, ' ')}
                    </div>
                `;

                // Add description based on status
                if (status === 'READY_FOR_PICKUP') {
                    statusText += `<div>Your certificate is ready at the Barangay Hall!</div>`;
                    bgColor = '#c3e6cb';
                } else if (status === 'PENDING') {
                    statusText += `<div>Your application is currently being reviewed.</div>`;
                    bgColor = '#fff3cd';
                } else if (status === 'REJECTED') {
                    statusText += `<div>Please contact the barangay for details.</div>`;
                    bgColor = '#f8d7da';
                } else if (status === 'APPROVED') {
                    statusText += `<div>Your appointment has been approved!</div>`;
                    bgColor = '#d1ecf1';
                } else if (status === 'COMPLETED') {
                    statusText += `<div>Your appointment has been completed.</div>`;
                    bgColor = '#d4edda';
                } else if (status === 'RESCHEDULED') {
                    statusText += `<div>Your appointment has been rescheduled.</div>`;
                    bgColor = '#e2e3e5';
                }

                statusDisplay.innerHTML = statusText;
                statusDisplay.style.backgroundColor = bgColor;
                statusDisplay.style.color = '#333';

            } catch (error) {
                console.error('Tracking Error:', error);
                statusDisplay.innerHTML = '⚠️ System Error. Please check console and ensure server is running.';
                statusDisplay.style.backgroundColor = '#e2e3e5';
                statusDisplay.style.color = '#333';
            }
        });
    }

    // Clear status display when input changes
    if (referenceInput) {
        referenceInput.addEventListener('input', () => {
            if (statusDisplay.innerHTML !== '') {
                statusDisplay.innerHTML = '';
                statusDisplay.style.display = 'none';
            }
        });
    }
});
