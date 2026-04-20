// 增强版彩纸雨实现（更多随机+更多数量+速度不一致）
function launchConfetti() {
    // 1. 增加彩纸数量（从60提升到150）
    const COUNT = 150;
    const colors = ['#f44336', '#e91e63', '#ff9800', '#4caf50', '#3f51b5', '#2196f3', '#9c27b0', '#ffeb3b', '#8bc34a', '#00bcd4'];

    for (let i = 0; i < COUNT; i++) {
        const piece = document.createElement('div');
        piece.style.position = 'fixed';
        piece.style.top = '-20px';

        // 2. 随机水平位置（增加小范围偏移，更自然）
        piece.style.left = (Math.random() * 100 - 5) + 'vw';

        // 3. 随机尺寸（更大的尺寸范围）
        const size = 4 + Math.random() * 12;
        piece.style.width = size + 'px';
        piece.style.height = size + Math.random() * 8 + 'px';

        // 4. 随机颜色（增加透明度随机）
        piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        piece.style.opacity = (0.5 + Math.random() * 0.5).toFixed(2);

        // 5. 随机旋转角度（增加立体感）
        piece.style.transform = `rotate(${Math.random() * 360}deg) translateY(0)`;
        piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '0'; // 随机形状（圆形/方形）

        // 6. 随机下落速度（1~4秒不等，速度不一致）
        const fallDuration = 1 + Math.random() * 3;
        // 随机缓动函数（ease-in/ease-out/ease-in-out）
        const easing = ['ease-out', 'ease-in', 'ease-in-out'][Math.floor(Math.random() * 3)];
        piece.style.transition = `transform ${fallDuration}s ${easing}, opacity ${fallDuration}s`;

        document.body.appendChild(piece);

        // 触发下落动画（随机下落距离+随机水平偏移）
        requestAnimationFrame(() => {
            const horizontalOffset = (Math.random() - 0.5) * 100; // 左右偏移
            piece.style.transform = `rotate(${Math.random() * 360}deg) translate(${horizontalOffset}px, ${window.innerHeight + 100}px)`;
            piece.style.opacity = '0';
        });

        // 随机动画结束后移除（和下落速度匹配）
        setTimeout(() => piece.remove(), fallDuration * 1000 + 100);
    }
}

// 绑定按钮事件（同时在greet页面自动触发彩纸雨）
document.addEventListener('DOMContentLoaded', () => {
    // 点击按钮触发
    document.getElementById('confettiBtn')?.addEventListener('click', launchConfetti);
    // 进入祝福页面时自动触发（可选）
    if (window.location.pathname === '/greet') {
        launchConfetti();
    }
});