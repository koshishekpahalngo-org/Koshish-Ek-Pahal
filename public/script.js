document.addEventListener("DOMContentLoaded", () => {
    
    // --------------------------------------------------
    // 1. DYNAMIC ROUTER CONTROLLER (SIMULATES SEPARATE PAGES)
    // --------------------------------------------------
    const processRoutingEngine = () => {
        const structuralHash = window.location.hash || '#home';
        const targetedViewContainer = document.querySelector(structuralHash);
        
        if (targetedViewContainer && targetedViewContainer.classList.contains('page-view')) {
            document.querySelectorAll('.page-view').forEach(panel => {
                panel.classList.remove('active');
            });
            
            targetedViewContainer.classList.add('active');
            window.scrollTo({ top: 0, behavior: 'smooth' });
            
            document.querySelectorAll('.nav-link').forEach(navElement => {
                if(navElement.getAttribute('href') === structuralHash) {
                    navElement.classList.add('active');
                } else {
                    navElement.classList.remove('active');
                }
            });
            
            if (structuralHash === '#home') {
                executeMetricCounters();
            }
        }
    };

    window.addEventListener('hashchange', processRoutingEngine);
    
    if(window.location.hash) {
        processRoutingEngine();
    } else {
        executeMetricCounters();
    }

    document.querySelectorAll('.view-trigger').forEach(anchorWidget => {
        anchorWidget.addEventListener('click', (event) => {
            const targetedAddress = anchorWidget.getAttribute('href');
            window.location.hash = targetedAddress;
        });
    });

    // --------------------------------------------------
    // 2. INCREMENTAL SOCIAL METRICS COUNTER ENGINE
    // --------------------------------------------------
    function executeMetricCounters() {
        const counters = document.querySelectorAll('.counter');
        counters.forEach(counterItem => {
            counterItem.innerText = '0'; 
            
            const processGrowthIteration = () => {
                const targetValue = +counterItem.getAttribute('data-target');
                const baselineValue = +counterItem.innerText.replace('+', '');
                const structuralStep = Math.ceil(targetValue / 65); 
                
                if (baselineValue < targetValue) {
                    const progressiveSum = Math.min(baselineValue + structuralStep, targetValue);
                    counterItem.innerText = progressiveSum + "+";
                    setTimeout(processGrowthIteration, 25);
                } else {
                    counterItem.innerText = targetValue + "+";
                }
            };
            processGrowthIteration();
        });
    }

    // --------------------------------------------------
    // 3. SECURE DARK MODE THEME MANAGEMENT
    // --------------------------------------------------
    const darkModeToggle = document.getElementById('dark-mode-toggle');
    const systemBodyNode = document.body;
    
    if (localStorage.getItem('ngo-theme-pref') === 'dark') {
        systemBodyNode.classList.add('dark-mode');
        darkModeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
    }

    darkModeToggle.addEventListener('click', () => {
        systemBodyNode.classList.toggle('dark-mode');
        const internalStateIndicator = systemBodyNode.classList.contains('dark-mode');
        
        localStorage.setItem('ngo-theme-pref', internalStateIndicator ? 'dark' : 'light');
        darkModeToggle.innerHTML = internalStateIndicator ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
    });

    // --------------------------------------------------
    // 4. MOBILE HAMBURGER MENU ACTIONS SYSTEM
    // --------------------------------------------------
    const hamburgerIcon = document.querySelector(".hamburger");
    const navigationMenuWrapper = document.querySelector(".nav-menu");

    hamburgerIcon.addEventListener("click", () => {
        hamburgerIcon.classList.toggle("active");
        navigationMenuWrapper.classList.toggle("active");
    });

    document.querySelectorAll(".nav-menu a").forEach(interactiveLink => {
        interactiveLink.addEventListener("click", () => {
            hamburgerIcon.classList.remove("active");
            navigationMenuWrapper.classList.remove("active");
        });
    });

    // --------------------------------------------------
    // 5. DYNAMIC DONATION PAYMENT OPTIONS EXTENSION
    // --------------------------------------------------
    const paymentSelect = document.getElementById('payment-method-select');
    const dynamicDetailsContainer = document.getElementById('dynamic-payment-details');

    if (paymentSelect && dynamicDetailsContainer) {
        paymentSelect.addEventListener('change', (e) => {
            const selectedMethod = e.target.value;
            dynamicDetailsContainer.innerHTML = '';
            
           if (selectedMethod === 'upi') {
                dynamicDetailsContainer.innerHTML = `
                    <div style="background: var(--bg-beige-light); border: 1px solid var(--bg-beige-dark); padding: 18px; border-radius: 4px; text-align: center;">
                        <p style="font-weight: 700; margin-bottom: 8px; font-size: 0.95rem; color: var(--primary-brown);">Official NGO UPI ID Reference:</p>
                        <p style="font-weight: 700; font-size: 1.1rem; letter-spacing: 0.5px; margin-bottom: 12px; color: var(--text-black);">koshishekpahalngo@ujvn</p>
                        
                        <!-- Local Image Loader Wrapper -->
                        <div style="width: 170px; height: 170px; margin: 0 auto 12px auto; display: flex; align-items: center; justify-content: center; border: 1px solid var(--bg-beige-dark); background: #ffffff; padding: 8px; border-radius: 4px; box-shadow: 0 2px 8px rgba(0,0,0,0.04);">
                            <!-- Points directly to the file sitting right next to index.html -->
                            <img src="my-qr-code.jpg" 
                                 alt="Official KOSHISH-EK PAHAL NGO Donation QR Code" 
                                 style="width: 100%; height: 100%; object-fit: contain; display: block;">
                        </div>
                        
                        <span class="small-text" style="display: block; line-height: 1.4; padding: 0 10px;">Scan using any standard payment scanner application (BHIM, Google Pay, PhonePe, Paytm).</span>
                    </div>
                `;
            }
            else if (selectedMethod === 'cards') {
                dynamicDetailsContainer.innerHTML = `
                    <div style="background: var(--bg-beige-light); border: 1px solid var(--bg-beige-dark); padding: 18px; border-radius: 4px; display: grid; gap: 14px;">
                        <div>
                            <label style="display:block; font-size:0.8rem; font-weight:700; margin-bottom:5px; text-transform:uppercase;">Cardholder Name</label>
                            <input type="text" placeholder="Name on Card" required style="width:100%; padding:10px; border:1px solid var(--bg-beige-dark); background:var(--white); color:var(--text-black);">
                        </div>
                        <div>
                            <label style="display:block; font-size:0.8rem; font-weight:700; margin-bottom:5px; text-transform:uppercase;">Card Number</label>
                            <input type="text" placeholder="XXXX XXXX XXXX XXXX" required maxlength="16" style="width:100%; padding:10px; border:1px solid var(--bg-beige-dark); background:var(--white); color:var(--text-black);">
                        </div>
                        <div style="display:grid; grid-template-columns: 1fr 1fr; gap: 12px;">
                            <div>
                                <label style="display:block; font-size:0.8rem; font-weight:700; margin-bottom:5px; text-transform:uppercase;">Expiry Date</label>
                                <input type="text" placeholder="MM/YY" required maxlength="5" style="width:100%; padding:10px; border:1px solid var(--bg-beige-dark); background:var(--white); color:var(--text-black);">
                            </div>
                            <div>
                                <label style="display:block; font-size:0.8rem; font-weight:700; margin-bottom:5px; text-transform:uppercase;">Security Code (CVV)</label>
                                <input type="password" placeholder="3 Digits" required maxlength="3" style="width:100%; padding:10px; border:1px solid var(--bg-beige-dark); background:var(--white); color:var(--text-black);">
                            </div>
                        </div>
                    </div>
                `;
            } 
            else if (selectedMethod === 'nb') {
                dynamicDetailsContainer.innerHTML = `
                    <div style="background: var(--bg-beige-light); border: 1px solid var(--bg-beige-dark); padding: 18px; border-radius: 4px;">
                        <label style="display:block; font-size:0.8rem; font-weight:700; margin-bottom:5px; text-transform:uppercase;">Select Core Banking Gateway</label>
                        <select required style="width:100%; padding:12px; border:1px solid var(--bg-beige-dark); background:var(--white); color:var(--text-black);">
                            <option value="">-- Choose Your Associated Bank --</option>
                            <option value="sbi">State Bank of India</option>
                            <option value="hdfc">HDFC Bank Limited</option>
                            <option value="icici">ICICI Bank Terminal</option>
                            <option value="pnb">Punjab National Bank</option>
                        </select>
                    </div>
                `;
            }
        });
    }
});