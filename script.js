// 科技感下班倒计时系统

// 获取所有需要的元素
const currentTimeElement = document.getElementById('currentTime');
const hoursElement = document.getElementById('hours');
const minutesElement = document.getElementById('minutes');
const secondsElement = document.getElementById('seconds');
const statusElement = document.querySelector('.status-text');
const statusIcon = document.querySelector('.status-icon');
const progressFillElement = document.getElementById('progressFill');
const progressTextElement = document.getElementById('progressText');
const startTimeInput = document.getElementById('startTime');
const endTimeInput = document.getElementById('endTime');

// 升级系统元素
const playerLevelElement = document.getElementById('playerLevel');
const currentExpElement = document.getElementById('currentExp');
const maxExpElement = document.getElementById('maxExp');
const expFillElement = document.getElementById('expFill');
const coinsElement = document.getElementById('coins');
const gemsElement = document.getElementById('gems');

// 升级系统数据
let gameData = {
    level: 1,
    exp: 0,
    maxExp: 100,
    coins: 0,
    gems: 0,
    upgrades: {
        fishSpeed: 0,
        coinBoost: 0,
        fishVariety: 0,
        autoFish: 0,
        timeBonus: 0,
        luckBoost: 0
    },
    lastSaveTime: Date.now(),
    totalWorkTime: 0,
    fishCaught: 0
};

// 升级配置
const upgradeConfig = {
    fishSpeed: {
        baseCost: 100,
        maxLevel: 10,
        costMultiplier: 1.5,
        effect: (level) => 1 + level * 0.2 // 每级增加20%鱼速
    },
    coinBoost: {
        baseCost: 200,
        maxLevel: 15,
        costMultiplier: 1.8,
        effect: (level) => 1 + level * 0.5 // 每级增加50%摸鱼币获得
    },
    fishVariety: {
        baseCost: 500,
        maxLevel: 5,
        costMultiplier: 2.0,
        effect: (level) => level // 解锁鱼的种类数量
    },
    autoFish: {
        baseCost: 1000,
        maxLevel: 10,
        costMultiplier: 2.5,
        effect: (level) => level * 0.1 // 每级每秒自动获得0.1倍摸鱼币
    },
    timeBonus: {
        baseCost: 1500,
        maxLevel: 8,
        costMultiplier: 2.2,
        effect: (level) => 1 + level * 0.3 // 每级增加30%时间奖励
    },
    luckBoost: {
        baseCost: 2000,
        maxLevel: 6,
        costMultiplier: 3.0,
        effect: (level) => level * 0.1 // 每级增加10%幸运几率
    }
};

// 默认工作时间设置
let workStartTime = '09:00';
let workEndTime = '18:00';

// 主题系统
let currentTheme = 'tech';
const themes = {
    tech: {
        name: '科技风格',
        icon: '🤖',
        statusIcons: {
            working: '🤖',
            almostDone: '⚡',
            break: '🌙',
            weekend: '🌴',
            finished: '🎉'
        },
        statusMessages: {
            beforeWork: '系统待机中 - 等待工作时间启动',
            working: '工作模式激活 - 正在处理任务',
            almostDone: '任务即将完成 - 系统准备关闭',
            lastHour: '最终倒计时 - 能量即将耗尽',
            finished: '任务完成 - 系统已解锁',
            weekend: '系统休眠模式 - 享受离线时间'
        }
    },
    fresh: {
        name: '小清新风格',
        icon: '🌸',
        statusIcons: {
            working: '🌱',
            almostDone: '🌻',
            break: '☁️',
            weekend: '🌳',
            finished: '🌈'
        },
        statusMessages: {
            beforeWork: '清晨时光 - 享受美好的开始',
            working: '努力耕耘 - 收获美好未来',
            almostDone: '即将绽放 - 坚持就是胜利',
            lastHour: '最后冲刺 - 美好即将到来',
            finished: '下班啦 - 享受美好时光',
            weekend: '休息时光 - 拥抱自然美好'
        }
    },
    minimal: {
        name: '极简风格',
        icon: '⚪',
        statusIcons: {
            working: '●',
            almostDone: '◐',
            break: '○',
            weekend: '◯',
            finished: '◉'
        },
        statusMessages: {
            beforeWork: '待机状态',
            working: '工作中',
            almostDone: '即将完成',
            lastHour: '最后一小时',
            finished: '工作完成',
            weekend: '休息日'
        }
    },
    dark: {
        name: '深色风格',
        icon: '🌙',
        statusIcons: {
            working: '🌑',
            almostDone: '🌓',
            break: '🌔',
            weekend: '🌕',
            finished: '✨'
        },
        statusMessages: {
            beforeWork: '夜幕降临 - 准备开始工作',
            working: '暗夜模式 - 专注工作中',
            almostDone: '曙光将至 - 即将完成',
            lastHour: '黎明前夕 - 最后坚持',
            finished: '星光璀璨 - 工作完成',
            weekend: '月夜宁静 - 享受休息'
        }
    },
    neon: {
        name: '霓虹风格',
        icon: '🌈',
        statusIcons: {
            working: '⚡',
            almostDone: '🔥',
            break: '💫',
            weekend: '🎆',
            finished: '🎊'
        },
        statusMessages: {
            beforeWork: '霓虹初现 - 准备点亮工作',
            working: '电光火石 - 高效运转中',
            almostDone: '光芒万丈 - 即将达成',
            lastHour: '最强光束 - 全力冲刺',
            finished: '璀璨绽放 - 完美收官',
            weekend: '彩虹时光 - 尽情享受'
        }
    }
};

