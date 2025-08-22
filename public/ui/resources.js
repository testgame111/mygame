/**
 * Яблоко
 */
export function drawAppleIcon(ctx, size) {
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
    ctx.fillStyle = "red";
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(size / 2 - size * 0.15, -size / 4, size * 0.15, 0, Math.PI * 2);
    ctx.fillStyle = "green";
    ctx.fill();
    ctx.stroke();
}

/**
 * Золото
 */
export function drawGoldIcon(ctx, size) {
    const sides = 7;
    const r = size / 2;
    ctx.beginPath();
    for (let i = 0; i < sides; i++) {
        const angle = (i / sides) * Math.PI * 2 - Math.PI / 2;
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = "gold";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "black";
    ctx.stroke();
}

/**
 * Дерево
 */
export function drawWoodIcon(ctx, size) {
    const sides = 7;
    const rOuter = size / 2;
    const rInner = rOuter * 0.5;
    ctx.beginPath();
    for (let i = 0; i < sides * 2; i++) {
        const r = i % 2 === 0 ? rOuter : rInner;
        const angle = (i / (sides * 2)) * Math.PI * 2 - Math.PI / 2;
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = "green";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "black";
    ctx.stroke();
}

/**
 * Камень
 */
export function drawStoneIcon(ctx, size) {
    const sides = 6;
    const r = size / 2;
    ctx.beginPath();
    for (let i = 0; i < sides; i++) {
        const angle = (i / sides) * Math.PI * 2 - Math.PI / 2;
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = "gray";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "black";
    ctx.stroke();
}
