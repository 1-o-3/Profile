const gravity = 0.8;
const friction = 0.95;
const bounce = 0.85; 
const stiffness = 0.8;
const physObjects = [];
let currentInGoal = null;

const elements = document.querySelectorAll('.phys-obj');
const dropZone = document.getElementById('drop-zone');
const detailsText = document.getElementById('details-text');

elements.forEach((el, i) => {
    el.style.transformOrigin = "center center";
    const obj = {
        el: el,
        // 初期位置を画面左側（30%付近）に設定
        startX: window.innerWidth * 0.3 - 110,
        startY: -100 - (i * 180),
        pos: { x: window.innerWidth * 0.3 - 110, y: -100 - (i * 180) },
        vel: { x: 0, y: 0 },
        width: 220,
        height: 60,
        angle: 0,
        scale: 1,
        opacity: 1,
        isDragging: false,
        isAbsorbed: false,
        info: el.getAttribute('data-info')
    };

    el.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;
        if (obj.isAbsorbed) {
            obj.isAbsorbed = false;
            obj.scale = 1; obj.angle = 0; obj.opacity = 1;
            obj.el.style.opacity = 1;
            currentInGoal = null;
        }
        obj.isDragging = true;
        obj.offsetX = e.clientX - obj.pos.x;
        obj.offsetY = e.clientY - obj.pos.y;
        obj.el.style.zIndex = 1000;
        e.preventDefault();
    });
    physObjects.push(obj);
});

document.addEventListener('mousemove', (e) => {
    physObjects.forEach(obj => {
        if (!obj.isDragging) return;
        obj.pos.x = e.clientX - obj.offsetX; 
        obj.pos.y = e.clientY - obj.offsetY;
        obj.vel.x = 0; 
    });
});

document.addEventListener('mouseup', () => {
    physObjects.forEach(obj => { if(obj.isDragging) obj.isDragging = false; });
});

function resolveCollision(a, b) {
    if (a.isAbsorbed || b.isAbsorbed) return;
    const dy = (a.pos.y + a.height / 2) - (b.pos.y + b.height / 2);
    const combinedHalfHeight = (a.height + b.height) * 0.5;
    const overlapY = combinedHalfHeight - Math.abs(dy);
    const dx = (a.pos.x + a.width / 2) - (b.pos.x + b.width / 2);
    const overlapX = (a.width + b.width) * 0.5 - Math.abs(dx);

    if (overlapX > 0 && overlapY > 0) {
        const moveY = (dy > 0 ? overlapY : -overlapY) * stiffness;
        if (!a.isDragging && !b.isDragging) {
            a.pos.y += moveY * 0.5;
            b.pos.y -= moveY * 0.5;
            a.vel.y *= -bounce;
            b.vel.y *= -bounce;
        }
    }
}

function update() {
    const groundY = window.innerHeight - 80;
    const zoneRect = dropZone.getBoundingClientRect();
    
    // 吸い込み先の中心（右側の枠内）
    const targetX = zoneRect.left + (zoneRect.width - 220) / 2;
    const targetY = zoneRect.top + (zoneRect.height - 60) / 2;

    physObjects.forEach((obj, i) => {
        if (obj.isAbsorbed) {
            obj.pos.x += (targetX - obj.pos.x) * 0.12;
            obj.pos.y += (targetY - obj.pos.y) * 0.12;
            obj.angle += 0.2;
            obj.scale += (0 - obj.scale) * 0.1;
            obj.opacity += (0 - obj.opacity) * 0.1;
            obj.el.style.transform = `translate(${obj.pos.x}px, ${obj.pos.y}px) rotate(${obj.angle}rad) scale(${obj.scale})`;
            obj.el.style.opacity = obj.opacity;
            obj.el.style.pointerEvents = "none";
            return;
        }

        if (!obj.isDragging) {
            obj.vel.y += gravity;
            obj.pos.y += obj.vel.y;
            obj.vel.y *= friction;

            if (obj.pos.y + obj.height > groundY) {
                obj.pos.y = groundY - obj.height;
                obj.vel.y *= -bounce;
            }

            if (Math.abs(obj.vel.y) < 0.15) obj.vel.y = 0;

            const cx = obj.pos.x + obj.width / 2;
            const cy = obj.pos.y + obj.height / 2;

            if (cx > zoneRect.left && cx < zoneRect.right && cy > zoneRect.top && cy < zoneRect.bottom) {
                if (currentInGoal && currentInGoal !== obj) {
                    currentInGoal.isAbsorbed = false;
                    currentInGoal.scale = 1;
                    currentInGoal.angle = 0;
                    currentInGoal.opacity = 1;
                    currentInGoal.pos.y = currentInGoal.startY;
                    currentInGoal.pos.x = currentInGoal.startX;
                    currentInGoal.vel.y = 0; 
                }
                obj.isAbsorbed = true;
                detailsText.innerHTML = obj.info;
                currentInGoal = obj;
            }
        }
        
        if (!obj.isAbsorbed) {
            const displayY = Math.round(obj.pos.y);
            obj.el.style.transform = `translate(${obj.pos.x}px, ${displayY}px) rotate(0deg) scale(1)`;
            obj.el.style.opacity = 1;
            obj.el.style.pointerEvents = "auto";
        }

        for (let j = i + 1; j < physObjects.length; j++) {
            resolveCollision(obj, physObjects[j]);
        }
    });

    requestAnimationFrame(update);
}
update();