// 科技感状态图标 (向后兼容)
const statusIcons = themes.tech.statusIcons;

// 科技感状态消息 (向后兼容)
const statusMessages = themes.tech.statusMessages;

// 加载保存的设置
function loadSettings() {
    const savedStartTime = localStorage.getItem('workStartTime');
    const savedEndTime = localStorage.getItem('workEndTime');
    
    if (savedStartTime) {
        workStartTime = savedStartTime;
        startTimeInput.value = savedStartTime;
    }
    
    if (savedEndTime) {
        workEndTime = savedEndTime;
        endTimeInput.value = savedEndTime;
    }
}

// 保存设置 - 增加科技感反馈
function saveSettings() {
    workStartTime = startTimeInput.value;
    workEndTime = endTimeInput.value;
    
    localStorage.setItem('workStartTime', workStartTime);
    localStorage.setItem('workEndTime', workEndTime);
    
    // 科技感保存反馈
    const button = event.target;
    const originalHTML = button.innerHTML;
    
    button.innerHTML = `
        <span class="button-text">配置已保存 ✓</span>
        <span class="button-subtext">CONFIG SAVED</span>
        <div class="button-glow"></div>
    `;
    button.style.background = 'rgba(0, 255, 0, 0.2)';
    button.style.borderColor = 'var(--neon-green)';
    button.style.color = 'var(--neon-green)';
    
    // 添加闪烁效果
    button.style.animation = 'flash 0.3s ease-in-out 3';
    
    setTimeout(() => {
        button.innerHTML = originalHTML;
        button.style.background = '';
        button.style.borderColor = '';
        button.style.color = '';
        button.style.animation = '';
    }, 2000);
}

// 添加闪烁动画
const style = document.createElement('style');
style.textContent = `
    @keyframes flash {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.5; }
    }
`;
document.head.appendChild(style);

