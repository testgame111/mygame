// public/state.js

// === Игроки и локальные данные ===
export const players = {};
export const myIdRef = { id: null };
export const keys = {};
export const mouse = { x: 0, y: 0 };
export const uiScaleRef = { value: 1 };

// === флаги наведения для UI ===
export const hover = {
    apple: false
};

// ========== floating texts ==========
export const floatingTexts = [];

/**
 * Добавление всплывающего текста (например, урон, хил, киллы)
 */
export function addFloatingText({
    playerId = null,
    x,
    y,
    text,
    duration = 1500,
    rise = 40,
    color = "#006400",
    size = 20
}) {
    floatingTexts.push({
        playerId,
        x,
        y,
        text: String(text),
        start: performance.now(),
        duration,
        rise,
        color,
        size
    });
}

/**
 * Хелпер для создания нового игрока с дефолтными значениями
 */
export function createDefaultPlayerData() {
    return {
        x: 0,
        y: 0,
        color: "brown",
        angle: 0,
        health: 100,
        food: 100,
        gold: 0,
        wood: 100,
        stone: 100,
        hasApple: false,
        kills: 0,       // счётчик убийств
        clan: null,     // название клана
        isLeader: false // лидер ли игрок
    };
}

// ========== чат ==========
/**
 * Сообщения чата храним отдельно, чтобы не стирались при обновлении players
 * chatMessages[id] = { text: "сообщение", until: timestamp }
 */
export const chatMessages = {};

// ========== кланы ==========
/**
 * Список существующих кланов (обновляется через socket.on("clanListUpdate"))
 */
export const clanList = [];
