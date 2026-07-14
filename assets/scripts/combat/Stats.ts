/**
 * Stats —— 属性块与计算
 * 暗黑-like 的核心属性：生命 / 伤害 / 攻速 / 暴击 / 护甲 / 移速。
 * 基础属性 + 装备词条加成 = 最终属性（Player 每捡到装备重算一次）。
 */
import { Color } from 'cc';

/** 把 #rrggbb 转为 Cocos Color，供掉落/UI 按稀有度着色 */
export function hexToColor(hex: string): Color {
    const h = hex.replace('#', '');
    return new Color(
        parseInt(h.substring(0, 2), 16),
        parseInt(h.substring(2, 4), 16),
        parseInt(h.substring(4, 6), 16),
    );
}

export type StatKey =
    | 'maxHp' | 'damage' | 'attackSpeed'
    | 'critChance' | 'critDamage' | 'armor' | 'moveSpeed';

export interface StatBlock {
    maxHp: number;
    damage: number;
    attackSpeed: number;   // 次/秒
    critChance: number;    // 0~1
    critDamage: number;    // 暴击倍率
    armor: number;
    moveSpeed: number;     // 像素/秒
}

export const BASE_STATS: StatBlock = {
    maxHp: 220,
    damage: 18,
    attackSpeed: 1.6,
    critChance: 0.05,
    critDamage: 1.5,
    armor: 10,
    moveSpeed: 230,
};

export function cloneStats(s: StatBlock): StatBlock {
    return { ...s };
}

/** 把一个词条作用到属性块（pct=true 为乘算加成） */
export function applyAffix(s: StatBlock, key: StatKey, value: number, pct: boolean) {
    if (pct) {
        (s[key] as number) *= (1 + value);
    } else {
        (s[key] as number) += value;
    }
}
