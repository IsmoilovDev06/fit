// Admin Panel JavaScript


document.addEventListener('DOMContentLoaded', () => {
    checkAdminAuth();
    initializeAdmin();
    setupAdminEventListeners();
    loadDashboardData();
});

function checkAdminAuth() {
    const currentUser = sessionStorage.getItem('currentUser');
    if (!currentUser) {
        window.location.href = 'index.html';
        return;
    }

    const user = JSON.parse(currentUser);
    if (user.role !== 'admin') {
        alert('Sizda admin huquqlari yo\'q!');
        window.location.href = 'index.html';
        return;
    }

    document.getElementById('adminUserName').textContent = user.name;
}

function initializeAdmin() {
    console.log('Admin panel initialized');
}


function setupAdminEventListeners() {
    // Sidebar navigation
    const sidebarLinks = document.querySelectorAll('.sidebar-link[data-section]');
    sidebarLinks.forEach(link => {
        link.addEventListener('click', handleSidebarClick);
    });

    // Sidebar toggle
    const sidebarToggle = document.getElementById('sidebarToggle');
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', () => {
            document.getElementById('adminSidebar').classList.toggle('active');
        });
    }

    // Logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (confirm('Chiqishni xohlaysizmi?')) {
                sessionStorage.removeItem('currentUser');
                window.location.href = 'index.html';
            }
        });
    }

    // Add member button
    const addMemberBtn = document.getElementById('addMemberBtn');
    if (addMemberBtn) {
        addMemberBtn.addEventListener('click', () => {
            openModal('addMemberModal');
        });
    }

    // Close member modal
    const closeMemberModal = document.getElementById('closeMemberModal');
    if (closeMemberModal) {
        closeMemberModal.addEventListener('click', () => {
            closeModal('addMemberModal');
        });
    }

    // Add member form
    const addMemberForm = document.getElementById('addMemberForm');
    if (addMemberForm) {
        addMemberForm.addEventListener('submit', handleAddMember);
    }

    // Add trainer button
    const addTrainerBtn = document.getElementById('addTrainerBtn');
    if (addTrainerBtn) {
        addTrainerBtn.addEventListener('click', () => {
            document.getElementById('trainerModalTitle').textContent = 'Yangi murabbiy qo\'shish';
            document.getElementById('trainerId').value = '';
            document.getElementById('addTrainerForm').reset();
            openModal('addTrainerModal');
        });
    }

    // Close trainer modal
    const closeTrainerModal = document.getElementById('closeTrainerModal');
    if (closeTrainerModal) {
        closeTrainerModal.addEventListener('click', () => {
            closeModal('addTrainerModal');
        });
    }

    // Add trainer form
    const addTrainerForm = document.getElementById('addTrainerForm');
    if (addTrainerForm) {
        addTrainerForm.addEventListener('submit', handleAddTrainer);
    }

    // Image upload preview
    const trainerImageInput = document.getElementById('trainerImage');
    if (trainerImageInput) {
        trainerImageInput.addEventListener('change', handleImagePreview);
    }

    // Close modal on outside click
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal(modal.id);
            }
        });
    });
}

// ==================== NAVIGATION ====================
function handleSidebarClick(e) {
    e.preventDefault();

    // Remove active class from all links
    document.querySelectorAll('.sidebar-link').forEach(link => {
        link.classList.remove('active');
    });

    // Add active class to clicked link
    e.currentTarget.classList.add('active');

    // Hide all sections
    document.querySelectorAll('.admin-section').forEach(section => {
        section.classList.remove('active');
    });

    // Show target section
    const sectionId = e.currentTarget.dataset.section;
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
        loadSectionData(sectionId);
    }
}

// ==================== DATA LOADING ====================
function loadDashboardData() {
    const stats = window.fitnessDB.getStatistics();

    document.getElementById('totalMembers').textContent = stats.totalMembers;
    document.getElementById('activeMembers').textContent = stats.activeMembers;
    document.getElementById('newContacts').textContent = stats.newContacts;
    document.getElementById('totalUsers').textContent = stats.totalUsers;

    loadRecentMembers();
    loadRecentContacts();
}

function loadRecentMembers() {
    const members = window.fitnessDB.getAllMembers().slice(-5).reverse();
    const container = document.getElementById('recentMembers');

    if (members.length === 0) {
        container.innerHTML = '<p style="color: var(--text-muted); padding: 1rem;">Hozircha a\'zolar yo\'q</p>';
        return;
    }

    container.innerHTML = members.map(member => `
        <div class="recent-item">
            <div class="recent-item-info">
                <div class="recent-item-name">${member.name}</div>
                <div class="recent-item-detail">${member.email}</div>
            </div>
            <div class="recent-item-date">${formatDate(member.createdAt)}</div>
        </div>
    `).join('');
}

