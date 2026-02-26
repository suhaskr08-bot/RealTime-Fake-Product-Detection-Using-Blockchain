// API Configuration
const API_URL = 'http://localhost:3000/api';

// Storage keys
const TOKEN_KEY = 'blockauth_token';
const USER_KEY = 'blockauth_user';

// Get stored auth data
function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

function getUser() {
    const user = localStorage.getItem(USER_KEY);
    return user ? JSON.parse(user) : null;
}

function setAuth(token, user) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function clearAuth() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
}

// Check authentication status
function checkAuthStatus() {
    const user = getUser();
    const logoutBtn = document.getElementById('logoutBtn');

    if (user && logoutBtn) {
        logoutBtn.style.display = 'inline-block';
        logoutBtn.addEventListener('click', () => {
            clearAuth();
            location.reload();
        });
    }
}

// Show message helper
function showMessage(elementId, message, type = 'info') {
    const element = document.getElementById(elementId);
    if (!element) return;

    const alertClass = `alert-${type}`;
    element.innerHTML = `
        <div class="alert ${alertClass}">
            <div>${message}</div>
        </div>
    `;

    // Auto-hide success messages after 5 seconds
    if (type === 'success') {
        setTimeout(() => {
            element.innerHTML = '';
        }, 5000);
    }
}

// API request helper
async function apiRequest(endpoint, options = {}) {
    const token = getToken();
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers
    });

    // Handle token expiration
    if (response.status === 401 || response.status === 403) {
        const data = await response.json();
        if (data.error && (data.error.includes('token') || data.error.includes('expired'))) {
            // Token is invalid or expired - clear auth and reload
            clearAuth();
            alert('Your session has expired. Please log in again.');
            location.reload();
            throw new Error('Token expired');
        }
    }

    return response;
}

// ==================== MANUFACTURER DASHBOARD ====================

