// CONFIG
const firebaseConfig = {
    apiKey: "AIzaSyAOHjawrqZjB-1NNLXAZvwU_MJfBzzDjxY",
    authDomain: "lovechat-a2adf.firebaseapp.com",
    projectId: "lovechat-a2adf",
    storageBucket: "lovechat-a2adf.firebasestorage.app",
    messagingSenderId: "1069849521874",
    appId: "1:1069849521874:web:6254a28474d01246ab470b",
    measurementId: "G-4SCK3JY5S1"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.database();
const ONESIGNAL_APP_ID = "b67c6c46-d4c9-4b7c-96b5-bbb59826d958";
const ACCOUNTS = { "VanGiang": "19022004", "KhanhHuyen": "20112005" };
const AVATARS = {
    "VanGiang": "https://scontent.fsgn5-9.fna.fbcdn.net/v/t39.30808-1/602015427_1409768037445989_3191282544714332463_n.jpg?stp=dst-jpg_s200x200_tt6&_nc_cat=102&ccb=1-7&_nc_sid=e99d92&_nc_ohc=xRRrVgxju88Q7kNvwH_KGvE&_nc_oc=AdmWwlWs5n6SeSjRN3ydIvhE-HuXu_ZY1kEJ2Q_t0Aa4gFUUeV3pWbN25elCia78CXQ&_nc_zt=24&_nc_ht=scontent.fsgn5-9.fna&_nc_gid=sUfP_HwiITwwzh5Uir73yQ&oh=00_AfpY3WzQFWuZ3guKazwdMCwCOd3sfxYdbYhKhTmj34r4ew&oe=6969BFA6",
    "KhanhHuyen": "https://scontent.fsgn5-9.fna.fbcdn.net/v/t39.30808-1/572511509_1542269620439689_1988204354517392876_n.jpg?stp=dst-jpg_s200x200_tt6&_nc_cat=102&ccb=1-7&_nc_sid=1d2534&_nc_ohc=M54nYbwijDQQ7kNvwFvonfr&_nc_oc=AdlcOlTYxPmcfteT3hNC1HBNP-VDLA3YxuvpuZhfgr-iUXdJPJeNs7GqL9rYL7D8M1o&_nc_zt=24&_nc_ht=scontent.fsgn5-9.fna&_nc_gid=Q6xqzcovTOWeWOvYJYTuKw&oh=00_AfpUDrGfv5MOyLQunNi3UyV1yjISklvKnZnZP1ZFELy1_A&oe=6969CD98"
};

// --- GAME DATA CONFIG ---
const MISSIONS = [
    { id: 'm1', name: 'Chào buổi sáng', points: 5, type: 'easy' },
    { id: 'm2', name: 'Uống đủ 2L nước', points: 5, type: 'easy' },
    { id: 'm3', name: 'Chúc ngủ ngon', points: 5, type: 'easy' },
    { id: 'm4', name: 'Gửi ảnh Selfie', points: 15, type: 'medium' },
    { id: 'm5', name: 'Kể chuyện vui', points: 20, type: 'hard' }, // HARD: Cần duyệt
    { id: 'm6', name: 'Mua đồ ăn/uống', points: 40, type: 'hard' }, // HARD: Cần duyệt
    { id: 'm7', name: 'Massage 15p', points: 50, type: 'hard' }   // HARD: Cần duyệt
];

const VOUCHERS = [
    { id: 'v1', name: 'Xóa Giận', price: 500, icon: '😤' },
    { id: 'v2', name: 'Trà Sữa', price: 800, icon: '🧋' }, // 800
    { id: 'v3', name: 'Sai Vặt', price: 200, icon: '🥺' },
    { id: 'v4', name: 'Ngủ Nướng', price: 400, icon: '😴' },
    { id: 'v5', name: 'Ăn Gì Cũng Được', price: 1200, icon: '🍽️' }, // 1200
    { id: 'v6', name: 'Bảo Kê', price: 900, icon: '😎' } // 900
];

let currentUser = localStorage.getItem('loveUser');
let unreadCount = 0;
let isChatActive = false;
let selectedMsgId = null;
let selectedMsgText = "";
let typingTimeout;

// ONESIGNAL
window.OneSignalDeferred = window.OneSignalDeferred || [];
OneSignalDeferred.push(function(OneSignal) {
    OneSignal.init({ appId: ONESIGNAL_APP_ID, allowLocalhostAsSecureOrigin: true });
    OneSignal.User.PushSubscription.addEventListener("change", e => {
        const isOn = e.current.optedIn;
        document.getElementById('notifToggle').checked = isOn;
        if(isOn && currentUser) db.ref('users/'+currentUser+'/osID').set(OneSignal.User.PushSubscription.id);
    });
    setTimeout(() => { document.getElementById('notifToggle').checked = OneSignal.User.PushSubscription.optedIn; }, 1000);
});

function togglePush() {
    OneSignalDeferred.push(function(OneSignal) {
        if(document.getElementById('notifToggle').checked) OneSignal.User.PushSubscription.optIn();
        else OneSignal.User.PushSubscription.optOut();
    });
}

if (currentUser) { document.getElementById('loginScreen').style.display = 'none'; initApp(); }

function handleLogin() {
    const u = document.getElementById('username').value.trim();
    const p = document.getElementById('password').value.trim();
    if (ACCOUNTS[u] && ACCOUNTS[u] === p) {
        currentUser = u; localStorage.setItem('loveUser', u);
        document.getElementById('loginScreen').style.display = 'none';
        initApp(); confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
    } else { 
        document.getElementById('loginError').style.display = 'block'; 
        document.getElementById('password').value = '';
    }
}
function togglePassword(icon) {
    const input = document.getElementById('password');
    if(input.type === "password") { input.type = "text"; icon.classList.add('active'); icon.classList.replace('fa-eye', 'fa-eye-slash'); }
    else { input.type = "password"; icon.classList.remove('active'); icon.classList.replace('fa-eye-slash', 'fa-eye'); }
}
function logout() { 
    if(currentUser) db.ref('chatStatus/' + currentUser + '/active').set(false);
    localStorage.removeItem('loveUser'); 
    location.reload(); 
}

function initApp() {
    createHearts(); loadSettings(); loadEvents(); loadMemories(); loadChat(); loadStreak(); loadStoreData();
    
    // RESET ĐIỂM KHI KHỞI ĐỘNG (CHỈ CHẠY 1 LẦN NẾU CẦN - ĐÃ COMMENT LẠI ĐỂ TRÁNH RESET LIÊN TỤC)
    // db.ref('loveStore/points').set(0);
    
    setTimeout(() => {
        if(window.OneSignalDeferred) OneSignalDeferred.push(OS => {
            const id = OS.User.PushSubscription.id;
            if(id && currentUser) db.ref('users/'+currentUser+'/osID').set(id);
        });
    }, 3000);
}

// --- NEW LOVE STORE LOGIC (ADMIN MODE) ---
function loadStoreData() {
    document.getElementById('storeAvatar').style.backgroundImage = `url('${AVATARS[currentUser]}')`;
    const today = new Date().toDateString();
    
    // 1. Load Points
    db.ref('loveStore/points').on('value', s => {
        const points = s.val() || 0;
        document.getElementById('storePoints').innerText = points + " ❤️";
        
        const levels = [
            { name: "Mới Yêu", min: 0 }, { name: "Gắn Kết", min: 100 },
            { name: "Tri Kỷ", min: 500 }, { name: "Say Đắm", min: 1000 },
            { name: "Vợ Chồng Son", min: 2000 }
        ];
        let currentLvl = 0;
        for(let i=0; i<levels.length; i++) if(points >= levels[i].min) currentLvl = i;
        
        const nextLvlPoints = levels[currentLvl+1] ? levels[currentLvl+1].min : points;
        const prevLvlPoints = levels[currentLvl].min;
        const percent = Math.min(100, Math.max(0, ((points - prevLvlPoints) / (nextLvlPoints - prevLvlPoints)) * 100));
        
        document.getElementById('storeRank').innerText = `Level ${currentLvl+1}: ${levels[currentLvl].name}`;
        document.getElementById('storeProgressBar').style.width = percent + "%";
    });

    // 2. Render Missions
    db.ref(`loveStore/missions/${today}`).on('value', s => {
        const statusMap = s.val() || {};
        const list = document.getElementById('missionList');
        list.innerHTML = "";
        
        // --- PHẦN 1: NHIỆM VỤ CỦA KHANH HUYEN (HIỆN CHO CẢ 2 XEM) ---
        // Nhưng nút bấm chỉ hiện tùy vai trò
        
        if(currentUser === "KhanhHuyen") {
            // KhanhHuyen thấy list để làm
            MISSIONS.forEach(m => {
                const key = `${m.id}_KhanhHuyen`;
                const status = statusMap[key] || 'new';
                
                let btnHtml = "";
                if(status === 'new') {
                        if(m.type === 'hard') btnHtml = `<button class="mission-btn do" onclick="doMission('${m.id}', true)">Làm</button>`;
                        else btnHtml = `<button class="mission-btn do" onclick="doMission('${m.id}', false)">Xong</button>`;
                } else if (status === 'wait') {
                        btnHtml = `<button class="mission-btn wait"><i class="fas fa-clock"></i> Chờ duyệt</button>`;
                } else {
                        btnHtml = `<button class="mission-btn done"><i class="fas fa-check"></i> Đã xong</button>`;
                }

                list.innerHTML += `
                <div class="mission-item">
                    <div class="mission-info">
                        <span class="mission-name">${m.name}</span>
                        <span class="mission-points">+${m.points} Tim</span>
                    </div>
                    ${btnHtml}
                </div>`;
            });
        } else if (currentUser === "VanGiang") {
            // VanGiang thấy list của vợ để duyệt
            let pendingCount = 0;
            
            MISSIONS.forEach(m => {
                const key = `${m.id}_KhanhHuyen`;
                const status = statusMap[key] || 'new';
                
                let btnHtml = "";
                let itemStyle = "";
                
                if(status === 'wait') {
                    // Cần duyệt gấp
                    btnHtml = `<button class="mission-btn approve" onclick="approveMission('${m.id}', 'KhanhHuyen', ${m.points})">Duyệt ngay ✅</button>`;
                    itemStyle = "background:#fff8e1; border-left:4px solid #ff9f43;";
                    pendingCount++;
                } else if (status === 'done') {
                    btnHtml = `<span style="color:#2ed573; font-size:0.8rem;"><i class="fas fa-check-circle"></i> Đã duyệt</span>`;
                } else {
                    btnHtml = `<span style="color:#ccc; font-size:0.8rem;">Chưa làm</span>`;
                }

                // Đưa nhiệm vụ cần duyệt lên đầu
                const html = `
                <div class="mission-item" style="${itemStyle}">
                    <div class="mission-info">
                        <span class="mission-name">${m.name}</span>
                        <span class="mission-points">${status === 'wait' ? '⚠️ Vợ báo cáo hoàn thành' : '+' + m.points + ' Tim'}</span>
                    </div>
                    ${btnHtml}
                </div>`;
                
                if(status === 'wait') list.innerHTML = html + list.innerHTML;
                else list.innerHTML += html;
            });
            
            if(pendingCount > 0) {
                    // Thêm header thông báo
                    list.innerHTML = `<div style="padding:10px; color:#ff9f43; font-weight:bold; background:#fff3e0; margin-bottom:10px; border-radius:10px;">⚡ Có ${pendingCount} nhiệm vụ cần anh duyệt!</div>` + list.innerHTML;
            }
        }
    });

    // 3. Render Vouchers
    const vList = document.getElementById('voucherList');
    vList.innerHTML = "";
    VOUCHERS.forEach(v => {
        vList.innerHTML += `
        <div class="voucher-card" onclick="buyVoucher('${v.name}', ${v.price})">
            <div class="voucher-icon">${v.icon}</div>
            <div class="voucher-name">${v.name}</div>
            <div class="voucher-price">${v.price} ❤️</div>
        </div>`;
    });
}

// --- HÀM THỰC HIỆN NHIỆM VỤ (User: KhanhHuyen) ---
function doMission(mId, isHard) {
    const today = new Date().toDateString();
    const mission = MISSIONS.find(m => m.id === mId);
    
    if(isHard) {
            // Nếu khó -> Chờ duyệt
            db.ref(`loveStore/missions/${today}/${mId}_${currentUser}`).set('wait');
            alert("Đã gửi báo cáo! Chờ chồng yêu vào duyệt nhé 😘");
            db.ref('messages').push({ sender: 'Hệ thống', text: `📝 ${currentUser} báo cáo hoàn thành: [ ${mission.name} ]. Vào duyệt ngay!`, ts: Date.now() });
    } else {
            // Nếu dễ -> Ăn điểm luôn
            db.ref(`loveStore/missions/${today}/${mId}_${currentUser}`).set('done');
            db.ref('loveStore/points').transaction(current => (current || 0) + mission.points);
            confetti({ particleCount: 50, origin: { y: 0.7 } });
    }
}

// --- HÀM DUYỆT NHIỆM VỤ (Admin: VanGiang) ---
function approveMission(mId, partnerUser, points) {
    const today = new Date().toDateString();
    if(confirm("Xác nhận duyệt nhiệm vụ này cho vợ?")) {
        db.ref(`loveStore/missions/${today}/${mId}_${partnerUser}`).set('done');
        db.ref('loveStore/points').transaction(current => (current || 0) + points);
        alert("Đã duyệt! +Điểm cho vợ yêu ❤️");
        db.ref('messages').push({ sender: 'Hệ thống', text: `✅ Nhiệm vụ đã được duyệt! Cộng ${points} tim ❤️`, ts: Date.now() });
    }
}

function buyVoucher(name, price) {
    // Chỉ KhanhHuyen mới được mua (hoặc cả 2 tùy bạn, ở đây để cả 2)
    db.ref('loveStore/points').once('value', s => {
        const cur = s.val() || 0;
        if(cur >= price) {
            if(confirm(`Đổi voucher "${name}" với giá ${price} Tim?`)) {
                db.ref('loveStore/points').set(cur - price);
                alert(`Đổi thành công! Chụp màn hình lại nhé voucher: ${name}`);
                db.ref('messages').push({ sender: 'Shop Tình Yêu', text: `🎁 ${currentUser} đã đổi Voucher: [ ${name} ]`, ts: Date.now() });
                confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
            }
        } else {
            alert("Không đủ Tim rồi! Cày thêm nhiệm vụ đi bbi.");
        }
    });
}

// --- STREAK & FEATURES ---
function loadStreak() {
    db.ref('streak').on('value', s => {
        const data = s.val() || { count: 0, lastDate: '' };
        document.getElementById('streakNum').innerText = data.count;
        const today = new Date().toDateString();
        const btn = document.getElementById('btnCheckin');
        if (data.lastDate === today) {
            btn.classList.add('disabled'); btn.innerText = "Đã điểm danh hôm nay ✅"; btn.disabled = true;
        } else {
            btn.classList.remove('disabled'); btn.innerText = "Điểm danh ngay 🔥"; btn.disabled = false;
        }
    });
}
function doCheckIn() {
    const today = new Date().toDateString();
    db.ref('streak').once('value').then(s => {
        let data = s.val() || { count: 0, lastDate: '' };
        if (data.lastDate !== today) {
            data.count++; data.lastDate = today;
            db.ref('streak').set(data);
            confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
            db.ref('messages').push({ sender: currentUser, text: `🔥 Đã điểm danh! Streak: ${data.count} ngày`, ts: Date.now() });
        }
    });
}
function setAppBadge(count) { if ('setAppBadge' in navigator) navigator.setAppBadge(count).catch(e=>{}); }
function clearAppBadge() { if ('clearAppBadge' in navigator) navigator.clearAppBadge().catch(e=>{}); }

function switchTab(tab, el) {
    if (tab === 'chat') {
        enterChatMode();
    } else {
        document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
        document.getElementById('tab-'+tab).classList.add('active');
        document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
        if(el) el.classList.add('active');
    }
}

function enterChatMode() {
    isChatActive = true; unreadCount = 0;
    document.getElementById('chat-badge').style.display = 'none';
    clearAppBadge();
    document.getElementById('tab-chat').classList.add('active');
    document.querySelector('.bottom-nav').classList.add('hidden');
    
    db.ref('chatStatus/' + currentUser + '/active').set(true);
    db.ref('chatStatus/' + currentUser + '/active').onDisconnect().set(false);

    const otherUser = (currentUser === "VanGiang") ? "KhanhHuyen" : "VanGiang";
    const otherName = (currentUser === "VanGiang") ? "Vợ Yêu 🎀" : "Chồng Yêu 🐻";
    document.getElementById('chatHeaderName').innerText = otherName;
    document.getElementById('chatHeaderAvatar').style.backgroundImage = `url('${AVATARS[otherUser]}')`;
    setTimeout(() => document.getElementById('messageList').scrollTop = document.getElementById('messageList').scrollHeight, 100);
}

function exitChatMode() {
    isChatActive = false;
    db.ref('chatStatus/' + currentUser + '/active').set(false);
    document.getElementById('tab-chat').classList.remove('active');
    document.querySelector('.bottom-nav').classList.remove('hidden');
    switchTab('home', document.querySelector('.nav-item')); 
}

function handleTyping() {
    const receiver = (currentUser === "VanGiang") ? "KhanhHuyen" : "VanGiang";
    db.ref('chatStatus/' + currentUser + '/typing').set(true);
    clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => {
        db.ref('chatStatus/' + currentUser + '/typing').set(false);
    }, 2000);
}

