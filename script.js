// Main JavaScript for FitPro Fitness Website

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    setupEventListeners();
    setupScrollEffects();
    checkUserSession();
});

function initializeApp() {
    console.log('FitPro initialized');
    loadPlaceholderImages();
    loadTrainersFromDB();
}

function setupEventListeners() {
    // Navigation
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', handleNavClick);
    });

    const menuToggle = document.getElementById('menuToggle');
    if (menuToggle) {
        menuToggle.addEventListener('click', toggleMobileMenu);
    }

    // Modal triggers
    const loginBtn = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');
    const closeLogin = document.getElementById('closeLogin');
    const closeRegister = document.getElementById('closeRegister');

    if (loginBtn) loginBtn.addEventListener('click', () => openModal('loginModal'));
    if (registerBtn) registerBtn.addEventListener('click', () => openModal('registerModal'));
    if (closeLogin) closeLogin.addEventListener('click', () => closeModal('loginModal'));
    if (closeRegister) closeRegister.addEventListener('click', () => closeModal('registerModal'));


    const switchToRegister = document.getElementById('switchToRegister');
    const switchToLogin = document.getElementById('switchToLogin');

    if (switchToRegister) {
        switchToRegister.addEventListener('click', (e) => {
            e.preventDefault();
            closeModal('loginModal');
            openModal('registerModal');
        });
    }

    if (switchToLogin) {
        switchToLogin.addEventListener('click', (e) => {
            e.preventDefault();
            closeModal('registerModal');
            openModal('loginModal');
        });
    }


    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const contactForm = document.getElementById('contactForm');

    if (loginForm) loginForm.addEventListener('submit', handleLogin);
    if (registerForm) registerForm.addEventListener('submit', handleRegister);
    if (contactForm) contactForm.addEventListener('submit', handleContact);


    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal(modal.id);
            }
        });
    });


    const startBtn = document.getElementById('startBtn');
    const learnMoreBtn = document.getElementById('learnMoreBtn');

    if (startBtn) startBtn.addEventListener('click', () => openModal('registerModal'));
    if (learnMoreBtn) learnMoreBtn.addEventListener('click', () => {
        document.getElementById('services').scrollIntoView({ behavior: 'smooth' });
    });

    // Service card toggle functionality
    setupServiceCardToggles();
}

function setupServiceCardToggles() {
    const serviceToggles = document.querySelectorAll('.service-toggle');
    
    serviceToggles.forEach(toggle => {
        toggle.addEventListener('click', (e) => {
            e.preventDefault();
            const card = toggle.closest('.service-card');
            const isExpanded = card.classList.contains('expanded');
            
            // Close all other cards
            document.querySelectorAll('.service-card.expanded').forEach(otherCard => {
                if (otherCard !== card) {
                    otherCard.classList.remove('expanded');
                    const otherToggle = otherCard.querySelector('.service-toggle');
                    if (otherToggle) {
                        otherToggle.innerHTML = 'Batafsil <span class="toggle-icon">→</span>';
                    }
                }
            });
            
            // Toggle current card
            card.classList.toggle('expanded');
            
            // Update button text
            if (card.classList.contains('expanded')) {
                toggle.innerHTML = 'Yopish <span class="toggle-icon">→</span>';
            } else {
                toggle.innerHTML = 'Batafsil <span class="toggle-icon">→</span>';
            }
        });
    });
}

function handleNavClick(e) {
    e.preventDefault();

    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });

    // Add active class to clicked link
    e.target.classList.add('active');

    // Scroll to section
    const targetId = e.target.getAttribute('href');
    const targetSection = document.querySelector(targetId);

    if (targetSection) {
        targetSection.scrollIntoView({ behavior: 'smooth' });
    }
}

function toggleMobileMenu() {
    const navMenu = document.getElementById('navMenu');
    navMenu.classList.toggle('active');
}
function setupScrollEffects() {
    const navbar = document.getElementById('navbar');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }

        // Update active nav link based on scroll position
        updateActiveNavOnScroll();
    });
}

function updateActiveNavOnScroll() {
    const sections = document.querySelectorAll('section[id]');
    const scrollY = window.pageYOffset;

    sections.forEach(section => {
        const sectionHeight = section.offsetHeight;
        const sectionTop = section.offsetTop - 100;
        const sectionId = section.getAttribute('id');
        const navLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);

        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
            document.querySelectorAll('.nav-link').forEach(link => {
                link.classList.remove('active');
            });
            if (navLink) {
                navLink.classList.add('active');
            }
        }
    });
}

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}
function handleLogin(e) {
    e.preventDefault();

    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    const user = window.fitnessDB.authenticateUser(email, password);

    if (user) {
        sessionStorage.setItem('currentUser', JSON.stringify(user));

        if (user.role === 'admin') {
            window.location.href = 'admin.html';
        } else {
            showNotification('Muvaffaqiyatli kirdingiz!', 'success');
            closeModal('loginModal');
            updateUIForLoggedInUser(user);
        }
    } else {
        showNotification('Email yoki parol noto\'g\'ri!', 'error');
    }
}