function loadRecentContacts() {
    const contacts = window.fitnessDB.getAllContacts().slice(-5).reverse();
    const container = document.getElementById('recentContacts');

    if (contacts.length === 0) {
        container.innerHTML = '<p style="color: var(--text-muted); padding: 1rem;">Hozircha xabarlar yo\'q</p>';
        return;
    }

    container.innerHTML = contacts.map(contact => `
        <div class="recent-item">
            <div class="recent-item-info">
                <div class="recent-item-name">${contact.name}</div>
                <div class="recent-item-detail">${contact.message.substring(0, 50)}...</div>
            </div>
            <div class="recent-item-date">${formatDate(contact.createdAt)}</div>
        </div>
    `).join('');
}

function loadSectionData(sectionId) {
    switch (sectionId) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'members':
            loadMembersTable();
            break;
        case 'contacts':
            loadContactsTable();
            break;
        case 'users':
            loadUsersTable();
            break;
        case 'trainers':
            loadTrainersGrid();
            break;
    }
}

// ==================== MEMBERS ====================
function loadMembersTable() {
    const members = window.fitnessDB.getAllMembers();
    const tbody = document.getElementById('membersTableBody');

    if (members.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 2rem; color: var(--text-muted);">Hozircha a\'zolar yo\'q</td></tr>';
        return;
    }

    tbody.innerHTML = members.map(member => `
        <tr>
            <td>${member.id.substring(0, 8)}...</td>
            <td>${member.name}</td>
            <td>${member.email}</td>
            <td>${member.phone}</td>
            <td>Tarif ${member.planId}</td>
            <td><span class="status-badge status-${member.status}">${member.status === 'active' ? 'Faol' : 'Nofaol'}</span></td>
            <td>${formatDate(member.createdAt)}</td>
            <td class="table-actions">
                <button class="btn-icon btn-delete" onclick="deleteMember('${member.id}')">🗑️</button>
            </td>
        </tr>
    `).join('');
}

function handleAddMember(e) {
    e.preventDefault();

    const name = document.getElementById('memberName').value;
    const email = document.getElementById('memberEmail').value;
    const phone = document.getElementById('memberPhone').value;
    const planId = parseInt(document.getElementById('memberPlan').value);

    const member = window.fitnessDB.addMember({
        name,
        email,
        phone,
        planId
    });

    if (member) {
        showNotification('A\'zo muvaffaqiyatli qo\'shildi!', 'success');
        closeModal('addMemberModal');
        e.target.reset();
        loadMembersTable();
        loadDashboardData();
    }
}

function deleteMember(id) {
    if (confirm('Rostdan ham o\'chirmoqchimisiz?')) {
        window.fitnessDB.deleteMember(id);
        showNotification('A\'zo o\'chirildi', 'success');
        loadMembersTable();
        loadDashboardData();
    }
}

// ==================== CONTACTS ====================
function loadContactsTable() {
    const contacts = window.fitnessDB.getAllContacts();
    const tbody = document.getElementById('contactsTableBody');

    if (contacts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 2rem; color: var(--text-muted);">Hozircha xabarlar yo\'q</td></tr>';
        return;
    }

    tbody.innerHTML = contacts.map(contact => `
        <tr>
            <td>${contact.id.substring(0, 8)}...</td>
            <td>${contact.name}</td>
            <td>${contact.email}</td>
            <td>${contact.phone}</td>
            <td>${contact.message.substring(0, 50)}...</td>
            <td><span class="status-badge status-${contact.status}">${contact.status === 'new' ? 'Yangi' : 'O\'qilgan'}</span></td>
            <td>${formatDate(contact.createdAt)}</td>
            <td class="table-actions">
                <button class="btn-icon" onclick="viewContact('${contact.id}')">👁️</button>
                <button class="btn-icon btn-delete" onclick="deleteContact('${contact.id}')">🗑️</button>
            </td>
        </tr>
    `).join('');
}

function viewContact(id) {
    const contacts = window.fitnessDB.getAllContacts();
    const contact = contacts.find(c => c.id === id);
    if (contact) {
        alert(`Xabar: ${contact.message}\n\nYuboruvchi: ${contact.name}\nEmail: ${contact.email}\nTelefon: ${contact.phone}`);
    }
}

function deleteContact(id) {
    if (confirm('Rostdan ham o\'chirmoqchimisiz?')) {
        window.fitnessDB.deleteContact(id);
        showNotification('Xabar o\'chirildi', 'success');
        loadContactsTable();
        loadDashboardData();
    }
}

// ==================== USERS ====================
function loadUsersTable() {
    const users = window.fitnessDB.getAllUsers();
    const tbody = document.getElementById('usersTableBody');

    if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 2rem; color: var(--text-muted);">Hozircha foydalanuvchilar yo\'q</td></tr>';
        return;
    }

    tbody.innerHTML = users.map(user => `
        <tr>
            <td>${user.id.substring(0, 8)}...</td>
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>${user.phone || '-'}</td>
            <td><span class="status-badge ${user.role === 'admin' ? 'status-active' : 'status-new'}">${user.role}</span></td>
            <td>${formatDate(user.createdAt)}</td>
        </tr>
    `).join('');
}


