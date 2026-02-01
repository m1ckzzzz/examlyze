# Profile Page Setup Guide

## ✅ What's Been Created

### 1. Profile Page (`profile.html`)
A complete user profile page featuring:
- **User Header**: Name, email, level badge with gradient background
- **Statistics Cards**: Points, exams completed, average score, badges earned
- **Badges Section**: Displays all earned badges with icons
- **Recent Exam History**: Shows recent exam attempts with scores
- **Profile Picture**: Circular avatar with user initials

### 2. Navigation Script (`js/navigation.js`)
Handles dynamic navigation updates:
- Shows/hides auth buttons vs user menu based on login status
- Displays user initials in profile picture
- Provides logout functionality

## 🎨 How to Add Profile Picture to Other Pages

To add the profile picture navigation to `index.html`, `search.html`, or `exam.html`:

### Step 1: Add CSS (in the `<style>` section)

```css
/* Profile Picture in Nav */
.profile-pic {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--teal), var(--teal-700));
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 700;
  font-size: 16px;
  cursor: pointer;
  border: 2px solid white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.user-menu {
  display: flex;
  align-items: center;
  gap: 12px;
}

.hidden {
  display: none !important;
}
```

### Step 2: Update Header HTML

Replace the existing auth buttons section with:

```html
<!-- Auth Buttons (shown when NOT logged in) -->
<div class="cta" id="auth-buttons">
  <a class="btn btn-ghost" href="/login.html">Sign in</a>
  <a class="btn btn-primary" href="/signup.html">Sign up</a>
</div>

<!-- User Menu (shown when logged in) -->
<div class="user-menu hidden" id="user-menu">
  <div class="profile-pic" onclick="window.location.href='/profile.html'" title="View Profile">
    <span id="nav-initials">U</span>
  </div>
  <button class="btn btn-ghost" onclick="logout()">Logout</button>
</div>
```

### Step 3: Add Scripts (before `</body>`)

```html
<script src="/js/api.js"></script>
<script src="/js/navigation.js"></script>
```

## 🚀 Testing the Profile Page

1. **Start the server** (if not running):
   ```bash
   npm run dev
   ```

2. **Login** to the application:
   - Go to http://localhost:5000
   - Click "Sign in"
   - Use: `john@example.com` / `password123`

3. **View Profile**:
   - After login, you'll see a circular profile picture with initials "JD" in the top right
   - Click it to go to `/profile.html`
   - You'll see your stats, badges, and exam history

## 📊 Profile Page Features

### User Statistics
- **Total Points**: Accumulated from completing exams
- **Exams Completed**: Total number of exams taken
- **Average Score**: Overall performance percentage
- **Badges Earned**: Number of achievements unlocked

### Badges System
The profile displays all earned badges with:
- Badge icon (emoji)
- Badge name
- Description of how it was earned
- Earned date

### Recent Exam History
Shows recent exam attempts with:
- Exam title
- Completion date and time spent
- Score percentage
- Color-coded performance

## 🎮 Gamification Features

The profile integrates with the gamification system:
- **Points**: 10 points per correct answer + bonuses
- **Levels**: Level up every 1,000 points
- **Badges**: Unlock achievements like:
  - 🏆 Perfect Score (100%)
  - ⭐ High Achiever (90%+)
  - 🎯 First Steps (first exam)
  - 📚 Dedicated Learner (10 exams)
  - 🎓 Practice Master (50 exams)

## 📝 Next Steps

To complete the integration:

1. **Update `index.html`**: Add profile picture to homepage navigation
2. **Update `search.html`**: Add profile picture to search page navigation  
3. **Update `exam.html`**: Add profile picture to exam page navigation
4. **Test the flow**: Login → Browse → Take Exam → View Profile

## 🔧 Customization

### Change Profile Picture Colors
Edit the gradient in CSS:
```css
background: linear-gradient(135deg, #YOUR_COLOR_1, #YOUR_COLOR_2);
```

### Add Profile Picture Upload
To add actual profile picture upload:
1. Add `profilePicture` field to User model
2. Create upload endpoint in backend
3. Update profile page to show image if available
4. Fall back to initials if no image

## ✨ Current Status

- ✅ Profile page created and functional
- ✅ Navigation script ready
- ✅ Profile picture component styled
- ✅ Gamification integration complete
- ⏳ Need to add to other pages (manual step)

All files are ready to use! The profile page will automatically load user data from the API when accessed.
