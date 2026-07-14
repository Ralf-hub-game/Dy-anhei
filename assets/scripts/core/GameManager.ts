/**
 * GameManager —— 全局游戏状态容器（单例）
 * 存放跨系统共享的可变状态：波次、击杀数、背包、装备聚合加成。
 * 不持有渲染逻辑，纯数据 + 事件钩子，方便后续接入抖音排行榜/存档。
 */
import { _decorator, Component, Node } from 'cc';

const { ccclass } = _decorator;

export interface EquipItem {
    name: string;
    slot: string;        // 部位：weapon / armor / ring ...
    rarity: string;      // 稀有度：common / magic / rare / legendary
    affixes: { key: string; label: string; value: number; pct: boolean }[];
    power: number;       // 装备强度（用于自动择优）
}

@ccclass('GameManager')
export class GameManager extends Component {
    public static inst: GameManager | null = null;

    public player: Node | null = null;
    public killCount = 0;
    public wave = 1;
    public inventory: EquipItem[] = [];
    public enemies: Node[] = [];   // 当前存活敌人（Spawner 维护，Player 寻敌读取）
    public gameOver = false;

    onLoad() {
        GameManager.inst = this;
    }

    addKill() { this.killCount++; }
    nextWave() { this.wave++; }

    /** 拾取装备：进入背包，并自动装备当前最高 power 的同部位装备 */
    pickup(item: EquipItem) {
        this.inventory.push(item);
        this.autoEquipBest(item.slot);
    }

    private autoEquipBest(slot: string) {
        const best = this.inventory
            .filter(i => i.slot === slot)
            .sort((a, b) => b.power - a.power)[0];
        if (best) {
            // 通知 Player 重算最终属性（见 Player.recomputeStats）
            const p = this.player?.getComponent('Player') as any;
            p?.recomputeStats(this.inventory);
        }
    }
}
