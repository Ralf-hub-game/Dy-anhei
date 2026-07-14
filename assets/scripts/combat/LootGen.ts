/**
 * LootGen —— 掉落生成
 * 根据敌人等级生成一件装备：随机部位 + 加权稀有度 + 对应数量词条。
 * 暴露 generateLoot()，被 Enemy 死亡时调用，产出 EquipItem 交给 Drop 实体。
 */
import { AFFIX_POOL, rollAffix } from './Affix';
import { EquipItem } from '../core/GameManager';

const SLOTS = ['weapon', 'armor', 'helm', 'ring'];
const SLOT_LABEL: Record<string, string> = { weapon: '武器', armor: '护甲', helm: '头盔', ring: '戒指' };

export const RARITY_COLOR: Record<string, string> = {
    common: '#cfcfcf',
    magic: '#7fb0ff',
    rare: '#ffd84d',
    legendary: '#ff8a3d',
};

/** 等级越高，高稀有度概率越高（t 为提升系数，封顶 0.6） */
function rollRarity(level: number): string {
    const r = Math.random();
    const t = Math.min(0.6, level * 0.05);
    if (r < 0.55 - t) return 'common';
    if (r < 0.85 - t * 0.5) return 'magic';
    if (r < 0.97) return 'rare';
    return 'legendary';
}

function affixCount(rarity: string): number {
    switch (rarity) {
        case 'common': return 0;
        case 'magic': return Math.random() < 0.5 ? 1 : 2;
        case 'rare': return Math.random() < 0.5 ? 3 : 4;
        case 'legendary': return Math.random() < 0.5 ? 3 : 4;
        default: return 0;
    }
}

export function generateLoot(level: number): EquipItem {
    const slot = SLOTS[Math.floor(Math.random() * SLOTS.length)];
    const rarity = rollRarity(level);
    const count = affixCount(rarity);

    const used = new Set<number>();
    const affixes: EquipItem['affixes'] = [];
    for (let i = 0; i < count; i++) {
        let idx = Math.floor(Math.random() * AFFIX_POOL.length);
        let guard = 0;
        while (used.has(idx) && guard++ < 5) idx = Math.floor(Math.random() * AFFIX_POOL.length);
        used.add(idx);
        const a = rollAffix(AFFIX_POOL[idx]);
        affixes.push({ key: a.key, label: a.label, value: a.value, pct: a.pct });
    }

    const power = count * 10 + level * 2 + Math.random() * 10;
    return {
        name: `${SLOT_LABEL[slot]}·${rarity}`,
        slot,
        rarity,
        affixes,
        power,
    };
}