function formatTime(ts) {
    const d = new Date(ts);
    return d.getHours().toString().padStart(2, '0') + ':' + d.getMinutes().toString().padStart(2, '0');
}

function loadChat() {
    const msgList = document.getElementById('messageList');
    const receiver = (currentUser === "VanGiang") ? "KhanhHuyen" : "VanGiang";

    db.ref('chatStatus/' + receiver + '/active').on('value', snapshot => {
        const isOnline = snapshot.val();
        const statusEl = document.getElementById('chatHeaderStatus');
        if(statusEl) {
            if(isOnline) {
                statusEl.innerHTML = '<i class="fas fa-circle" style="font-size:6px;"></i> Đang hoạt động';
                statusEl.style.color = '#2ed573';
                document.querySelectorAll('.seen-icon').forEach(icon => icon.classList.add('active'));
            } else {
                statusEl.innerHTML = '<i class="far fa-circle" style="font-size:6px;"></i> Ngoại tuyến';
                statusEl.style.color = '#ccc';
            }
        }
    });

    db.ref('chatStatus/' + receiver + '/typing').on('value', s => {
        document.getElementById('typingIndicator').style.display = s.val() ? 'flex' : 'none';
        if(s.val()) msgList.scrollTop = msgList.scrollHeight;
    });

    db.ref('messages').off();
    db.ref('messages').limitToLast(50).on('child_added', snapshot => {
        const data = snapshot.val();
        const isMine = data.sender === currentUser;

        if (!isMine && !isChatActive) {
            unreadCount++;
            const badge = document.getElementById('chat-badge');
            badge.style.display = 'flex';
            badge.innerText = unreadCount > 9 ? '9+' : unreadCount;
            setAppBadge(unreadCount);
            // ĐÃ XÓA ÂM THANH Ở ĐÂY
            if(navigator.vibrate) navigator.vibrate([200]);
        }

        const row = document.createElement('div');
        row.className = `msg-row ${isMine ? 'mine' : 'theirs'}`;
        row.setAttribute('data-id', snapshot.key);

        if(!isMine) {
            const avatar = document.createElement('div');
            avatar.className = 'avatar';
            avatar.style.backgroundImage = `url('${AVATARS[data.sender]}')`;
            row.appendChild(avatar);
        }

        const bubble = document.createElement('div');
        bubble.className = `msg ${isMine ? 'mine' : 'theirs'}`;
        
        let contentHtml = '';
        if (data.image) {
            contentHtml = `<img src="${data.image}" style="max-width: 200px; border-radius: 10px; cursor: pointer;" onclick="viewImage(this.src)">`;
        } else {
            contentHtml = `<span class="msg-content">${data.text}</span>`;
            if(data.edited) contentHtml += '<span style="font-size:0.7rem; font-style:italic; opacity:0.6; display:block; text-align:right;">(đã sửa)</span>';
        }

        if (data.type === 'buzz' && !isMine) {
            if(navigator.vibrate) navigator.vibrate([500, 200, 500]);
            bubble.style.animation = "shake 0.5s ease-in-out"; 
        }

        let timeStr = formatTime(data.ts);
        let statusIcon = isMine ? '<i class="fas fa-check-circle seen-icon"></i>' : '';
        
        bubble.innerHTML = `${contentHtml}<div class="msg-footer"><span class="msg-time">${timeStr}</span>${statusIcon}</div>`;
        
        if(isMine) {
            let timer;
            bubble.addEventListener('touchstart', () => timer = setTimeout(() => openOptModal(snapshot.key, data.text), 600));
            bubble.addEventListener('touchend', () => clearTimeout(timer));
            bubble.addEventListener('contextmenu', (e) => { e.preventDefault(); openOptModal(snapshot.key, data.text); });
        }

        row.appendChild(bubble);
        msgList.appendChild(row);
        if(isChatActive) msgList.scrollTop = msgList.scrollHeight;
        
        db.ref('chatStatus/' + receiver + '/active').once('value', s => { 
            if(s.val()) row.querySelector('.seen-icon')?.classList.add('active'); 
        });
    });

    db.ref('messages').on('child_removed', s => {
        const el = document.querySelector(`[data-id="${s.key}"]`);
        if(el) el.remove();
    });
    db.ref('messages').on('child_changed', s => {
        const el = document.querySelector(`[data-id="${s.key}"] .msg-content`);
        if(el) el.innerText = s.val().text + " (đã sửa)";
    });
}

