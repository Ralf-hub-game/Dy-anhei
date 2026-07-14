/**
 * Enemy —— 敌人实体
 * 行为：朝玩家移动，进入贴身距离后周期攻击；受击按护甲减伤并闪白；
 *       死亡时掉落装备并触发 onDeath（Spawner 负责回收复用）。
 */
import { _decorator, Component, Node, Vec3, Color, Graphics } from 'cc';
import { GameManager } from '../core/GameManager';
import { Drop } from './Drop';
import { generateLoot } from '../combat/LootGen';

const { ccclass } = _decorator;

@ccclass('Enemy')
export class Enemy extends Component {
    public hp = 40;
    public maxHp = 40;
    public damage = 8;
    public armor = 5;
    public speed = 90;
    public level = 1;
    public isDead = false;
    public player: Node | null = null;
    public onDeath?: () => void;

    private attackCd = 0;

    spawn(level: number, player: Node) {
        this.level = level;
        this.player = player;
        this.maxHp = 30 + level * 12;
        this.hp = this.maxHp;
        this.damage = 6 + level * 2;
        this.armor = 3 + level;
        this.speed = 80 + level * 4;
        this.isDead = false;
        this.attackCd = 0;
        this.node.active = true;
        this.redraw();
    }

    /** 对象池回收时重置（不销毁节点） */
    resetState() {
        this.isDead = false;
        this.attackCd = 0;
        this.player = null;
    }

    private redraw() {
        let g = this.getComponent(Graphics);
        if (!g) g = this.addComponent(Graphics);
        g.clear();
        g.fillColor = new Color(210, 70, 70);
        g.circle(0, 0, 16);
        g.fill();
    }

    update(dt: number) {
        if (this.isDead || !this.player) return;
        const pp = this.player.worldPosition;
        const ep = this.node.worldPosition;
        const dx = pp.x - ep.x, dy = pp.y - ep.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 24) {
            const inv = 1 / (dist || 1);
            this.node.setPosition(ep.x + dx * inv * this.speed * dt, ep.y + dy * inv * this.speed * dt, 0);
            this.node.angle = Math.atan2(dy, dx) * 180 / Math.PI;
        } else {
            this.attackCd -= dt;
            if (this.attackCd <= 0) {
                (this.player.getComponent('Player') as any)?.takeDamage(this.damage);
                this.attackCd = 1.0;
            }
        }
    }

    takeDamage(amount: number, _crit = false) {
        if (this.isDead) return;
        const reduce = Math.min(0.7, this.armor / (this.armor + 80));
        this.hp -= amount * (1 - reduce);
        this.flash();
        if (this.hp <= 0) this.die();
    }

    private flash() {
        const g = this.getComponent(Graphics);
        if (!g) return;
        g.clear();
        g.fillColor = new Color(255, 230, 230);
        g.circle(0, 0, 16);
        g.fill();
        this.scheduleOnce(() => { if (!this.isDead) this.redraw(); }, 0.08);
    }

    die() {
        if (this.isDead) return;
        this.isDead = true;
        GameManager.inst?.addKill();
        Drop.spawn(this.node.worldPosition, generateLoot(this.level));
        this.onDeath?.();
    }
}