// 格式化时间显示 - 科技感格式
function formatTime(date) {
    const options = {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    };
    
    const timeString = date.toLocaleString('zh-CN', options);
    return timeString.replace(/\//g, '-'); // 使用连字符更科技感
}

// 获取今天的工作开始和结束时间
function getTodayWorkTimes() {
    const now = new Date();
    const today = now.toDateString();
    
    const startTime = new Date(`${today} ${workStartTime}`);
    const endTime = new Date(`${today} ${workEndTime}`);
    
    return { startTime, endTime };
}

// 数字翻转效果
function animateNumber(element, newValue) {
    const currentValue = element.textContent;
    if (currentValue !== newValue) {
        element.style.transform = 'rotateX(90deg)';
        setTimeout(() => {
            element.textContent = newValue;
            element.style.transform = 'rotateX(0deg)';
        }, 150);
    }
}

// 更新状态信息
function updateStatus(type, customMessage = null) {
    statusIcon.textContent = statusIcons[type] || statusIcons.working;
    statusElement.textContent = customMessage || statusMessages[type] || statusMessages.working;
    
    // 添加状态变化动画
    statusElement.style.animation = 'none';
    statusElement.offsetHeight; // 强制重排
    statusElement.style.animation = 'statusUpdate 0.5s ease-in-out';
}

// 添加状态更新动画
const statusStyle = document.createElement('style');
statusStyle.textContent = `
    @keyframes statusUpdate {
        0% { opacity: 0; transform: translateY(10px); }
        100% { opacity: 1; transform: translateY(0); }
    }
`;
document.head.appendChild(statusStyle);

// 更新倒计时 - 增强版
function updateCountdown() {
    const now = new Date();
    const { startTime, endTime } = getTodayWorkTimes();
    
    // 更新当前时间
    currentTimeElement.textContent = formatTime(now);
    
    // 判断当前状态
    if (now < startTime) {
        // 还没到上班时间
        const timeUntilWork = startTime - now;
        const hours = Math.floor(timeUntilWork / (1000 * 60 * 60));
        const minutes = Math.floor((timeUntilWork % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((timeUntilWork % (1000 * 60)) / 1000);
        
        animateNumber(hoursElement, hours.toString().padStart(2, '0'));
        animateNumber(minutesElement, minutes.toString().padStart(2, '0'));
        animateNumber(secondsElement, seconds.toString().padStart(2, '0'));
        
        updateStatus('break', statusMessages.beforeWork);
        progressFillElement.style.width = '0%';
        progressTextElement.textContent = '0%';
        
        document.body.classList.remove('off-work');
        
    } else if (now >= startTime && now < endTime) {
        // 工作时间内
        const timeUntilEnd = endTime - now;
        const hours = Math.floor(timeUntilEnd / (1000 * 60 * 60));
        const minutes = Math.floor((timeUntilEnd % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((timeUntilEnd % (1000 * 60)) / 1000);
        
        animateNumber(hoursElement, hours.toString().padStart(2, '0'));
        animateNumber(minutesElement, minutes.toString().padStart(2, '0'));
        animateNumber(secondsElement, seconds.toString().padStart(2, '0'));
        
        // 计算工作进度
        const totalWorkTime = endTime - startTime;
        const workedTime = now - startTime;
        const progress = Math.min((workedTime / totalWorkTime) * 100, 100);
        
        progressFillElement.style.width = `${progress}%`;
        progressTextElement.textContent = `${progress.toFixed(1)}%`;
        
        // 根据剩余时间显示不同的状态信息
        if (hours === 0 && minutes <= 10) {
            updateStatus('almostDone', '系统即将解锁 - 最后冲刺');
            // 添加紧急闪烁效果
            document.querySelector('.countdown-display').style.animation = 'urgentBlink 0.5s infinite';
        } else if (hours === 0 && minutes <= 30) {
            updateStatus('almostDone', statusMessages.almostDone);
        } else if (hours <= 1) {
            updateStatus('working', statusMessages.lastHour);
        } else {
            updateStatus('working', statusMessages.working);
            document.querySelector('.countdown-display').style.animation = '';
        }
        
        document.body.classList.remove('off-work');
        
    } else {
        // 已经下班了
        animateNumber(hoursElement, '00');
        animateNumber(minutesElement, '00');
        animateNumber(secondsElement, '00');
        
        updateStatus('finished', statusMessages.finished);
        progressFillElement.style.width = '100%';
        progressTextElement.textContent = '100%';
        
        document.body.classList.add('off-work');
        
        // 庆祝效果
        triggerCelebration();
    }
}

// 庆祝效果
function triggerCelebration() {
    const container = document.querySelector('.container');
    if (!container.classList.contains('celebration')) {
        container.classList.add('celebration');
        
        // 创建烟花效果
        createFireworks();
        
        setTimeout(() => {
            container.classList.remove('celebration');
        }, 1000);
    }
}

// 创建烟花效果
function createFireworks() {
    for (let i = 0; i < 5; i++) {
        setTimeout(() => {
            const firework = document.createElement('div');
            firework.className = 'firework';
            firework.style.cssText = `
                position: fixed;
                width: 4px;
                height: 4px;
                background: var(--neon-blue);
                border-radius: 50%;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                z-index: 1000;
                box-shadow: 0 0 20px var(--neon-blue);
                animation: fireworkExplosion 1s ease-out forwards;
            `;
            
            document.body.appendChild(firework);
            
            setTimeout(() => {
                firework.remove();
            }, 1000);
        }, i * 200);
    }
}

// 添加烟花动画
const fireworkStyle = document.createElement('style');
fireworkStyle.textContent = `
    @keyframes fireworkExplosion {
        0% {
            transform: scale(0);
            opacity: 1;
        }
        50% {
            transform: scale(20);
            opacity: 0.8;
        }
        100% {
            transform: scale(40);
            opacity: 0;
        }
    }
    
    @keyframes urgentBlink {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.7; }
    }
`;
document.head.appendChild(fireworkStyle);

// 检查是否是工作日
function isWorkDay() {
    const today = new Date().getDay();
    return today >= 1 && today <= 5; // 周一到周五
}

// 添加科技感转场效果
function addTransitionEffects() {
    // 为数字添加翻转效果
    const numbers = document.querySelectorAll('.neon-number');
    numbers.forEach(number => {
        number.style.transition = 'transform 0.3s ease, text-shadow 0.3s ease';
    });
    
    // 为进度条添加脉冲效果
    const progressFill = document.getElementById('progressFill');
    if (progressFill) {
        progressFill.style.transition = 'width 0.5s ease, box-shadow 0.3s ease';
    }
}

// 键盘快捷键增强
function setupKeyboardShortcuts() {
    document.addEventListener('keydown', function(event) {
        // 在输入框中不响应快捷键
        if (event.target.tagName === 'INPUT') return;
        
        switch(event.key.toLowerCase()) {
            case '1':
                applyTheme('tech');
                showNotification('切换到科技风格', 'TECH STYLE ACTIVATED');
                break;
            case '2':
                applyTheme('fresh');
                showNotification('切换到小清新风格', 'FRESH STYLE ACTIVATED');
                break;
            case '3':
                applyTheme('minimal');
                showNotification('切换到极简风格', 'MINIMAL STYLE ACTIVATED');
                break;
            case '4':
                applyTheme('dark');
                showNotification('切换到深色风格', 'DARK STYLE ACTIVATED');
                break;
            case '5':
                applyTheme('neon');
                showNotification('切换到霓虹风格', 'NEON STYLE ACTIVATED');
                break;
            case 'r':
                // 刷新倒计时
                updateCountdown();
                showNotification('系统已刷新', 'SYSTEM REFRESHED');
                break;
            case 'f':
                // 全屏模式
                if (!document.fullscreenElement) {
                    document.documentElement.requestFullscreen();
                    showNotification('进入全屏模式', 'FULLSCREEN MODE');
                } else {
                    document.exitFullscreen();
                    showNotification('退出全屏模式', 'WINDOWED MODE');
                }
                break;
            case 's':
                if (event.ctrlKey || event.metaKey) {
                    event.preventDefault();
                    saveSettings();
                }
                break;
            case 't':
                // 测试庆祝效果
                triggerCelebration();
                showNotification('庆祝效果触发', 'CELEBRATION TRIGGERED');
                break;
            case 'z':
                // 切换跟随鱼状态
                if (gameData && typeof gameData.following !== 'undefined') {
                    gameData.following = !gameData.following;
                    showNotification(gameData.following ? '开启跟随鱼' : '关闭跟随鱼', 
                                   gameData.following ? 'FOLLOW FISH ON' : 'FOLLOW FISH OFF');
                }
                break;
        }
        
        // Ctrl/Cmd + F - 摸鱼模式
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'f') {
            event.preventDefault();
            if (typeof toggleFishingMode === 'function') {
                toggleFishingMode();
                showNotification('摸鱼模式切换', 'FISHING MODE TOGGLED');
            }
        }
    });
}

// 显示通知
function showNotification(text, subtext) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <div class="notification-text">${text}</div>
        <div class="notification-subtext">${subtext}</div>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--glass-bg);
        backdrop-filter: blur(15px);
        border: 1px solid var(--neon-blue);
        border-radius: 10px;
        padding: 1rem 1.5rem;
        color: var(--neon-blue);
        font-family: 'Orbitron', monospace;
        z-index: 1000;
        animation: slideIn 0.3s ease-out;
        box-shadow: 0 0 20px rgba(0, 255, 255, 0.3);
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in forwards';
        setTimeout(() => notification.remove(), 300);
    }, 2000);
}

