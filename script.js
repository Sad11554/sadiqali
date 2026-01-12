// NOTE: This application currently uses 'localStorage' for a simple demo database.
// To make messages work across different devices/users, you must integrate a real backend like Firebase.
const app = document.getElementById('app');

// Icons
const envelopeIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="icon-svg"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>`;
const planeIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="btn-icon"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>`;
const refreshIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" style="width:16px; height:16px; fill:currentColor;"><path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/></svg>`;

// Router & Init
function init() {
    handleRoute();
    window.addEventListener('hashchange', handleRoute);
}

function handleRoute() {
    // Check hash for #/u/username
    const hash = window.location.hash;

    // Stop any existing dashboard polling when changing routes
    if (window.dashboardInterval) clearInterval(window.dashboardInterval);

    if (hash.startsWith('#/u/')) {
        const username = hash.split('#/u/')[1];
        if (username) {
            renderMessagePage(username);
            return;
        }
    }

    // Fallback or explicit home
    renderHomePage();
}

// Pages
function renderHomePage() {
    const savedUser = localStorage.getItem('sadiq_username');

    // If user is logged in, show their dashboard
    if (savedUser) {
        renderDashboard(savedUser);
    } else {
        renderRegisterPage();
    }
}

function renderRegisterPage() {
    app.innerHTML = `
        <div class="hero-section">
            <div class="icon-container">
                <div class="icon-circle" style="background-color: #222;">
                    ${envelopeIcon}
                </div>
            </div>
            
            <h2 class="hero-title" style="font-weight:800;">صارحني برسالة</h2>
            <p class="hero-subtitle">سجّل الآن واعرف رأي الناس فيك بصدق وسرية تامة</p>
            
            <div class="input-group" style="margin-bottom: 2rem;">
                <input type="text" id="usernameInput" placeholder="اكتب اسمك لإنشاء رابط..." 
                       style="width:100%; padding:1.2rem; border-radius:50px; border:2px solid #ddd; font-family:inherit; text-align:center; font-size:1.1rem; outline:none;"
                       onkeypress="if(event.key === 'Enter') registerUser()">
            </div>

            <button class="btn-primary" onclick="registerUser()">
                إنشاء حساب
            </button>
            <p style="margin-top:2rem; font-size:0.85rem; color:#aaa; max-width:300px; margin-left:auto; margin-right:auto;">
                تنويه: هذا الموقع يعمل حالياً على جهازك فقط للتجربة (Local Mode). 
                لإرسال الرابط لأصدقاء حقيقيين، يحتاج الموقع لربطه بقاعدة بيانات سحابية.
            </p>
        </div>
    `;
}

function renderDashboard(username) {
    const renderMessages = () => {
        const messages = JSON.parse(localStorage.getItem(`msgs_${username}`) || '[]');
        const container = document.getElementById('msgs-container');
        const countBadge = document.getElementById('msg-count');

        if (countBadge) countBadge.innerText = messages.length;

        if (!container) return; // Guard clause

        if (messages.length === 0) {
            container.innerHTML = `
                <div style="text-align:center; padding:3rem; color:#999; border:2px solid #f0f0f0; border-radius:16px;">
                    <p>صندوق رسائلك فارغ حالياً 📪</p>
                    <p style="font-size:0.9rem;">شارك الرابط لتبدأ باستقبال المصارحات!</p>
                </div>
            `;
        } else {
            container.innerHTML = messages.map(m => `
                <div class="msg-item" style="background:white; padding:1.5rem; border-radius:16px; border:1px solid #eee; box-shadow: 0 4px 15px rgba(0,0,0,0.03); margin-bottom:1rem; animation:fadeIn 0.5s;">
                    <p style="font-size:1.1rem; line-height:1.6; color:#333;">${m.text}</p>
                    <div style="margin-top:1rem; padding-top:1rem; border-top:1px solid #f5f5f5; font-size:0.85rem; color:#aaa; display:flex; justify-content:space-between;">
                        <span>مجهول</span>
                        <span dir="ltr">${new Date(m.date).toLocaleDateString('ar-EG')} ${new Date(m.date).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                </div>
            `).join('');
        }
    };

    // Initial Dashboard Setup (Shell)
    const link = `${window.location.origin}${window.location.pathname}#/u/${username}`;

    app.innerHTML = `
        <div style="width:100%; max-width:500px; margin-top:1rem;">
            <div style="text-align:center; margin-bottom:2rem;">
                <h2 style="font-weight:800; margin-bottom:0.5rem;">أهلاً ${username} 👋</h2>
                <p style="color:#666;">هذا هو رابطك الخاص، شاركه مع أصدقائك!</p>
            </div>

            <div class="link-display" onclick="copyLink('${link}')" style="background:#f5f5f5; border:2px dashed #ccc; padding:1.5rem; border-radius:16px; position:relative; overflow:hidden; cursor:pointer; transition:all 0.2s;">
                <div style="font-weight:bold; font-size:1.1rem; color:#333; direction:ltr; word-break:break-all;">mysite.com/#/u/${username}</div>
                <div style="font-size:0.8rem; color:#888; margin-top:0.5rem;">(اضغط للنسخ)</div>
            </div>
            
            <h3 style="margin: 2.5rem 0 1.5rem 0; font-weight:800; display:flex; align-items:center; justify-content:space-between;">
                <div style="display:flex; align-items:center; gap:0.5rem;">
                    الرسائل الواردة 
                    <span id="msg-count" style="background:black; color:white; min-width:24px; text-align:center; padding:0.2rem 0.6rem; border-radius:12px; font-size:0.9rem;">0</span>
                </div>
                <button onclick="forceRefresh('${username}')" style="background:none; border:none; cursor:pointer; color:#666; display:flex; align-items:center; gap:0.5rem; font-size:0.9rem;">
                    ${refreshIcon} تحديث
                </button>
            </h3>

            <div id="msgs-container" class="messages-list" style="display:flex; flex-direction:column; gap:0;">
                <!-- Messages injected here -->
            </div>

            <div style="margin-top:3rem; text-align:center;">
                <button onclick="logout()" style="color:#999; background:none; border:none; cursor:pointer; font-family:inherit; font-size:0.9rem;">
                    تسجيل الخروج من ${username}
                </button>
            </div>
        </div>
    `;

    // Initial render of messages
    renderMessages();

    // Start Polling (Check every 2 seconds for new messages from other tabs)
    window.dashboardInterval = setInterval(renderMessages, 2000);

    // Also listen for storage events (instant update)
    window.onstorage = (e) => {
        if (e.key === `msgs_${username}`) renderMessages();
    };

    // Expose refresh function specifically for this view
    window.forceRefresh = () => {
        renderMessages();
        alert('تم تحديث القائمة');
    };
}