function handleRegister(e) {
    e.preventDefault();

    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const phone = document.getElementById('registerPhone').value;
    const password = document.getElementById('registerPassword').value;

    // Check if user already exists
    const existingUser = window.fitnessDB.getUserByEmail(email);
    if (existingUser) {
        showNotification('Bu email allaqachon ro\'yxatdan o\'tgan!', 'error');
        return;
    }

    const user = window.fitnessDB.addUser({
        name,
        email,
        phone,
        password
    });

    if (user) {
        showNotification('Muvaffaqiyatli ro\'yxatdan o\'tdingiz!', 'success');
        closeModal('registerModal');


        sessionStorage.setItem('currentUser', JSON.stringify(user));
        updateUIForLoggedInUser(user);
    }
}

function handleContact(e) {
    e.preventDefault();

    const name = document.getElementById('contactName').value;
    const email = document.getElementById('contactEmail').value;
    const phone = document.getElementById('contactPhone').value;
    const message = document.getElementById('contactMessage').value;

    const contact = window.fitnessDB.addContact({
        name,
        email,
        phone,
        message
    });

    if (contact) {
        showNotification('Xabaringiz yuborildi! Tez orada siz bilan bog\'lanamiz.', 'success');
        e.target.reset();
    }
}

function checkUserSession() {
    const currentUser = sessionStorage.getItem('currentUser');
    if (currentUser) {
        const user = JSON.parse(currentUser);
        updateUIForLoggedInUser(user);
    }
}

function updateUIForLoggedInUser(user) {
    const loginBtn = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');

    if (loginBtn) loginBtn.style.display = 'none';
    if (registerBtn) {
        registerBtn.textContent = user.name;
        registerBtn.onclick = () => {
            if (confirm('Chiqishni xohlaysizmi?')) {
                logout();
            }
        };
    }
}

function logout() {
    sessionStorage.removeItem('currentUser');
    location.reload();
}


function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;

    // Style the notification
    Object.assign(notification.style, {
        position: 'fixed',
        top: '20px',
        right: '20px',
        padding: '1rem 1.5rem',
        background: type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6',
        color: 'white',
        borderRadius: '0.5rem',
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.3)',
        zIndex: '9999',
        animation: 'slideIn 0.3s ease',
        fontWeight: '600'
    });

    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ==================== PLACEHOLDER IMAGES ====================
function loadPlaceholderImages() {
    // This function will be used when images are generated
    console.log('Images will be loaded');
}

// ==================== LOAD TRAINERS ====================
function loadTrainersFromDB() {
    const trainers = window.fitnessDB.getAllTrainers();
    const grid = document.getElementById('trainersGridMain');

    if (!grid) return;

    // Trainer images mapping
    const trainerImages = ['trainer1.jpg', 'trainer2.jpg', 'trainer3.jpg'];

    if (trainers.length === 0) {
        grid.innerHTML = '<p style="color: var(--text-muted); text-align: center; padding: 2rem;">Hozircha murabbiylar yo\'q</p>';
        return;
    }

    grid.innerHTML = trainers.map((trainer, index) => {
        const stars = '⭐'.repeat(Math.round(trainer.rating));
        const defaultImages = ['trainer1.jpg', 'trainer2.jpg', 'trainer3.jpg'];
        // Use uploaded image if available, otherwise use default image
        const imageSrc = trainer.image || defaultImages[index % defaultImages.length];

        return `
            <div class="trainer-card">
                <div class="trainer-image">
                    <img src="${imageSrc}" alt="${trainer.name}">
                    <div class="trainer-overlay">
                        <button class="btn-primary btn-small">Tanlash</button>
                    </div>
                </div>
                <div class="trainer-info">
                    <h3 class="trainer-name">${trainer.name}</h3>
                    <p class="trainer-specialty">${trainer.specialty}</p>
                    <div class="trainer-rating">
                        <span class="stars">${stars}</span>
                        <span class="rating-text">${trainer.rating} (${trainer.reviews} sharh)</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// ==================== UTILITY FUNCTIONS ====================
function formatCurrency(amount) {
    return new Intl.NumberFormat('uz-UZ').format(amount) + ' so\'m';
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('uz-UZ');
}