// --- EXTRAS ---
function viewImage(src) {
    document.getElementById('imgViewerContent').src = src;
    document.getElementById('imgViewer').style.display = 'flex';
}

function togglePlusMenu() {
    document.getElementById('plusMenu').classList.toggle('show');
}

document.addEventListener('click', function(e) {
    const menu = document.getElementById('plusMenu');
    const btn = document.querySelector('.fa-plus-circle');
    if (menu && !menu.contains(e.target) && e.target !== btn) {
        menu.classList.remove('show');
    }
});

// OẲN TÙ XÌ LOGIC
function openRPSModal() {
    togglePlusMenu();
    document.getElementById('rpsModal').style.display = 'flex';
}

function submitRPS(choice) {
    document.getElementById('rpsModal').style.display = 'none';
    db.ref('currentRPS').once('value').then(snapshot => {
        const gameData = snapshot.val();
        
        if (!gameData) {
            db.ref('currentRPS').set({ player1: currentUser, choice1: choice });
            db.ref('messages').push({ sender: currentUser, text: "👊 Đã ra đòn bí mật! Đến lượt bạn.", ts: Date.now() });
            sendPushNotification("👊 Người ấy đã ra đòn Oẳn Tù Xì! Đến lượt bạn.");
        } else {
            if (gameData.player1 === currentUser) { alert("Bạn đã chọn rồi!"); return; }
            const p1 = gameData.choice1;
            const p2 = choice;
            let resultText = "";
            
            if (p1 === p2) resultText = "Hòa rồi! 🤝";
            else if ((p1 === 'rock' && p2 === 'scissors') || (p1 === 'paper' && p2 === 'rock') || (p1 === 'scissors' && p2 === 'paper')) {
                resultText = `${gameData.player1} thắng! 🎉 (${getIcon(p1)} > ${getIcon(p2)})`;
            } else {
                resultText = `${currentUser} thắng! 🎉 (${getIcon(p2)} > ${getIcon(p1)})`;
            }

            db.ref('messages').push({ sender: 'Hệ thống', text: `Kết quả Oẳn Tù Xì:\n${gameData.player1}: ${getIcon(p1)}\n${currentUser}: ${getIcon(p2)}\n\n👉 ${resultText}`, ts: Date.now() });
            db.ref('currentRPS').remove();
        }
    });
}
function getIcon(c) { if(c==='rock') return '👊'; if(c==='paper') return '✋'; if(c==='scissors') return '✌️'; return ''; }

