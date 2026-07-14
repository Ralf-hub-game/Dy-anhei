/**
 * Drop —— 掉落实体
 * 敌人死亡时生成（菱形，按稀有度着色）。玩家靠近自动拾取，进入背包并重算属性。
 */
import { _decorator, Component, Node, Vec3, Graphics, director } from 'cc';
import { GameManager, EquipItem } from '../core/GameManager';
import { RARITY_COLOR } from '../combat/LootGen';
import { hexToColor } from '../combat/Stats';

const { ccclass } = _decorator;

@ccclass('Drop')
export class Drop extends Component {
    public item!: EquipItem;
    private t = 0;

    static spawn(pos: Vec3, item: EquipItem) {
        const n = new Node('Drop');
        n.setPosition(pos.x, pos.y, 0);
        const d = n.addComponent(Drop);
        d.item = item;
        const g = n.addComponent(Graphics);
        g.fillColor = hexToColor(RARITY_COLOR[item.rarity] || '#ffffff');
        g.moveTo(0, 9); g.lineTo(9, 0); g.lineTo(0, -9); g.lineTo(-9, 0); g.close(); g.fill();
        director.getScene()?.addChild(n);
    }

    update(dt: number) {
        this.t += dt;
        const s = 1 + Math.sin(this.t * 4) * 0.12;
        this.node.setScale(s, s, 1);
        const pl = GameManager.inst?.player;
        if (pl && Vec3.distance(this.node.worldPosition, pl.worldPosition) < 30) {
            GameManager.inst?.pickup(this.item);
            this.node.destroy();
        }
    }
}
