const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: [true, 'Please provide your full name'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Please provide an email'],
        unique: true,
        lowercase: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
    },
    password: {
        type: String,
        required: [true, 'Please provide a password'],
        minlength: 6,
        select: false // Don't return password by default
    },
    profile: {
        gradeLevel: {
            type: String,
            enum: ['Grade 10', 'Grade 11', 'Grade 12', 'Other'],
            default: 'Grade 12'
        },
        targetExams: [String],
        subjects: [String]
    },
    gamification: {
        points: {
            type: Number,
            default: 0
        },
        level: {
            type: Number,
            default: 1
        },
        badges: [{
            name: String,
            description: String,
            earnedAt: Date,
            icon: String
        }],
        achievements: [{
            title: String,
            description: String,
            unlockedAt: Date
        }]
    },
    streak: {
        currentStreak: {
            type: Number,
            default: 0
        },
        longestStreak: {
            type: Number,
            default: 0
        },
        lastActivityDate: {
            type: Date,
            default: null
        },
        streakFreezes: {
            type: Number,
            default: 0
        },
        freezeUsedDate: {
            type: Date,
            default: null
        },
        milestones: [{
            days: Number,
            achievedAt: Date
        }]
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        return next();
    }

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// Method to compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

// Method to add points and check for level up
userSchema.methods.addPoints = function (points) {
    this.gamification.points += points;

    // Level up logic: every 1000 points = 1 level
    const newLevel = Math.floor(this.gamification.points / 1000) + 1;
    if (newLevel > this.gamification.level) {
        this.gamification.level = newLevel;
        return { leveledUp: true, newLevel };
    }

    return { leveledUp: false };
};

// Method to award badge
userSchema.methods.awardBadge = function (name, description, icon) {
    const existingBadge = this.gamification.badges.find(b => b.name === name);
    if (!existingBadge) {
        this.gamification.badges.push({
            name,
            description,
            icon,
            earnedAt: new Date()
        });
        return true;
    }
    return false;
};

// Method to update streak based on activity
userSchema.methods.updateStreak = function () {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    if (!this.streak.lastActivityDate) {
        // First time activity
        this.streak.currentStreak = 1;
        this.streak.lastActivityDate = today;
        this.streak.longestStreak = 1;
        return { streakUpdated: true, currentStreak: 1, streakIncreased: true };
    }

    const lastActivity = new Date(this.streak.lastActivityDate);
    const lastActivityDay = new Date(lastActivity.getFullYear(), lastActivity.getMonth(), lastActivity.getDate());
    const daysDiff = Math.round((today - lastActivityDay) / (1000 * 60 * 60 * 24));

    if (daysDiff === 0) {
        // Same day, no streak change
        return { streakUpdated: false, currentStreak: this.streak.currentStreak, streakIncreased: false };
    } else if (daysDiff === 1) {
        // Consecutive day, increment streak
        this.streak.currentStreak += 1;
        this.streak.lastActivityDate = today;

        if (this.streak.currentStreak > this.streak.longestStreak) {
            this.streak.longestStreak = this.streak.currentStreak;
        }

        return { streakUpdated: true, currentStreak: this.streak.currentStreak, streakIncreased: true };
    } else if (daysDiff === 2 && this.streak.streakFreezes > 0) {
        // Missed one day but can use freeze
        const freezeUsed = new Date(this.streak.freezeUsedDate);
        const freezeUsedDay = this.streak.freezeUsedDate
            ? new Date(freezeUsed.getFullYear(), freezeUsed.getMonth(), freezeUsed.getDate())
            : null;

        // Check if freeze was already used for the missed day
        const missedDay = new Date(today);
        missedDay.setDate(missedDay.getDate() - 1);

        if (!freezeUsedDay || freezeUsedDay.getTime() !== missedDay.getTime()) {
            // Auto-use freeze
            this.streak.streakFreezes -= 1;
            this.streak.freezeUsedDate = missedDay;
            this.streak.currentStreak += 1;
            this.streak.lastActivityDate = today;

            if (this.streak.currentStreak > this.streak.longestStreak) {
                this.streak.longestStreak = this.streak.currentStreak;
            }

            return {
                streakUpdated: true,
                currentStreak: this.streak.currentStreak,
                streakIncreased: true,
                freezeUsed: true
            };
        }
    }

    // Streak broken
    this.streak.currentStreak = 1;
    this.streak.lastActivityDate = today;
    return { streakUpdated: true, currentStreak: 1, streakIncreased: false, streakBroken: true };
};

// Method to manually use a streak freeze
userSchema.methods.useStreakFreeze = function () {
    if (this.streak.streakFreezes <= 0) {
        return { success: false, message: 'No streak freezes available' };
    }

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    this.streak.streakFreezes -= 1;
    this.streak.freezeUsedDate = today;

    return { success: true, freezesRemaining: this.streak.streakFreezes };
};

// Method to check and award streak milestones
userSchema.methods.checkStreakMilestones = function () {
    const milestones = [7, 30, 100, 365];
    const newBadges = [];

    for (const milestone of milestones) {
        if (this.streak.currentStreak >= milestone) {
            const alreadyAchieved = this.streak.milestones.find(m => m.days === milestone);

            if (!alreadyAchieved) {
                this.streak.milestones.push({
                    days: milestone,
                    achievedAt: new Date()
                });

                // Award streak freeze for certain milestones
                if ([7, 30, 100].includes(milestone)) {
                    this.streak.streakFreezes += 1;
                }

                // Award badge
                let badgeName, badgeDesc, badgeIcon;
                if (milestone === 7) {
                    badgeName = 'Week Warrior';
                    badgeDesc = '7-day streak achieved';
                    badgeIcon = '🔥';
                } else if (milestone === 30) {
                    badgeName = 'Month Master';
                    badgeDesc = '30-day streak achieved';
                    badgeIcon = '🌟';
                } else if (milestone === 100) {
                    badgeName = 'Century Champion';
                    badgeDesc = '100-day streak achieved';
                    badgeIcon = '💯';
                } else if (milestone === 365) {
                    badgeName = 'Year Legend';
                    badgeDesc = '365-day streak achieved';
                    badgeIcon = '👑';
                }

                const badgeAwarded = this.awardBadge(badgeName, badgeDesc, badgeIcon);
                if (badgeAwarded) {
                    newBadges.push({ name: badgeName, description: badgeDesc, icon: badgeIcon });
                }
            }
        }
    }

    return newBadges;
};

// Method to get streak calendar data
userSchema.methods.getStreakCalendar = async function () {
    const UserProgress = require('./UserProgress');

    // Get all user's exam completions
    const completions = await UserProgress.find({ userId: this._id })
        .select('completedAt score percentage')
        .sort({ completedAt: 1 });

    // Group by date
    const calendarData = {};

    completions.forEach(completion => {
        const date = new Date(completion.completedAt);
        const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

        if (!calendarData[dateKey]) {
            calendarData[dateKey] = {
                date: dateKey,
                examCount: 0,
                scores: []
            };
        }

        calendarData[dateKey].examCount += 1;
        calendarData[dateKey].scores.push(completion.percentage);
    });

    // Calculate average score for each day
    Object.keys(calendarData).forEach(dateKey => {
        const scores = calendarData[dateKey].scores;
        calendarData[dateKey].averageScore = Math.round(
            scores.reduce((sum, score) => sum + score, 0) / scores.length
        );
    });

    return calendarData;
};

module.exports = mongoose.model('User', userSchema);