function handleDice() {
    db.ref('messages').push({ sender: currentUser, text: `🎲 Đã tung được: ${Math.floor(Math.random()*6)+1} điểm!`, ts: Date.now() });
    togglePlusMenu();
}
function handleFood() {
    const f = ["Phở bò 🍜", "Bún chả 🥓", "Cơm tấm 🍛", "Pizza 🍕", "Lẩu 🥘", "Sushi 🍣", "Gà rán 🍗", "Trà sữa 🧋"];
    db.ref('messages').push({ sender: currentUser, text: `❓ Ăn gì nhỉ? Chốt: ${f[Math.floor(Math.random()*f.length)]}`, ts: Date.now() });
    togglePlusMenu();
}

function handleImage(input) {
    const file = input.files[0];
    if (!file) return;

    // Tạo Canvas để nén ảnh
    const reader = new FileReader();
    reader.onload = function(event) {
    const img = new Image();
    img.onload = function() {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // Resize ảnh nếu quá lớn (Max width 800px)
        const maxWidth = 800;
        let width = img.width;
        let height = img.height;
        
        if (width > maxWidth) {
            height *= maxWidth / width;
            width = maxWidth;
        }
        
        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0, width, height);
        
        // Nén chất lượng xuống 0.7 (70%)
        const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
        
        db.ref('messages').push({ 
            sender: currentUser, 
            image: dataUrl, 
            text: "📷 Đã gửi ảnh", 
            ts: Date.now() 
        });
        showToast("Đã gửi ảnh!", "success");
    }
    img.src = event.target.result;
    }
    reader.readAsDataURL(file);
    togglePlusMenu();
}