function renderMessagePage(targetUser) {
    app.innerHTML = `
        <div class="icon-container">
            <div class="icon-circle">
                ${envelopeIcon}
            </div>
        </div>

        <div class="message-card">
            <div class="card-title" style="color:#666;">
                رسالة سرية إلى <span style="color:black; font-weight:800;">${targetUser}</span>
            </div>
            
            <div class="input-group">
                <textarea id="messageInput" placeholder="اكتب ما في خاطرك..."></textarea>
            </div>

            <button class="btn-primary" onclick="sendMessage('${targetUser}')">
                <span>إرسال</span>
                <span style="opacity:0.8;">${planeIcon}</span>
            </button>
            
            <div style="text-align:center; margin-top:2rem;">
                <a href="#" onclick="window.location.hash=''; return false;" style="color:#999; text-decoration:none; font-size:0.9rem; border-bottom:1px solid #ddd;">
                   هل تريد استقبال رسائل صارحني أيضاً؟
                </a>
            </div>
        </div>
    `;
}

// Actions
window.registerUser = function () {
    const input = document.getElementById('usernameInput');
    const val = input.value.trim();
    if (!val) return alert('الرجاء كتابة اسم مستعار');

    const userId = val.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_\u0600-\u06FF]/g, '');
    if (userId.length < 3) return alert('الاسم قصير جداً');

    localStorage.setItem('sadiq_username', userId);
    window.location.hash = '';
    renderHomePage();
}

window.logout = function () {
    if (confirm('هل أنت متأكد من تسجيل الخروج؟ ستفقد الوصول للرسائل إذا مسحت بيانات المتصفح.')) {
        localStorage.removeItem('sadiq_username');
        window.location.hash = '';
        renderHomePage();
    }
}

window.copyLink = function (text) {
    // Check if running locally
    if (window.location.protocol === 'file:') {
        alert('⚠️ تنبيه هام:\n\nأنت تشغل الموقع من ملف محلي (C:/...).\nهذا الرابط لن يعمل عند الأشخاص الآخرين.\n\nلتجربة الإرسال والاستلام: افتح نافذة جديدة (Tab) في نفس المتصفح والصق الرابط فيها.');
    }

    navigator.clipboard.writeText(text).then(() => {
        const el = document.querySelector('.link-display');
        if (el) {
            el.style.backgroundColor = '#e8f5e9';
            el.style.borderColor = '#4caf50';
            setTimeout(() => {
                el.style.backgroundColor = '#f5f5f5';
                el.style.borderColor = '#ccc';
            }, 500);
        }
        if (window.location.protocol !== 'file:') {
            alert('تم نسخ الرابط! شاركه الآن.');
        }
    }).catch(err => alert('تعذر النسخ تلقائياً، يرجى تحديد النص ونسخه يدوياً.'));
}

window.sendMessage = function (toUser) {
    const input = document.getElementById('messageInput');
    const msg = input.value.trim();

    if (!msg) return alert('الرجاء كتابة رسالة أولاً');

    const storeKey = `msgs_${toUser}`;
    const currentMsgs = JSON.parse(localStorage.getItem(storeKey) || '[]');

    currentMsgs.unshift({
        text: msg,
        date: new Date().toISOString()
    });

    localStorage.setItem(storeKey, JSON.stringify(currentMsgs));

    app.innerHTML = `
        <div style="text-align:center; padding: 2rem; animation: fadeIn 0.5s;">
            <div style="width:80px; height:80px; background:black; border-radius:50%; display:flex; align-items:center; justify-content:center; margin:0 auto 1.5rem auto;">
                 <svg viewBox="0 0 24 24" style="width:40px; fill:white;"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
            </div>
            <h2 style="font-weight:800; margin-bottom:1rem; font-size:1.8rem;">تم الإرسال!</h2>
            <p style="color:#666; margin-bottom:2rem; font-size:1.1rem;">وصلت رسالتك إلى ${toUser} بسرية تامة.</p>
            
            <button class="btn-primary" onclick="window.location.hash=''" style="background:white; color:black; border:2px solid black;">
                خلاص، ارجع للصفحة الرئيسية
            </button>
        </div>
    `;
}

// Start
init();
