/**
 * Affix —— 词条库
 * 每条词条绑定到某个属性，决定数值范围与是否为百分比加成。
 * 稀有度越高，可携带词条越多（common 0 / magic 1~2 / rare 3~4 / legendary 3~4）。
 */
import { StatKey } from './Stats';

export interface AffixDef {
    key: StatKey;
    label: string;     // 显示名，如「伤害」「暴击几率」
    min: number;
    max: number;
    pct: boolean;       // true=百分比加成，false=固定值
}

export const AFFIX_POOL: AffixDef[] = [
    { key: 'damage',      label: '伤害',       min: 3,   max: 14,  pct: false },
    { key: 'maxHp',       label: '最大生命',   min: 18,  max: 70,  pct: false },
    { key: 'attackSpeed', label: '攻击速度',   min: 0.04, max: 0.16, pct: true },
    { key: 'critChance',  label: '暴击几率',   min: 0.02, max: 0.08, pct: false },
    { key: 'critDamage',  label: '暴击伤害',   min: 0.1, max: 0.45, pct: false },
    { key: 'armor',       label: '护甲',       min: 4,   max: 20,  pct: false },
    { key: 'moveSpeed',   label: '移动速度',   min: 0.03, max: 0.1, pct: true },
];

export interface AffixInstance {
    key: StatKey;
    label: string;
    value: number;
    pct: boolean;
}

export function rollAffix(def: AffixDef): AffixInstance {
    const v = def.min + Math.random() * (def.max - def.min);
    return { key: def.key, label: def.label, value: v, pct: def.pct };
}