// 添加通知动画
const notificationStyle = document.createElement('style');
notificationStyle.textContent = `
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
    
    .notification-text {
        font-size: 1rem;
        margin-bottom: 0.2rem;
    }
    
    .notification-subtext {
        font-size: 0.8rem;
        opacity: 0.7;
        letter-spacing: 0.1rem;
    }
`;
document.head.appendChild(notificationStyle);

// 初始化系统
function initializeSystem() {
    loadSettings();
    addTransitionEffects();
    setupKeyboardShortcuts();
    
    // 显示启动通知
    setTimeout(() => {
        showNotification('系统已启动', 'SYSTEM ONLINE');
    }, 500);
    
    // 如果不是工作日，显示特殊信息
    if (!isWorkDay()) {
        const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
        const today = dayNames[new Date().getDay()];
        
        updateStatus('weekend', `${today} - ${statusMessages.weekend}`);
        
        hoursElement.textContent = '--';
        minutesElement.textContent = '--';
        secondsElement.textContent = '--';
        progressFillElement.style.width = '0%';
        progressTextElement.textContent = '离线模式';
        
        // 仍然显示当前时间
        setInterval(() => {
            currentTimeElement.textContent = formatTime(new Date());
        }, 1000);
        
        return;
    }
    
    // 立即更新一次
    updateCountdown();
    
    // 每秒更新
    setInterval(updateCountdown, 1000);
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', initializeSystem);

// 添加鼠标悬停效果
document.addEventListener('DOMContentLoaded', function() {
    // 为数字添加悬停效果
    const numbers = document.querySelectorAll('.neon-number');
    numbers.forEach(number => {
        number.addEventListener('mouseenter', function() {
            this.style.textShadow = `
                0 0 10px var(--neon-blue),
                0 0 20px var(--neon-blue),
                0 0 30px var(--neon-blue),
                0 0 40px var(--neon-blue)
            `;
        });
        
        number.addEventListener('mouseleave', function() {
            this.style.textShadow = '';
        });
    });
});

// 摸鱼功能
let fishModeActive = false;
let fishModeTimeout;

// 激活摸鱼模式
function activateFishMode() {
    if (!fishModeActive) {
        document.body.classList.add('fish-mode');
        fishModeActive = true;
        showNotification('摸鱼模式激活', 'FISH MODE ACTIVATED');
        
        // 添加更多随机鱼
        addRandomFish();
        
        // 5分钟后自动关闭摸鱼模式
        fishModeTimeout = setTimeout(() => {
            deactivateFishMode();
        }, 300000); // 5分钟
    }
}

// 关闭摸鱼模式
function deactivateFishMode() {
    if (fishModeActive) {
        document.body.classList.remove('fish-mode');
        fishModeActive = false;
        showNotification('摸鱼模式关闭', 'FISH MODE DEACTIVATED');
        
        // 清除定时器
        if (fishModeTimeout) {
            clearTimeout(fishModeTimeout);
        }
        
        // 移除随机鱼
        removeRandomFish();
    }
}

// 添加随机游动的鱼
function addRandomFish() {
    const fishContainer = document.querySelector('.fish-container');
    const fishEmojis = ['🐟', '🐠', '🐡', '🦈', '🐋', '🦑'];
    
    for (let i = 0; i < 3; i++) {
        const randomFish = document.createElement('div');
        randomFish.className = `random-fish random-fish-${i}`;
        randomFish.textContent = fishEmojis[Math.floor(Math.random() * fishEmojis.length)];
        randomFish.style.cssText = `
            position: absolute;
            font-size: 1.5rem;
            top: ${Math.random() * 80 + 10}%;
            left: -5%;
            z-index: 1;
            filter: drop-shadow(0 0 5px rgba(0, 245, 255, 0.5));
            animation: swimRandom ${8 + Math.random() * 4}s infinite linear;
            animation-delay: ${-Math.random() * 8}s;
        `;
        
        if (Math.random() > 0.5) {
            randomFish.style.transform = 'scaleX(-1)';
        }
        
        fishContainer.appendChild(randomFish);
    }
}

// 移除随机鱼
function removeRandomFish() {
    const randomFishes = document.querySelectorAll('.random-fish');
    randomFishes.forEach(fish => fish.remove());
}

// 鱼跟随鼠标效果
let mouseX = 0;
let mouseY = 0;
let followerFish = null;

function createFollowerFish() {
    if (!followerFish) {
        followerFish = document.createElement('div');
        followerFish.className = 'follower-fish';
        followerFish.textContent = '🐠';
        followerFish.style.cssText = `
            position: fixed;
            font-size: 1.2rem;
            pointer-events: none;
            z-index: 1000;
            transition: all 0.1s ease;
            filter: drop-shadow(0 0 3px rgba(0, 245, 255, 0.7));
        `;
        document.body.appendChild(followerFish);
    }
}

function updateFollowerFish() {
    if (followerFish) {
        followerFish.style.left = mouseX + 20 + 'px';
        followerFish.style.top = mouseY - 10 + 'px';
        
        // 根据鼠标移动方向翻转鱼
        const prevX = parseFloat(followerFish.dataset.prevX || mouseX);
        if (mouseX > prevX) {
            followerFish.style.transform = 'scaleX(1)';
        } else if (mouseX < prevX) {
            followerFish.style.transform = 'scaleX(-1)';
        }
        followerFish.dataset.prevX = mouseX;
    }
}

function removeFollowerFish() {
    if (followerFish) {
        followerFish.remove();
        followerFish = null;
    }
}

// 鼠标事件监听
document.addEventListener('mousemove', function(e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    if (fishModeActive) {
        updateFollowerFish();
    }
});

// 键盘快捷键增强 - 添加摸鱼快捷键
function setupKeyboardShortcuts() {
    document.addEventListener('keydown', function(event) {
        switch(event.key.toLowerCase()) {
            case 'r':
                updateCountdown();
                showNotification('系统已刷新', 'SYSTEM REFRESHED');
                break;
            case 'f':
                if (event.ctrlKey || event.metaKey) {
                    // Ctrl/Cmd + F 激活摸鱼模式
                    event.preventDefault();
                    if (fishModeActive) {
                        deactivateFishMode();
                    } else {
                        activateFishMode();
                        createFollowerFish();
                    }
                } else {
                    // 单独F键进入全屏
                    if (!document.fullscreenElement) {
                        document.documentElement.requestFullscreen();
                        showNotification('进入全屏模式', 'FULLSCREEN MODE');
                    } else {
                        document.exitFullscreen();
                        showNotification('退出全屏模式', 'WINDOWED MODE');
                    }
                }
                break;
            case 's':
                if (event.ctrlKey || event.metaKey) {
                    event.preventDefault();
                    saveSettings();
                }
                break;
            case 't':
                triggerCelebration();
                showNotification('庆祝效果触发', 'CELEBRATION TRIGGERED');
                break;
            case 'z':
                // Z键切换跟随鱼
                if (followerFish) {
                    removeFollowerFish();
                    showNotification('跟随鱼已关闭', 'FOLLOWER FISH OFF');
                } else {
                    createFollowerFish();
                    showNotification('跟随鱼已激活', 'FOLLOWER FISH ON');
                }
                break;
        }
    });
}

// 工作时间检测 - 自动摸鱼提醒
function checkWorkTimeForFishing() {
    const now = new Date();
    const { startTime, endTime } = getTodayWorkTimes();
    
    if (now >= startTime && now < endTime) {
        const workedHours = (now - startTime) / (1000 * 60 * 60);
        
        // 工作超过2小时自动提醒摸鱼
        if (workedHours > 2 && !fishModeActive && Math.random() < 0.1) {
            showNotification('工作辛苦了，要不要摸摸鱼？', 'TIME TO TAKE A BREAK?');
            
            // 显示摸鱼提示
            setTimeout(() => {
                showNotification('按 Ctrl+F 激活摸鱼模式', 'PRESS CTRL+F FOR FISH MODE');
            }, 3000);
        }
    }
}

// 增强初始化系统
function initializeSystemEnhanced() {
    loadSettings();
    addTransitionEffects();
    setupKeyboardShortcuts();
    
    // 初始化主题系统
    initThemeSystem();
    
    // 初始化升级系统
    initUpgradeSystem();
    
    // 显示启动通知
    setTimeout(() => {
        showNotification('系统已启动', 'SYSTEM ONLINE');
        showNotification('按数字键1-5快速切换主题', 'PRESS 1-5 FOR THEMES');
        showNotification('按 Ctrl+F 进入摸鱼模式', 'CTRL+F FOR FISH MODE');
        
        // 显示升级系统提示
        if (gameData.level === 1 && gameData.exp === 0) {
            setTimeout(() => {
                showNotification('工作即可获得经验和摸鱼币', 'WORK TO GAIN EXP & COINS');
            }, 3000);
        }
    }, 500);
    
    // 如果不是工作日，显示特殊信息
    if (!isWorkDay()) {
        const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
        const today = dayNames[new Date().getDay()];
        
        updateStatus('weekend', `${today} - ${statusMessages.weekend}`);
        
        hoursElement.textContent = '--';
        minutesElement.textContent = '--';
        secondsElement.textContent = '--';
        progressFillElement.style.width = '0%';
        progressTextElement.textContent = '离线模式';
        
        // 周末自动激活摸鱼模式
        setTimeout(() => {
            activateFishMode();
            createFollowerFish();
        }, 2000);
        
        // 仍然显示当前时间
        setInterval(() => {
            currentTimeElement.textContent = formatTime(new Date());
        }, 1000);
        
        return;
    }
    
    // 立即更新一次
    updateCountdown();
    
    // 每秒更新
    setInterval(updateCountdown, 1000);
    
    // 每分钟检查是否需要摸鱼提醒
    setInterval(checkWorkTimeForFishing, 60000);
}

// 更新页面加载事件
document.addEventListener('DOMContentLoaded', initializeSystemEnhanced);

// ===== 升级系统核心功能 =====

// 加载游戏数据
function loadGameData() {
    const savedData = localStorage.getItem('fishGameData');
    if (savedData) {
        const parsed = JSON.parse(savedData);
        gameData = { ...gameData, ...parsed };
        
        // 处理离线收益
        const offlineTime = Date.now() - gameData.lastSaveTime;
        if (offlineTime > 60000 && gameData.upgrades.autoFish > 0) { // 超过1分钟
            const offlineHours = offlineTime / (1000 * 60 * 60);
            const autoFishRate = upgradeConfig.autoFish.effect(gameData.upgrades.autoFish);
            const offlineCoins = Math.floor(offlineHours * autoFishRate * 10);
            
            if (offlineCoins > 0) {
                gameData.coins += offlineCoins;
                showNotification(`离线收益: +${offlineCoins}🪙`, 'OFFLINE EARNINGS');
            }
        }
    }
    updateGameUI();
}

// 保存游戏数据
function saveGameData() {
    gameData.lastSaveTime = Date.now();
    localStorage.setItem('fishGameData', JSON.stringify(gameData));
}

// 更新游戏界面
function updateGameUI() {
    playerLevelElement.textContent = gameData.level;
    currentExpElement.textContent = gameData.exp;
    maxExpElement.textContent = gameData.maxExp;
    coinsElement.textContent = gameData.coins;
    gemsElement.textContent = gameData.gems;
    
    // 更新经验条
    const expPercentage = (gameData.exp / gameData.maxExp) * 100;
    expFillElement.style.width = `${expPercentage}%`;
    
    // 更新升级按钮
    updateUpgradeButtons();
}

// 更新升级按钮状态
function updateUpgradeButtons() {
    Object.keys(upgradeConfig).forEach(upgradeType => {
        const level = gameData.upgrades[upgradeType];
        const config = upgradeConfig[upgradeType];
        const cost = Math.floor(config.baseCost * Math.pow(config.costMultiplier, level));
        const button = document.querySelector(`[data-upgrade="${upgradeType}"] .upgrade-btn`);
        const costSpan = button.querySelector('.upgrade-cost');
        const levelSpan = document.getElementById(`${upgradeType}Level`);
        
        levelSpan.textContent = level;
        
        if (level >= config.maxLevel) {
            button.disabled = true;
            costSpan.textContent = 'MAX';
            button.style.borderColor = 'var(--neon-green)';
            button.style.color = 'var(--neon-green)';
        } else {
            button.disabled = gameData.coins < cost;
            costSpan.textContent = `${cost}🪙`;
        }
    });
}

// 购买升级
function buyUpgrade(upgradeType) {
    const level = gameData.upgrades[upgradeType];
    const config = upgradeConfig[upgradeType];
    
    if (level >= config.maxLevel) {
        showNotification('已达到最大等级', 'MAX LEVEL REACHED');
        return;
    }
    
    const cost = Math.floor(config.baseCost * Math.pow(config.costMultiplier, level));
    
    if (gameData.coins >= cost) {
        gameData.coins -= cost;
        gameData.upgrades[upgradeType]++;
        
        // 播放升级特效
        playUpgradeEffect(upgradeType);
        
        // 更新界面
        updateGameUI();
        saveGameData();
        
        showNotification(`${getUpgradeName(upgradeType)} 升级成功!`, 'UPGRADE SUCCESSFUL');
        
        // 应用升级效果
        applyUpgradeEffects();
    } else {
        showNotification('摸鱼币不足', 'INSUFFICIENT COINS');
    }
}

// 获取升级名称
function getUpgradeName(upgradeType) {
    const names = {
        fishSpeed: '鱼速加成',
        coinBoost: '摸鱼币加成',
        fishVariety: '鱼类多样性',
        autoFish: '自动摸鱼',
        timeBonus: '时间奖励',
        luckBoost: '幸运加成'
    };
    return names[upgradeType] || upgradeType;
}

// 播放升级特效
function playUpgradeEffect(upgradeType) {
    const button = document.querySelector(`[data-upgrade="${upgradeType}"] .upgrade-btn`);
    const rect = button.getBoundingClientRect();
    
    // 创建升级特效
    const effect = document.createElement('div');
    effect.className = 'upgrade-effect';
    effect.textContent = '+1 LV';
    effect.style.left = rect.left + rect.width / 2 + 'px';
    effect.style.top = rect.top + 'px';
    
    document.body.appendChild(effect);
    
    setTimeout(() => effect.remove(), 2000);
    
    // 按钮闪烁效果
    button.style.animation = 'flash 0.3s ease-in-out 3';
    setTimeout(() => {
        button.style.animation = '';
    }, 1000);
}

// 应用升级效果
function applyUpgradeEffects() {
    // 鱼速加成效果
    if (gameData.upgrades.fishSpeed > 0) {
        const speedMultiplier = upgradeConfig.fishSpeed.effect(gameData.upgrades.fishSpeed);
        document.documentElement.style.setProperty('--fish-speed', speedMultiplier);
    }
    
    // 鱼类多样性效果
    if (gameData.upgrades.fishVariety > 0) {
        updateFishVariety();
    }
}

// 更新鱼的种类
function updateFishVariety() {
    const varieties = [
        ['🐟', '🐠', '🦈'],
        ['🐟', '🐠', '🦈', '🐡'],
        ['🐟', '🐠', '🦈', '🐡', '🦑'],
        ['🐟', '🐠', '🦈', '🐡', '🦑', '🐋'],
        ['🐟', '🐠', '🦈', '🐡', '🦑', '🐋', '🦀', '🦞']
    ];
    
    const level = Math.min(gameData.upgrades.fishVariety, varieties.length - 1);
    window.currentFishVariety = varieties[level];
}

// 获得经验值
function gainExp(amount) {
    const bonusMultiplier = 1 + gameData.upgrades.timeBonus * 0.1;
    const finalAmount = Math.floor(amount * bonusMultiplier);
    
    gameData.exp += finalAmount;
    
    // 检查是否升级
    if (gameData.exp >= gameData.maxExp) {
        levelUp();
    }
    
    updateGameUI();
    saveGameData();
    
    // 显示经验获得特效
    showExpGain(finalAmount);
}

// 获得摸鱼币
function gainCoins(amount) {
    const coinMultiplier = upgradeConfig.coinBoost.effect(gameData.upgrades.coinBoost);
    const luckBonus = Math.random() < gameData.upgrades.luckBoost * 0.1 ? 2 : 1;
    const finalAmount = Math.floor(amount * coinMultiplier * luckBonus);
    
    gameData.coins += finalAmount;
    updateGameUI();
    saveGameData();
    
    // 显示摸鱼币获得特效
    showCoinGain(finalAmount, luckBonus > 1);
}

// 等级提升
function levelUp() {
    gameData.level++;
    gameData.exp -= gameData.maxExp;
    gameData.maxExp = Math.floor(gameData.maxExp * 1.2); // 每级增加20%所需经验
    
    // 等级奖励
    const levelReward = gameData.level * 50;
    gameData.coins += levelReward;
    
    // 每5级获得宝石
    if (gameData.level % 5 === 0) {
        gameData.gems += 1;
        showNotification(`获得 1💎 宝石奖励!`, 'GEM REWARD');
    }
    
    // 播放升级特效
    showLevelUpEffect();
    showNotification(`等级提升! Lv.${gameData.level}`, 'LEVEL UP!');
    showNotification(`获得 ${levelReward}🪙 奖励!`, 'LEVEL REWARD');
    
    updateGameUI();
    saveGameData();
}

// 显示升级特效
function showLevelUpEffect() {
    const effect = document.createElement('div');
    effect.className = 'level-up-effect';
    effect.textContent = `LEVEL UP!`;
    document.body.appendChild(effect);
    
    setTimeout(() => effect.remove(), 3000);
    
    // 屏幕震动效果
    document.body.style.animation = 'shake 0.5s ease-in-out';
    setTimeout(() => {
        document.body.style.animation = '';
    }, 500);
}

// 显示经验获得特效
function showExpGain(amount) {
    if (amount <= 0) return;
    
    const effect = document.createElement('div');
    effect.className = 'upgrade-effect';
    effect.textContent = `+${amount} EXP`;
    effect.style.left = '50%';
    effect.style.top = '30%';
    effect.style.color = 'var(--neon-blue)';
    
    document.body.appendChild(effect);
    setTimeout(() => effect.remove(), 2000);
}

// 显示摸鱼币获得特效
function showCoinGain(amount, isLucky = false) {
    if (amount <= 0) return;
    
    const effect = document.createElement('div');
    effect.className = 'upgrade-effect';
    effect.textContent = `+${amount}🪙${isLucky ? ' LUCKY!' : ''}`;
    effect.style.left = '70%';
    effect.style.top = '30%';
    effect.style.color = isLucky ? 'var(--neon-pink)' : 'var(--neon-green)';
    
    document.body.appendChild(effect);
    setTimeout(() => effect.remove(), 2000);
}

// 自动摸鱼收益
function autoFishIncome() {
    if (gameData.upgrades.autoFish > 0) {
        const autoRate = upgradeConfig.autoFish.effect(gameData.upgrades.autoFish);
        const income = Math.floor(autoRate * 10); // 每秒收益
        
        if (income > 0) {
            gainCoins(income);
        }
    }
}

// 工作时间奖励
function workTimeReward() {
    const now = new Date();
    const { startTime, endTime } = getTodayWorkTimes();
    
    if (now >= startTime && now < endTime) {
        // 工作时间内，每秒获得经验和摸鱼币
        gainExp(1);
        gainCoins(2);
        
        gameData.totalWorkTime += 1;
        gameData.fishCaught += Math.random() < 0.1 ? 1 : 0; // 10%概率抓到鱼
    }
}

// 初始化升级系统
function initUpgradeSystem() {
    loadGameData();
    applyUpgradeEffects();
    
    // 每秒更新
    setInterval(() => {
        workTimeReward();
        autoFishIncome();
    }, 1000);
    
    // 每30秒自动保存
    setInterval(saveGameData, 30000);
}

// 添加震动效果样式
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
    }