function loadTrainersGrid() {
    const trainers = window.fitnessDB.getAllTrainers();
    const grid = document.getElementById('trainersGrid');

    if (trainers.length === 0) {
        grid.innerHTML = '<p style="color: var(--text-muted); padding: 2rem;">Hozircha murabbiylar yo\'q</p>';
        return;
    }

    grid.innerHTML = trainers.map(trainer => {
        const imageHtml = trainer.image
            ? `<img src="${trainer.image}" alt="${trainer.name}" style="width: 100px; height: 100px; border-radius: 50%; object-fit: cover; margin-bottom: 1rem;">`
            : `<div class="trainer-admin-icon">🏋️</div>`;

        return `
            <div class="trainer-admin-card">
                ${imageHtml}
                <div class="trainer-admin-name">${trainer.name}</div>
                <div class="trainer-admin-specialty">${trainer.specialty}</div>
                <div class="trainer-admin-rating">
                    <span class="stars">⭐⭐⭐⭐⭐</span>
                    <span>${trainer.rating} (${trainer.reviews} sharh)</span>
                </div>
                <div class="trainer-admin-actions">
                    <button class="btn-icon" onclick="editTrainer(${trainer.id})" title="Tahrirlash">✏️</button>
                    <button class="btn-icon btn-delete" onclick="deleteTrainer(${trainer.id})" title="O'chirish">🗑️</button>
                </div>
            </div>
        `;
    }).join('');
}

function handleAddTrainer(e) {
    e.preventDefault();

    const id = document.getElementById('trainerId').value;
    const name = document.getElementById('trainerName').value;
    const specialty = document.getElementById('trainerSpecialty').value;
    const rating = document.getElementById('trainerRating').value;
    const reviews = document.getElementById('trainerReviews').value;
    const imageInput = document.getElementById('trainerImage');

    const trainerData = {
        name,
        specialty,
        rating,
        reviews
    };

    // Handle image upload
    if (imageInput.files && imageInput.files[0]) {
        const reader = new FileReader();

        reader.onload = function (event) {
            trainerData.image = event.target.result;
            saveTrainer(id, trainerData);
        };

        reader.readAsDataURL(imageInput.files[0]);
    } else {
        // If editing and no new image, keep existing image
        if (id) {
            const trainers = window.fitnessDB.getAllTrainers();
            const existingTrainer = trainers.find(t => t.id === parseInt(id));
            if (existingTrainer && existingTrainer.image) {
                trainerData.image = existingTrainer.image;
            }
        }
        saveTrainer(id, trainerData);
    }
}

function saveTrainer(id, trainerData) {
    if (id) {
        // Update existing trainer
        const trainer = window.fitnessDB.updateTrainer(parseInt(id), trainerData);
        if (trainer) {
            showNotification('Murabbiy muvaffaqiyatli yangilandi!', 'success');
        }
    } else {
        // Add new trainer
        const trainer = window.fitnessDB.addTrainer(trainerData);
        if (trainer) {
            showNotification('Murabbiy muvaffaqiyatli qo\'shildi!', 'success');
        }
    }

    closeModal('addTrainerModal');
    document.getElementById('addTrainerForm').reset();
    document.getElementById('imagePreview').innerHTML = '';
    loadTrainersGrid();
}

function editTrainer(id) {
    const trainers = window.fitnessDB.getAllTrainers();
    const trainer = trainers.find(t => t.id === id);

    if (trainer) {
        document.getElementById('trainerModalTitle').textContent = 'Murabbiyni tahrirlash';
        document.getElementById('trainerId').value = trainer.id;
        document.getElementById('trainerName').value = trainer.name;
        document.getElementById('trainerSpecialty').value = trainer.specialty;
        document.getElementById('trainerRating').value = trainer.rating;
        document.getElementById('trainerReviews').value = trainer.reviews;

        // Show existing image
        const preview = document.getElementById('imagePreview');
        if (trainer.image) {
            preview.innerHTML = `<img src="${trainer.image}" alt="Preview">`;
        } else {
            preview.innerHTML = '';
        }

        openModal('addTrainerModal');
    }
}

function deleteTrainer(id) {
    if (confirm('Rostdan ham bu murabbiyni o\'chirmoqchimisiz?')) {
        window.fitnessDB.deleteTrainer(id);
        showNotification('Murabbiy o\'chirildi', 'success');
        loadTrainersGrid();
    }
}

// ==================== IMAGE HANDLING ====================
function handleImagePreview(e) {
    const file = e.target.files[0];
    const preview = document.getElementById('imagePreview');

    if (file) {
        const reader = new FileReader();

        reader.onload = function (event) {
            preview.innerHTML = `<img src="${event.target.result}" alt="Preview">`;
        };

        reader.readAsDataURL(file);
    } else {
        preview.innerHTML = '';
    }
}

// ==================== MODALS ====================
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

// ==================== NOTIFICATIONS ====================
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;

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

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// ==================== UTILITY ====================
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('uz-UZ');
}
