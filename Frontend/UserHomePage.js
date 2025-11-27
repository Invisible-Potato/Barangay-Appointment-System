document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // 1. GLOBAL ELEMENT SELECTION
    // ==========================================
    const splashScreen = document.querySelector('.splash-screen');
    const splashLogo = document.querySelector('.splash-logo');
    
    // Privacy Modal
    const privacyModal = document.getElementById('data-privacy-modal');
    const acceptBtn = document.getElementById('accept-dpa-btn');
    const closePrivacyBtn = document.querySelector('#data-privacy-modal .close-btn');
    
    // Tracking Form
    const trackingForm = document.getElementById('tracking-form');
    const referenceInput = document.getElementById('reference-number');
    
    // Tracking Result Modal
    const trackingModal = document.getElementById('tracking-result-modal');
    const closeTrackingBtn = document.getElementById('close-tracking-btn');
    const closeTrackingBtnBottom = document.getElementById('close-tracking-modal-btn');
    const trackingIconContainer = document.getElementById('tracking-icon-container');
    const trackingIcon = document.getElementById('tracking-status-icon');
    const trackingBody = document.getElementById('tracking-body');

    // ==========================================
    // 2. SPLASH SCREEN & PRIVACY LOGIC
    // ==========================================
    
    const hasVisitedSession = sessionStorage.getItem('hasVisitedHome'); 
    const hasAcceptedDPA = localStorage.getItem('dpaAccepted');       

    // --- HELPER: Show Privacy Modal ---
    function tryShowPrivacyModal() {
        if (!hasAcceptedDPA && privacyModal) {
            privacyModal.style.display = 'flex';
        }
    }

    // --- SCENARIO A: First Visit in Session (Show Splash) ---
    if (!hasVisitedSession) {
        if (splashScreen && splashLogo) {
            splashScreen.style.display = 'flex'; 
            
            splashLogo.addEventListener('animationend', () => {
                splashScreen.classList.add('fade-out-container');
                setTimeout(() => {
                    splashScreen.remove();
                    tryShowPrivacyModal(); 
                }, 500);
            });

            // Fallback Safety
            setTimeout(() => {
                if (document.body.contains(splashScreen)) {
                    splashScreen.classList.add('fade-out-container');
                    setTimeout(() => {
                        splashScreen.remove();
                        tryShowPrivacyModal();
                    }, 500);
                }
            }, 3000); 
            
            sessionStorage.setItem('hasVisitedHome', 'true');
        } else {
            tryShowPrivacyModal();
        }
    } 
    // --- SCENARIO B: Returning User (No Splash) ---
    else {
        if (splashScreen) splashScreen.remove(); 
        tryShowPrivacyModal();
    }

    // --- Modal Button Logic ---
    if (acceptBtn) {
        acceptBtn.onclick = () => {
            localStorage.setItem('dpaAccepted', 'true');
            if (privacyModal) privacyModal.style.display = 'none';
        };
    }

    if (closePrivacyBtn) {
        closePrivacyBtn.onclick = () => {
            if (privacyModal) privacyModal.style.display = 'none';
        };
    }

    // --- Tracking Modal Close Logic ---
    function closeTrackingModal() {
        trackingModal.style.display = 'none';
    }

    if (closeTrackingBtn) closeTrackingBtn.onclick = closeTrackingModal;
    if (closeTrackingBtnBottom) closeTrackingBtnBottom.onclick = closeTrackingModal;

    // Close modals if clicking outside content
    window.onclick = function(event) {
        if (event.target == privacyModal) {
            privacyModal.style.display = "none";
        }
        if (event.target == trackingModal) {
            trackingModal.style.display = "none";
        }
    }

    // ==========================================
    // 3. APPLICATION TRACKING LOGIC (POP-UP)
    // ==========================================
    if (trackingForm) {
        trackingForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            if (!referenceInput.value) return;

            const refNo = referenceInput.value.trim(); 
            
            // Show Loading State in Modal
            trackingIcon.className = 'fas fa-spinner fa-spin';
            trackingIconContainer.className = 'tracking-icon-container status-blue';
            trackingBody.innerHTML = `<p>Searching for <strong>${refNo}</strong>...</p>`;
            trackingModal.style.display = 'flex';

            // 👇 FIXED URL: Port 8081
            const trackEndpoint = `http://localhost:8081/api/appointments/track/${refNo}`; 

            try {
                const response = await fetch(trackEndpoint);
                
                if (response.status === 404) {
                    // Not Found UI
                    trackingIcon.className = 'fas fa-exclamation-circle';
                    trackingIconContainer.className = 'tracking-icon-container status-red';
                    trackingBody.innerHTML = `
                        <h4>Not Found</h4>
                        <p>Reference number <strong>${refNo}</strong> does not exist.</p>
                        <p class="status-highlight status-red">Please check your spelling.</p>
                    `;
                    return;
                }

                if (!response.ok) {
                    throw new Error(`Server error: ${response.status}`);
                }

                const data = await response.json();
                
                // 👇 THIS IS THE PART THAT WAS MISSING OR DELETED 👇
                const rawStatus = data.status || 'PENDING';
                const readableStatus = rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1).toLowerCase();

                // Build UI based on status
                let statusMessage = '';
                let iconClass = '';
                let colorClass = '';

                if (rawStatus === 'APPROVED' || rawStatus === 'READY_FOR_PICKUP') {
                    iconClass = 'fas fa-check-circle';
                    colorClass = 'status-green';
                    statusMessage = 'Your request has been approved! <br> Please proceed to the Barangay Hall.';
                } else if (rawStatus === 'PENDING') {
                    iconClass = 'fas fa-clock';
                    colorClass = 'status-yellow';
                    statusMessage = 'Your application is currently being reviewed by our staff.';
                } else if (rawStatus === 'REJECTED') {
                    iconClass = 'fas fa-times-circle';
                    colorClass = 'status-red';
                    statusMessage = 'Your application was rejected. Please contact the barangay for details.';
                } else if (rawStatus === 'COMPLETED') {
                    iconClass = 'fas fa-clipboard-check';
                    colorClass = 'status-blue';
                    statusMessage = 'This transaction has been completed.';
                }

                // 👇 ADMIN NOTE LOGIC INCLUDED HERE 👇
                let adminNoteHTML = '';
                if (data.notesUser && data.notesUser.trim() !== "") {
                    adminNoteHTML = `
                        <div style="margin-top: 15px; padding: 10px; background-color: #f8f9fa; border-left: 4px solid #2e3093; text-align: left; border-radius: 4px;">
                            <strong style="color: #2e3093; display:block; margin-bottom:5px;">Admin Note:</strong>
                            <span style="color: #555; font-style: italic;">"${data.notesUser}"</span>
                        </div>
                    `;
                }

                // Update Modal Content
                trackingIcon.className = iconClass;
                trackingIconContainer.className = `tracking-icon-container ${colorClass}`;
                
                trackingBody.innerHTML = `
                    <p>Status for <strong>${refNo}</strong>:</p>
                    <h4 class="status-highlight ${colorClass}">${readableStatus}</h4>
                    <p>${statusMessage}</p>
                    ${adminNoteHTML}
                `;

            } catch (error) {
                console.error('Tracking Error:', error);
                // Error UI
                trackingIcon.className = 'fas fa-server';
                trackingIconContainer.className = 'tracking-icon-container status-red';
                trackingBody.innerHTML = `
                    <h4>System Error</h4>
                    <p>Could not connect to the server.</p>
                    <p style="font-size: 0.9em; color: #999;">(Is backend running on 8081?)</p>
                `;
            }
        });
    }
});