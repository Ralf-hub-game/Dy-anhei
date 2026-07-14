/**
 * HUD —— 平视显示（挂在 Canvas 下）
 * 显示：血条 / 关键属性 / 击杀·波次·背包 / 死亡提示。
 * 全部用 Graphics + Label（系统字体），零美术资源。
 */
import { _decorator, Component, Node, Color, Graphics, Label, UITransform } from 'cc';
import { GameManager } from '../core/GameManager';

const { ccclass } = _decorator;

@ccclass('HUD')
export class HUD extends Component {
    public player: Node | null = null;
    private bar!: Graphics;
    private statsTxt!: Label;
    private infoTxt!: Label;
    private overTxt!: Label;

    start() {
        const ut = this.node.parent?.getComponent(UITransform);
        const w = ut ? ut.width : 960;
        const h = ut ? ut.height : 640;

        const barNode = new Node('Bar'); barNode.setParent(this.node);
        barNode.setPosition(-w / 2 + 20, h / 2 - 30, 0);
        this.bar = barNode.addComponent(Graphics);

        const sNode = new Node('Stats'); sNode.setParent(this.node);
        sNode.setPosition(-w / 2 + 20, h / 2 - 72, 0);
        this.statsTxt = sNode.addComponent(Label);
        this.statsTxt.fontSize = 18; this.statsTxt.color = new Color(255, 255, 255);

        const iNode = new Node('Info'); iNode.setParent(this.node);
        iNode.setPosition(-w / 2 + 20, h / 2 - 100, 0);
        this.infoTxt = iNode.addComponent(Label);
        this.infoTxt.fontSize = 18; this.infoTxt.color = new Color(180, 220, 255);

        const oNode = new Node('Over'); oNode.setParent(this.node);
        oNode.setPosition(0, 40, 0);
        this.overTxt = oNode.addComponent(Label);
        this.overTxt.fontSize = 40; this.overTxt.color = new Color(255, 90, 90);
        this.overTxt.string = '';
    }

    update() {
        const p = this.player?.getComponent('Player') as any;
        const gm = GameManager.inst;
        if (!p || !gm) return;

        const g = this.bar;
        g.clear();
        const bw = 240, bh = 18;
        g.fillColor = new Color(60, 20, 20); g.rect(0, 0, bw, bh); g.fill();
        const ratio = Math.max(0, p.hp / p.stats.maxHp);
        g.fillColor = new Color(220, 60, 60); g.rect(0, 0, bw * ratio, bh); g.fill();

        this.statsTxt.string =
            `生命 ${Math.ceil(p.hp)}/${Math.round(p.stats.maxHp)}  ` +
            `伤害 ${p.stats.damage.toFixed(0)}  攻速 ${p.stats.attackSpeed.toFixed(2)}  ` +
            `暴击 ${(p.stats.critChance * 100).toFixed(0)}%  护甲 ${p.stats.armor.toFixed(0)}`;
        this.infoTxt.string =
            `击杀 ${gm.killCount}   波次 ${gm.wave}   背包 ${gm.inventory.length}  ` +
            `(Q旋风斩 / E冲刺斩)`;
        this.overTxt.string = gm.gameOver ? '你死了 — 重新预览恢复' : '';
    }
}