function sendMessage() {
    const input = document.getElementById('msgInput');
    const text = input.value.trim();
    if(text) {
        db.ref('messages').push({ sender: currentUser, text: text, ts: Date.now() });
        sendPushNotification(text);
        input.value = "";
        db.ref('chatStatus/' + currentUser + '/typing').set(false);
    }
}

function sendPushNotification(msg) {
    const receiver = (currentUser === "VanGiang") ? "KhanhHuyen" : "VanGiang";
    db.ref('users/'+receiver+'/osID').once('value').then(snap => {
        if(snap.val()) {
            fetch('https://corsproxy.io/?https://onesignal.com/api/v1/notifications', {
                method: 'POST',
                headers: { 'Authorization': 'Basic os_v2_app_llpp6pn2pzbpzp4n3jbfl5fugz6ktdlgva4u3b4emsco43ppedm6gszlewac7k2hs5444emiotimffdvisjpegwl3dvew3jladnecri', 'content-type': 'application/json' },
                body: JSON.stringify({
                    app_id: ONESIGNAL_APP_ID, include_player_ids: [snap.val()],
                    headings: {"en": "Tin nhắn mới 💌"}, contents: {"en": msg}, url: window.location.href
                })
            });
        }
    });
}

function selectMood(m) {
    sendMessage(); db.ref('messages').push({ sender: currentUser, text: `[Cảm xúc] Đang thấy ${m}`, ts: Date.now() });
    alert("Đã gửi cảm xúc!");
}