function initManufacturerDashboard() {
    const registerForm = document.getElementById('registerForm');
    const loginForm = document.getElementById('loginForm');
    const productForm = document.getElementById('productForm');
    const authSection = document.getElementById('authSection');
    const dashboardSection = document.getElementById('dashboardSection');

    if (!dashboardSection) return; // Not on manufacturer page

    // Check if user is logged in
    const user = getUser();
    if (user) {
        showDashboard();
    }

    // Register form
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const name = document.getElementById('regName').value.trim();
            const email = document.getElementById('regEmail').value.trim();
            const password = document.getElementById('regPassword').value;

            try {
                const response = await apiRequest('/manufacturer/register', {
                    method: 'POST',
                    body: JSON.stringify({ name, email, password })
                });

                const data = await response.json();

                if (response.ok) {
                    showMessage('registerMessage', `Registration successful! Your blockchain address: ${data.blockchainAddress}. Please contact admin for authorization.`, 'success');
                    registerForm.reset();
                } else {
                    showMessage('registerMessage', data.error || 'Registration failed', 'error');
                }
            } catch (error) {
                showMessage('registerMessage', 'Network error. Please try again.', 'error');
            }
        });
    }

    // Login form
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const email = document.getElementById('loginEmail').value.trim();
            const password = document.getElementById('loginPassword').value;

            try {
                const response = await apiRequest('/manufacturer/login', {
                    method: 'POST',
                    body: JSON.stringify({ email, password })
                });

                const data = await response.json();

                if (response.ok) {
                    setAuth(data.token, data.manufacturer);
                    showMessage('loginMessage', 'Login successful! Redirecting...', 'success');
                    setTimeout(() => {
                        showDashboard();
                    }, 1000);
                } else {
                    showMessage('loginMessage', data.error || 'Login failed', 'error');
                }
            } catch (error) {
                showMessage('loginMessage', 'Network error. Please try again.', 'error');
            }
        });
    }

    // Product registration form
    if (productForm) {
        productForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const user = getUser();
            if (!user || !user.isAuthorized) {
                showMessage('productMessage', 'You need blockchain authorization to register products. Please contact admin.', 'warning');
                return;
            }

            const productId = document.getElementById('productId').value.trim();
            const name = document.getElementById('productName').value.trim();
            const description = document.getElementById('productDescription').value.trim();
            const batchNumber = document.getElementById('batchNumber').value.trim();
            const imageUrl = document.getElementById('imageUrl').value.trim();

            const submitBtn = productForm.querySelector('button[type="submit"]');
            submitBtn.disabled = true;
            submitBtn.textContent = 'Registering on Blockchain...';

            try {
                const response = await apiRequest('/products/register', {
                    method: 'POST',
                    body: JSON.stringify({
                        productId,
                        name,
                        description,
                        batchNumber,
                        imageUrl
                    })
                });

                const data = await response.json();

                if (response.ok) {
                    showMessage('productMessage', 'Product registered successfully on blockchain!', 'success');
                    productForm.reset();
                    generateQRCode(productId);
                    loadProducts();
                } else {
                    showMessage('productMessage', data.error || 'Product registration failed', 'error');
                }
            } catch (error) {
                showMessage('productMessage', 'Network error. Please try again.', 'error');
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Register Product on Blockchain';
            }
        });
    }

    // Register another product button
    const registerAnotherBtn = document.getElementById('registerAnother');
    if (registerAnotherBtn) {
        registerAnotherBtn.addEventListener('click', () => {
            document.getElementById('qrSection').classList.add('hidden');
            document.getElementById('qrcode').innerHTML = '';
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // Download QR code button
    const downloadQRBtn = document.getElementById('downloadQR');
    if (downloadQRBtn) {
        downloadQRBtn.addEventListener('click', () => {
            const canvas = document.querySelector('#qrcode canvas');
            if (canvas) {
                const url = canvas.toDataURL('image/png');
                const link = document.createElement('a');
                link.download = `qrcode-${document.getElementById('qrProductId').textContent}.png`;
                link.href = url;
                link.click();
            }
        });
    }

    // Copy address button
    const copyAddressBtn = document.getElementById('copyAddress');
    if (copyAddressBtn) {
        copyAddressBtn.addEventListener('click', () => {
            const addressInput = document.getElementById('userAddress');
            addressInput.select();
            document.execCommand('copy');
            copyAddressBtn.textContent = 'Copied!';
            setTimeout(() => {
                copyAddressBtn.textContent = 'Copy Address';
            }, 2000);
        });
    }
}

// Show dashboard
async function showDashboard() {
    const user = getUser();
    if (!user) return;

    document.getElementById('authSection').classList.add('hidden');
    document.getElementById('dashboardSection').classList.remove('hidden');

    // Fetch latest profile to check authorization status
    try {
        const response = await apiRequest('/manufacturer/profile');
        const data = await response.json();

        if (response.ok && data.success) {
            // Update stored user with latest info
            const updatedUser = {
                ...user,
                ...data.manufacturer
            };
            setAuth(getToken(), updatedUser);

            // Display manufacturer info
            const infoDiv = document.getElementById('manufacturerInfo');
            const authStatus = updatedUser.isAuthorized ?
                '<span style="color: var(--success);">✅ Authorized</span>' :
                '<span style="color: var(--warning);">⚠️ Pending Authorization</span>';

            infoDiv.innerHTML = `
                <p><strong>${updatedUser.name}</strong> | ${updatedUser.email}</p>
                <p style="font-size: 0.875rem; margin-top: 0.25rem;">
                    Blockchain Address: <code style="color: var(--primary-light);">${updatedUser.blockchainAddress}</code> | 
                    Status: ${authStatus}
                </p>
            `;

            // Show authorization helper if not authorized
            if (!updatedUser.isAuthorized) {
                document.getElementById('authHelperSection').classList.remove('hidden');
                document.getElementById('userAddress').value = updatedUser.blockchainAddress;
            } else {
                document.getElementById('authHelperSection').classList.add('hidden');
            }
        }
    } catch (error) {
        console.error('Error fetching profile:', error);
        // Fall back to stored user data
        const infoDiv = document.getElementById('manufacturerInfo');
        const authStatus = user.isAuthorized ?
            '<span style="color: var(--success);">✅ Authorized</span>' :
            '<span style="color: var(--warning);">⚠️ Pending Authorization</span>';

        infoDiv.innerHTML = `
            <p><strong>${user.name}</strong> | ${user.email}</p>
            <p style="font-size: 0.875rem; margin-top: 0.25rem;">
                Blockchain Address: <code style="color: var(--primary-light);">${user.blockchainAddress}</code> | 
                Status: ${authStatus}
            </p>
        `;

        // Show authorization helper if not authorized
        if (!user.isAuthorized) {
            document.getElementById('authHelperSection').classList.remove('hidden');
            document.getElementById('userAddress').value = user.blockchainAddress;
        }
    }

    // Load products
    await loadProducts();
}

// Generate QR Code
function generateQRCode(productId) {
    const qrSection = document.getElementById('qrSection');
    const qrcodeDiv = document.getElementById('qrcode');
    const qrProductId = document.getElementById('qrProductId');

    // Clear previous QR code
    qrcodeDiv.innerHTML = '';

    // Generate new QR code
    new QRCode(qrcodeDiv, {
        text: productId,
        width: 256,
        height: 256,
        colorDark: '#0f172a',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.H
    });

    qrProductId.textContent = productId;
    qrSection.classList.remove('hidden');

    // Scroll to QR section
    qrSection.scrollIntoView({ behavior: 'smooth' });
}

// Load products
async function loadProducts() {
    const productsLoading = document.getElementById('productsLoading');
    const productsList = document.getElementById('productsList');
    const noProducts = document.getElementById('noProducts');

    if (!productsList) return;

    productsLoading.classList.remove('hidden');
    productsList.innerHTML = '';

    try {
        const response = await apiRequest('/products/my-products');
        const data = await response.json();

        productsLoading.classList.add('hidden');

        if (response.ok && data.products && data.products.length > 0) {
            noProducts.classList.add('hidden');
            productsList.innerHTML = `
                <div class="product-list">
                    ${data.products.map(product => `
                        <div class="product-item">
                            <div class="product-info">
                                <h3>${product.name}</h3>
                                <p><span class="product-id">${product.product_id}</span></p>
                                <p style="font-size: 0.875rem; color: var(--text-muted); margin-top: 0.5rem;">
                                    ${product.description || 'No description'}
                                </p>
                                ${product.batch_number ? `<p style="font-size: 0.875rem; margin-top: 0.25rem;">Batch: ${product.batch_number}</p>` : ''}
                                <p style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.5rem;">
                                    Registered: ${new Date(product.created_at).toLocaleDateString()}
                                </p>
                            </div>
                            <div>
                                <button onclick="generateQRCode('${product.product_id}')" class="btn btn-primary">
                                    View QR
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        } else {
            noProducts.classList.remove('hidden');
        }
    } catch (error) {
        productsLoading.classList.add('hidden');
        productsList.innerHTML = `
            <div class="alert alert-error">
                <div>Error loading products. Please refresh the page.</div>
            </div>
        `;
    }
}
