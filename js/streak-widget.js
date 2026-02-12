// Streak Widget Module
// Handles fetching and displaying streak data across the application

const StreakWidget = {
    // Fetch streak data from API
    async getStreakData() {
        try {
            const response = await API.get('/gamification/streak');
            if (response.success) {
                return response.streak;
            }
            return null;
        } catch (error) {
            console.error('Error fetching streak data:', error);
            return null;
        }
    },

    // Render compact streak indicator for header
    renderCompactStreak(containerId, streakData) {
        const container = document.getElementById(containerId);
        if (!container || !streakData) return;

        const fireEmoji = streakData.currentStreak > 0 ? '🔥' : '❄️';
        const streakClass = streakData.currentStreak > 0 ? 'streak-active' : 'streak-inactive';

        container.innerHTML = `
            <div class="streak-compact ${streakClass}" title="ทำต่อเนื่อง ${streakData.currentStreak} วัน">
                <span class="streak-emoji">${fireEmoji}</span>
                <span class="streak-count">${streakData.currentStreak}</span>
            </div>
        `;
    },

    // Render full streak display for profile page
    renderFullStreak(containerId, streakData) {
        console.log('renderFullStreak called with:', containerId, streakData);
        const container = document.getElementById(containerId);
        if (!container) {
            console.error('Container not found:', containerId);
            return;
        }
        if (!streakData) {
            console.error('No streak data provided');
            return;
        }

        const nextMilestone = this.getNextMilestone(streakData.currentStreak);
        const progress = nextMilestone ? (streakData.currentStreak / nextMilestone * 100) : 100;

        container.innerHTML = `
            <div style="text-align: center;">
                <div style="display: flex; align-items: center; justify-content: center; gap: 20px; margin-bottom: 30px;">
                    <div style="font-size: 80px; animation: flicker 1.5s infinite alternate;">
                        ${this.generateFireEmojis(streakData.currentStreak)}
                    </div>
                    <div>
                        <h2 style="font-size: 48px; font-weight: 800; color: #FF6B00; margin: 0;">${streakData.currentStreak}</h2>
                        <p style="font-size: 18px; color: #8B4513; margin: 0;">วันต่อเนื่อง</p>
                    </div>
                </div>
                
                <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 30px;">
                    <div style="background: #FFF; padding: 20px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                        <span style="font-size: 32px;">🏆</span>
                        <div style="font-size: 28px; font-weight: 700; color: #FF6B00; margin-top: 8px;">${streakData.longestStreak}</div>
                        <div style="font-size: 14px; color: #6B7280;">สถิติสูงสุด</div>
                    </div>
                    <div style="background: #FFF; padding: 20px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                        <span style="font-size: 32px;">🧊</span>
                        <div style="font-size: 28px; font-weight: 700; color: #FF6B00; margin-top: 8px;">${streakData.streakFreezes}</div>
                        <div style="font-size: 14px; color: #6B7280;">สิทธิ์รักษาสถิติ</div>
                    </div>
                    <div style="background: #FFF; padding: 20px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                        <span style="font-size: 32px;">📅</span>
                        <div style="font-size: 28px; font-weight: 700; color: #FF6B00; margin-top: 8px;">${streakData.daysThisMonth || 0}</div>
                        <div style="font-size: 14px; color: #6B7280;">จำนวนวันที่เข้าใช้เดือนนี้</div>
                    </div>
                </div>

                ${nextMilestone ? `
                    <div style="background: #FFF; padding: 20px; border-radius: 12px; margin-bottom: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                            <span style="font-weight: 600;">เป้าหมายถัดไป: ${nextMilestone} วัน</span>
                            <span style="font-weight: 600;">${streakData.currentStreak}/${nextMilestone}</span>
                        </div>
                        <div style="background: #E5E7EB; height: 12px; border-radius: 6px; overflow: hidden;">
                            <div style="background: linear-gradient(90deg, #FF6B00, #FF9500); height: 100%; width: ${progress}%; transition: width 0.3s;"></div>
                        </div>
                    </div>
                ` : ''}

                <div style="background: #FFF; padding: 20px; border-radius: 12px; margin-bottom: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    ${this.renderMiniCalendar(streakData.calendarData)}
                </div>

                <a href="/calendar.html" class="btn btn-primary" style="display: inline-block; width: 100%; padding: 12px; background: linear-gradient(90deg, #1E90B8, #147F9C); color: white; text-decoration: none; border-radius: 10px; font-weight: 700;">
                    📅 ดูปฏิทินแบบเต็ม
                </a>
            </div>
        `;
        console.log('Streak widget rendered successfully');
    },

    // Generate fire emojis based on streak length
    generateFireEmojis(streak) {
        if (streak === 0) return '❄️';
        if (streak < 7) return '🔥';
        if (streak < 30) return '🔥🔥';
        if (streak < 100) return '🔥🔥🔥';
        return '🔥🔥🔥🔥';
    },

    // Get next milestone
    getNextMilestone(currentStreak) {
        const milestones = [7, 30, 100, 365];
        return milestones.find(m => m > currentStreak) || null;
    },

    // Render mini calendar (last 7 days)
    renderMiniCalendar(calendarData) {
        const today = new Date();
        const days = [];

        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

            const hasActivity = calendarData && calendarData[dateKey];
            const isToday = i === 0;

            days.push(`
                <div class="calendar-day ${hasActivity ? 'has-activity' : ''} ${isToday ? 'is-today' : ''}" 
                     title="${hasActivity ? `${calendarData[dateKey].examCount} ครั้ง` : 'ไม่มีกิจกรรม'}">
                    <div class="day-label">${['S', 'M', 'T', 'W', 'T', 'F', 'S'][date.getDay()]}</div>
                    <div class="day-indicator"></div>
                </div>
            `);
        }

        return `
            <div class="calendar-week">
                <h3>ในรอบ 7 วันล่าสุด</h3>
                <div class="calendar-days">
                    ${days.join('')}
                </div>
            </div>
        `;
    },

    // Show streak milestone celebration
    showMilestoneCelebration(milestone, badgeName) {
        const overlay = document.createElement('div');
        overlay.className = 'streak-celebration-overlay';
        overlay.innerHTML = `
            <div class="streak-celebration">
                <div class="celebration-content">
                    <div class="celebration-emoji">🎉</div>
                    <h2>ทำต่อเนื่อง ${milestone} วัน!</h2>
                    <p>คุณได้รับเหรียญตรา <strong>${badgeName}</strong>!</p>
                    <p class="celebration-reward">+1 สิทธิ์รักษาสถิติ 🧊</p>
                    <button class="btn btn-primary" onclick="this.closest('.streak-celebration-overlay').remove()">
                        สุดยอด!
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            overlay.style.opacity = '0';
            setTimeout(() => overlay.remove(), 300);
        }, 5000);
    },

    // Use streak freeze
    async useStreakFreeze() {
        try {
            const response = await API.post('/api/gamification/streak/freeze');
            if (response.success) {
                return { success: true, freezesRemaining: response.freezesRemaining };
            }
            return { success: false, message: response.message };
        } catch (error) {
            console.error('Error using streak freeze:', error);
            return { success: false, message: 'Failed to use streak freeze' };
        }
    }
};

// Make it globally available
window.StreakWidget = StreakWidget;