`;
document.head.appendChild(shakeStyle);

// ===== 主题切换系统 =====

// 加载保存的主题
function loadTheme() {
    const savedTheme = localStorage.getItem('selectedTheme');
    if (savedTheme && themes[savedTheme]) {
        currentTheme = savedTheme;
    }
    applyTheme(currentTheme);
}

// 应用主题
function applyTheme(themeName) {
    const theme = themes[themeName];
    if (!theme) return;
    
    // 设置body的data-theme属性
    document.body.setAttribute('data-theme', themeName);
    
    // 更新主题按钮状态
    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.theme === themeName) {
            btn.classList.add('active');
        }
    });
    
    // 应用主题特效
    applyThemeEffects(themeName);
    
    // 保存主题选择
    localStorage.setItem('selectedTheme', themeName);
    currentTheme = themeName;
    
    showNotification(`已切换到${theme.name}`, `SWITCHED TO ${theme.name.toUpperCase()}`);
}

// 应用主题特效
function applyThemeEffects(themeName) {
    const theme = themes[themeName];
    
    // 更新粒子效果
    updateParticleEffects(themeName);
    
    // 更新鼠标指针
    updateCursorTheme(themeName);
    
    // 更新鱼的样式
    updateFishTheme(themeName);
    
    // 特殊主题效果
    switch(themeName) {
        case 'fresh':
            // 小清新主题：添加花瓣飘落效果
            addPetalEffect();
            break;
        case 'neon':
            // 霓虹主题：增强发光效果
            enhanceNeonEffects();
            break;
        case 'minimal':
            // 极简主题：简化所有动画
            simplifyAnimations();
            break;
    }
}

// 更新粒子效果
function updateParticleEffects(themeName) {
    const particles = document.querySelectorAll('.particle');
    const particleStyles = {
        tech: { color: '#0ff', shadow: '0 0 10px #0ff' },
        fresh: { color: '#4ecdc4', shadow: '0 0 10px #4ecdc4' },
        minimal: { color: '#3498db', shadow: '0 0 5px #3498db' },
        dark: { color: '#bb86fc', shadow: '0 0 10px #bb86fc' },
        neon: { color: '#ff006e', shadow: '0 0 15px #ff006e' }
    };
    
    const style = particleStyles[themeName] || particleStyles.tech;
    particles.forEach(particle => {
        particle.style.background = style.color;
        particle.style.boxShadow = style.shadow;
    });
}

// 更新鼠标指针主题
function updateCursorTheme(themeName) {
    const cursors = {
        tech: '🐟',
        fresh: '🌸',
        minimal: '●',
        dark: '🌙',
        neon: '⚡'
    };
    
    const cursor = cursors[themeName] || cursors.tech;
    document.body.style.cursor = `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><text y="20" font-size="20">${cursor}</text></svg>') 16 16, auto`;
}

