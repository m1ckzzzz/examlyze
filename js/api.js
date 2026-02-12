// API Base URL
const API_URL = window.location.origin + '/api';

// API Client
class API {
    // Get auth token from localStorage
    static getToken() {
        return localStorage.getItem('token');
    }

    // Set auth token
    static setToken(token) {
        localStorage.setItem('token', token);
    }

    // Remove auth token
    static removeToken() {
        localStorage.removeItem('token');
    }

    // Get current user data
    static getCurrentUser() {
        const userStr = localStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    }

    // Set current user data
    static setCurrentUser(user) {
        localStorage.setItem('user', JSON.stringify(user));
    }

    // Remove current user data
    static removeCurrentUser() {
        localStorage.removeItem('user');
    }

    // Make API request
    static async request(endpoint, options = {}) {
        const token = this.getToken();

        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        try {
            const response = await fetch(`${API_URL}${endpoint}`, {
                ...options,
                headers
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Something went wrong');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // Helper methods for common HTTP verbs
    static async get(endpoint) {
        return await this.request(endpoint, { method: 'GET' });
    }

    static async post(endpoint, data) {
        return await this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    // Auth endpoints
    static async register(userData) {
        const data = await this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData)
        });

        if (data.success) {
            this.setToken(data.token);
            this.setCurrentUser(data.user);
        }

        return data;
    }

    static async login(credentials) {
        const data = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify(credentials)
        });

        if (data.success) {
            this.setToken(data.token);
            this.setCurrentUser(data.user);
        }

        return data;
    }

    static async getMe() {
        return await this.request('/auth/me');
    }

    static logout() {
        this.removeToken();
        this.removeCurrentUser();
        window.location.href = '/index.html';
    }

    // Exam endpoints
    static async getExams(filters = {}) {
        const params = new URLSearchParams(filters);
        return await this.request(`/exams?${params}`);
    }

    static async searchExams(query, filters = {}) {
        const params = new URLSearchParams({ q: query, ...filters });
        return await this.request(`/exams/search?${params}`);
    }

    static async getExam(examId) {
        return await this.request(`/exams/${examId}`);
    }

    static async getExamQuestions(examId) {
        return await this.request(`/exams/${examId}/questions`);
    }

    static async getFeaturedExams() {
        return await this.request('/exams/featured');
    }

    static async createExam(examData, questions) {
        // First create the exam
        const examResponse = await this.request('/exams', {
            method: 'POST',
            body: JSON.stringify(examData)
        });

        if (examResponse.success && questions && questions.length > 0) {
            // Then create the questions
            const examId = examResponse.exam._id;
            const questionsWithExamId = questions.map(q => ({
                ...q,
                examId
            }));

            await this.request('/exams/questions', {
                method: 'POST',
                body: JSON.stringify({ questions: questionsWithExamId })
            });
        }

        return examResponse;
    }

    static async updateExam(examId, examData) {
        return await this.request(`/exams/${examId}`, {
            method: 'PUT',
            body: JSON.stringify(examData)
        });
    }

    static async deleteExam(examId) {
        return await this.request(`/exams/${examId}`, {
            method: 'DELETE'
        });
    }

    // Progress endpoints
    static async submitExam(examData) {
        return await this.request('/progress/submit', {
            method: 'POST',
            body: JSON.stringify(examData)
        });
    }

    static async getUserProgress(userId) {
        return await this.request(`/progress/user/${userId || ''}`);
    }

    static async getAnalytics() {
        return await this.request('/progress/analytics');
    }

    static async getAttemptDetails(id) {
        return await this.request(`/progress/attempt/${id}`);
    }

    // Gamification endpoints
    static async getLeaderboard(limit = 10) {
        return await this.request(`/gamification/leaderboard?limit=${limit}`);
    }

    static async getBadges() {
        return await this.request('/gamification/badges');
    }

    static async getUserAchievements(userId) {
        return await this.request(`/gamification/user/${userId}/achievements`);
    }

    static async getUserRank() {
        return await this.request('/gamification/rank');
    }

    // Admin endpoints
    static async getAdminPersistenceStats() {
        return await this.request('/admin/stats/dashboard');
    }
}

// Check if user is logged in
function isLoggedIn() {
    return !!API.getToken();
}

// Require authentication
function requireAuth() {
    if (!isLoggedIn()) {
        window.location.href = '/login.html';
        return false;
    }
    return true;
}

// Display error message
function showError(message, elementId = 'error-message') {
    const errorEl = document.getElementById(elementId);
    if (errorEl) {
        errorEl.textContent = message;
        errorEl.style.display = 'block';
        setTimeout(() => {
            errorEl.style.display = 'none';
        }, 5000);
    } else {
        alert(message);
    }
}

// Display success message
function showSuccess(message, elementId = 'success-message') {
    const successEl = document.getElementById(elementId);
    if (successEl) {
        successEl.textContent = message;
        successEl.style.display = 'block';
        setTimeout(() => {
            successEl.style.display = 'none';
        }, 3000);
    } else {
        alert(message);
    }
}