// --- BASIC UTILS ---
function loadSettings() {
    db.ref('settings/startDate').on('value', s => {
        if(s.val()) {
            const d = new Date(s.val());
            const diff = Math.floor((new Date() - d) / 86400000);
            document.getElementById('daysCount').innerText = diff + " Ngày";
            const day = d.getDate().toString().padStart(2, '0');
            const month = (d.getMonth() + 1).toString().padStart(2, '0');
            const year = d.getFullYear();
            document.getElementById('startDateDisplay').innerText = `Từ ngày: ${day}/${month}/${year}`;
        } else {
            const today = new Date().toISOString().split('T')[0];
            db.ref('settings/startDate').set(today);
        }
    });
}
function saveSettings() { db.ref('settings/startDate').set(document.getElementById('settingStartDate').value); alert("Lưu thành công!"); }

function loadEvents() {
    db.ref('events').on('value', s => {
        const list = document.getElementById('eventList'); list.innerHTML = "";
        const today = new Date().toISOString().split('T')[0];
        let evts = [];
        evts.push({ name: "Tết Dương Lịch 🎉", date: `${new Date().getFullYear()}-01-01` });
        evts.push({ name: "Valentine 💝", date: `${new Date().getFullYear()}-02-14` });
        evts.push({ name: "Sinh nhật Giang 🎂", date: `${new Date().getFullYear()}-02-19` });
        evts.push({ name: "Sinh nhật Huyền 🎂", date: `${new Date().getFullYear()}-11-20` });
        s.forEach(c => evts.push(c.val()));
        evts.sort((a, b) => a.date.localeCompare(b.date));
        evts.forEach(evt => {
            const d = Math.ceil((new Date(evt.date) - new Date())/86400000);
            if(evt.date >= today && list.children.length < 5) {
                list.innerHTML += `<div style="display:flex; justify-content:space-between; padding:10px 0; border-bottom:1px solid #eee;"><span>${evt.name}</span><b style="color:var(--primary)">Còn ${d} ngày</b></div>`;
            }
        });
    });
}
function saveEvent() { db.ref('events').push({ name: document.getElementById('evtName').value, date: document.getElementById('evtDate').value }); document.getElementById('eventModal').style.display='none'; }