// 更新鱼的主题
function updateFishTheme(themeName) {
    const fishThemes = {
        tech: ['🐟', '🐠', '🦈'],
        fresh: ['🐠', '🐡', '🌸'],
        minimal: ['●', '○', '◐'],
        dark: ['🌑', '🌓', '🌔'],
        neon: ['⚡', '🔥', '💫']
    };
    
    const fishEmojis = fishThemes[themeName] || fishThemes.tech;
    
    // 更新现有的鱼
    document.querySelectorAll('.fish').forEach((fish, index) => {
        if (fishEmojis[index]) {
            fish.textContent = fishEmojis[index];
        }
    });
}

// 添加花瓣飘落效果（小清新主题）
function addPetalEffect() {
    // 清除之前的花瓣
    document.querySelectorAll('.petal').forEach(petal => petal.remove());
    
    for (let i = 0; i < 5; i++) {
        const petal = document.createElement('div');
        petal.className = 'petal';
        petal.textContent = ['🌸', '🌺', '🌼', '🌻', '🌷'][i % 5];
        petal.style.cssText = `
            position: fixed;
            font-size: 1.5rem;
            left: ${Math.random() * 100}%;
            top: -50px;
            z-index: 1;
            animation: petalFall ${8 + Math.random() * 4}s linear infinite;
            animation-delay: ${Math.random() * 5}s;
            pointer-events: none;
        `;
        document.body.appendChild(petal);
    }
    
    // 添加花瓣动画
    if (!document.getElementById('petalStyle')) {
        const petalStyle = document.createElement('style');
        petalStyle.id = 'petalStyle';
        petalStyle.textContent = `
            @keyframes petalFall {
                0% {
                    transform: translateY(-50px) rotate(0deg);
                    opacity: 1;
                }
                100% {
                    transform: translateY(100vh) rotate(360deg);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(petalStyle);
    }
}

// 增强霓虹效果
function enhanceNeonEffects() {
    // 为数字添加霓虹脉冲效果
    document.querySelectorAll('.neon-number').forEach(number => {
        number.style.animation = 'neonPulse 2s ease-in-out infinite alternate, numberPulse 2s ease-in-out infinite alternate';
    });
}

// 简化动画（极简主题）
function simplifyAnimations() {
    // 清除复杂动画
    document.querySelectorAll('.petal').forEach(petal => petal.remove());
    
    // 简化粒子动画
    document.querySelectorAll('.particle').forEach(particle => {
        particle.style.animation = 'float 20s infinite linear';
    });
}

// 主题切换事件处理
function setupThemeSwitcher() {
    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const themeName = btn.dataset.theme;
            if (themeName && themes[themeName]) {
                applyTheme(themeName);
                
                // 播放切换特效
                playThemeSwitchEffect(btn);
            }
        });
    });
}

// 播放主题切换特效
function playThemeSwitchEffect(button) {
    // 按钮闪烁效果
    button.style.animation = 'flash 0.5s ease-in-out 2';
    
    // 屏幕闪烁效果
    const flash = document.createElement('div');
    flash.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: var(--primary-color, #00f5ff);
        opacity: 0;
        z-index: 9999;
        pointer-events: none;
        animation: screenFlash 0.3s ease-out;
    `;
    
    document.body.appendChild(flash);
    
    setTimeout(() => {
        flash.remove();
        button.style.animation = '';
    }, 300);
}

// 添加屏幕闪烁动画
const flashStyle = document.createElement('style');
flashStyle.textContent = `
    @keyframes screenFlash {
        0% { opacity: 0; }
        50% { opacity: 0.2; }
        100% { opacity: 0; }
    }
`;
document.head.appendChild(flashStyle);

// 更新状态信息以使用当前主题
function updateStatus(type, customMessage = null) {
    const theme = themes[currentTheme];
    statusIcon.textContent = theme.statusIcons[type] || theme.statusIcons.working;
    statusElement.textContent = customMessage || theme.statusMessages[type] || theme.statusMessages.working;
    
    // 添加状态变化动画
    statusElement.style.animation = 'none';
    statusElement.offsetHeight; // 强制重排
    statusElement.style.animation = 'statusUpdate 0.5s ease-in-out';
}

// 主题系统初始化
function initThemeSystem() {
    setupThemeSwitcher();
    loadTheme();
    
    // 添加键盘快捷键
    document.addEventListener('keydown', function(event) {
        if (event.key >= '1' && event.key <= '5') {
            const themeIndex = parseInt(event.key) - 1;
            const themeNames = Object.keys(themes);
            if (themeNames[themeIndex]) {
                applyTheme(themeNames[themeIndex]);
            }
        }
    });
}
