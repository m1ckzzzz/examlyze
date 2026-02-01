# Quick Fix for Search.html Profile Picture

The search.html file needs the profile picture added to the navigation. Here's what to add:

## 1. Add CSS (in the `<style>` section, after `.btn-ghost`)

```css
/* Profile Picture */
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

## 2. Update Header HTML

Find the section with the auth buttons (around line 398-402) and replace:

```html
<div>
    <a class="btn btn-ghost" href="/login.html">Sign in</a>
    <a class="btn btn-primary" href="/signup.html">Sign up</a>
</div>
```

With:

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

## 3. Add Scripts (before `</body>`)

```html
<script src="/js/api.js"></script>
<script src="/js/navigation.js"></script>
```

That's it! The profile picture will now show when logged in.