function loadMemories() {
    db.ref('memories').on('value', s => {
        const list = document.getElementById('memoryList'); list.innerHTML = "";
        let arr = [];
        s.forEach(c => arr.push(c.val()));
        arr.reverse().forEach(m => {
            list.innerHTML += `<div class="card" style="border-left:5px solid var(--primary)"><b>${m.title}</b><br><small>${m.date}</small><p>${m.content}</p></div>`;
        });
    });
}
function saveMemory() { db.ref('memories').push({ title: document.getElementById('memTitle').value, date: document.getElementById('memDate').value, content: document.getElementById('memContent').value }); document.getElementById('memoryModal').style.display='none'; }

function createHearts() {
    const c = document.getElementById('bgHearts');
    c.innerHTML = ''; 
    for(let i=0; i<30; i++) {
        const h = document.createElement('div'); h.className='bg-heart';
        h.style.left = Math.random()*100+'vw';
        h.style.animationDelay = Math.random()*5+'s';
        h.style.animationDuration = (Math.random()*10+5)+'s';
        let scale = Math.random() * 0.8 + 0.5;
        h.style.transform = `scale(${scale}) rotate(45deg)`;
        c.appendChild(h);
    }
}

function openOptModal(id, txt) { selectedMsgId=id; selectedMsgText=txt; document.getElementById('optOverlay').style.display='block'; setTimeout(()=>document.getElementById('optModal').classList.add('show'),10); }
function closeOptModal() { document.getElementById('optModal').classList.remove('show'); setTimeout(()=>document.getElementById('optOverlay').style.display='none',300); }
function triggerDelete() { if(confirm('Xóa nha?')) db.ref('messages/'+selectedMsgId).remove(); closeOptModal(); }
function triggerEdit() { const t = prompt('Sửa thành:', selectedMsgText); if(t) db.ref('messages/'+selectedMsgId).update({text:t, edited:true}); closeOptModal(); }

window.addEventListener('beforeunload', () => { if(currentUser) db.ref('chatStatus/' + currentUser + '/active').set(false); });