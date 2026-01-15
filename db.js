// Simple Database using LocalStorage
class FitnessDB {
    constructor() {
        this.users = this.loadData('users') || [];
        this.members = this.loadData('members') || [];
        this.contacts = this.loadData('contacts') || [];
        this.trainers = this.loadData('trainers') || this.getDefaultTrainers();

        if (!this.users.find(u => u.email === 'admin@fitpro.uz')) {
            this.addUser({
                name: 'Admin',
                email: 'admin@fitpro.uz',
                password: 'admin123',
                role: 'admin',
                phone: '+998901234567'
            });
        }
    }

    loadData(key) {
        try {
            const data = localStorage.getItem(`fitpro_${key}`);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error(`Error loading ${key}:`, error);
            return null;
        }
    }

    saveData(key, data) {
        try {
            localStorage.setItem(`fitpro_${key}`, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error(`Error saving ${key}:`, error);
            return false;
        }
    }

    addUser(userData) {
        const user = {
            id: this.generateId(),
            ...userData,
            createdAt: new Date().toISOString(),
            role: userData.role || 'user'
        };
        this.users.push(user);
        this.saveData('users', this.users);
        return user;
    }

    authenticateUser(email, password) {
        const user = this.users.find(u => u.email === email && u.password === password);
        if (user) {
            const { password, ...userWithoutPassword } = user;
            return userWithoutPassword;
        }
        return null;
    }

    getAllUsers() {
        return this.users.map(({ password, ...user }) => user);
    }

    getUserByEmail(email) {
        return this.users.find(u => u.email === email);
    }

    addMember(memberData) {
        const member = {
            id: this.generateId(),
            ...memberData,
            createdAt: new Date().toISOString(),
            status: 'active'
        };
        this.members.push(member);
        this.saveData('members', this.members);
        return member;
    }

    getAllMembers() {
        return this.members;
    }

    deleteMember(id) {
        this.members = this.members.filter(m => m.id !== id);
        this.saveData('members', this.members);
        return true;
    }

    addContact(contactData) {
        const contact = {
            id: this.generateId(),
            ...contactData,
            createdAt: new Date().toISOString(),
            status: 'new'
        };
        this.contacts.push(contact);
        this.saveData('contacts', this.contacts);
        return contact;
    }

    getAllContacts() {
        return this.contacts;
    }

    deleteContact(id) {
        this.contacts = this.contacts.filter(c => c.id !== id);
        this.saveData('contacts', this.contacts);
        return true;
    }

    getDefaultTrainers() {
        return [
            {
                id: 1,
                name: 'Alisher Karimov',
                specialty: 'Kuch mashqlari mutaxassisi',
                rating: 5.0,
                reviews: 120
            },
            {
                id: 2,
                name: 'Dilnoza Rahimova',
                specialty: 'Yoga & Pilates',
                rating: 4.9,
                reviews: 95
            },
            {
                id: 3,
                name: 'Sardor Toshmatov',
                specialty: 'Kardio & CrossFit',
                rating: 5.0,
                reviews: 150
            }
        ];
    }

    getAllTrainers() {
        return this.trainers;
    }

    addTrainer(trainerData) {
        const trainer = {
            id: this.trainers.length > 0 ? Math.max(...this.trainers.map(t => t.id)) + 1 : 1,
            ...trainerData,
            rating: parseFloat(trainerData.rating),
            reviews: parseInt(trainerData.reviews)
        };
        this.trainers.push(trainer);
        this.saveData('trainers', this.trainers);
        return trainer;
    }

    updateTrainer(id, trainerData) {
        const index = this.trainers.findIndex(t => t.id === id);
        if (index !== -1) {
            this.trainers[index] = {
                ...this.trainers[index],
                ...trainerData,
                rating: parseFloat(trainerData.rating),
                reviews: parseInt(trainerData.reviews)
            };
            this.saveData('trainers', this.trainers);
            return this.trainers[index];
        }
        return null;
    }

    deleteTrainer(id) {
        this.trainers = this.trainers.filter(t => t.id !== id);
        this.saveData('trainers', this.trainers);
        return true;
    }

    getStatistics() {
        return {
            totalUsers: this.users.length,
            totalMembers: this.members.length,
            activeMembers: this.members.filter(m => m.status === 'active').length,
            totalContacts: this.contacts.length,
            newContacts: this.contacts.filter(c => c.status === 'new').length
        };
    }

    generateId() {
        return Date.now() + Math.random().toString(36).substr(2, 9);
    }
}

const db = new FitnessDB();
window.fitnessDB = db;
