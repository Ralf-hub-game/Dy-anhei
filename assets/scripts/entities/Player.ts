/**
 * Player —— 玩家实体
 * 行为：WASD/摇杆移动；自动攻击射程内最近敌人（暗黑-like 刷子手感）；
 *       朝向最近敌人；Q/E 释放技能；受击扣血；捡到装备后重算最终属性。
 * 全部用 Graphics 几何占位，无需美术资源。
 */
import { _decorator, Component, Node, Vec3, Color, Graphics } from 'cc';
import { InputCtl } from '../core/InputCtl';
import { GameManager, EquipItem } from '../core/GameManager';
import { BASE_STATS, cloneStats, applyAffix, StatKey, StatBlock } from '../combat/Stats';

const { ccclass } = _decorator;

@ccclass('Player')
export class Player extends Component {
    public stats: StatBlock = cloneStats(BASE_STATS);
    public hp = BASE_STATS.maxHp;
    public attackRange = 95;
    public isDead = false;

    private attackCd = 0;
    private skillCd = [0, 0];     // skill1 / skill2 冷却计时

    start() {
        if (GameManager.inst) GameManager.inst.player = this.node;
        this.hp = this.stats.maxHp;
    }

    update(dt: number) {
        if (this.isDead) return;

        const input = InputCtl.inst;
        const dir = input ? input.moveDir : null;

        // 移动
        if (dir && dir.lengthSqr() > 0) {
            const step = this.stats.moveSpeed * dt;
            this.node.setPosition(
                this.node.position.x + dir.x * step,
                this.node.position.y + dir.y * step,
                0,
            );
        }

        // 朝向最近敌人（无敌人则保持）
        const near = this.findNearestEnemy(this.attackRange * 3);
        if (near) {
            const a = Math.atan2(near.worldPosition.y - this.node.worldPosition.y,
                near.worldPosition.x - this.node.worldPosition.x);
            this.node.angle = a * 180 / Math.PI;
        }

        // 自动普攻
        this.attackCd -= dt;
        if (this.attackCd <= 0 && near) {
            this.doAttack(near);
            this.attackCd = 1 / this.stats.attackSpeed;
        }

        // 技能
        if (input) {
            const s = input.consumeSkill();
            if (s === 1) this.castSkill(1);
            else if (s === 2) this.castSkill(2);
        }
        this.skillCd[0] = Math.max(0, this.skillCd[0] - dt);
        this.skillCd[1] = Math.max(0, this.skillCd[1] - dt);
    }

    private findNearestEnemy(maxDist: number): Node | null {
        const list = GameManager.inst?.enemies;
        if (!list) return null;
        let best: Node | null = null;
        let bestD = maxDist;
        for (const e of list) {
            if (!e.active) continue;
            const d = Vec3.distance(this.node.worldPosition, e.worldPosition);
            if (d < bestD) { bestD = d; best = e; }
        }
        return best;
    }

    private doAttack(target: Node) {
        const crit = Math.random() < this.stats.critChance;
        const dmg = this.stats.damage * (crit ? this.stats.critDamage : 1);
        const enemy = target.getComponent('Enemy') as any;
        enemy?.takeDamage(dmg, crit);
        // 攻击特效：目标处短促闪白
        this.spawnFx(target.worldPosition, 22, crit ? new Color(255, 240, 120) : new Color(220, 230, 255), 0.12);
    }

    private castSkill(slot: number) {
        if (slot === 1) {
            if (this.skillCd[0] > 0) return;
            // 旋风斩：对范围内所有敌人造成 150% 伤害
            this.skillCd[0] = 3.5;
            const R = this.attackRange * 2.3;
            this.spawnFx(this.node.worldPosition, R, new Color(120, 220, 255), 0.25);
            for (const e of (GameManager.inst?.enemies ?? [])) {
                if (e.active && Vec3.distance(this.node.worldPosition, e.worldPosition) <= R) {
                    const crit = Math.random() < this.stats.critChance;
                    const dmg = this.stats.damage * 1.5 * (crit ? this.stats.critDamage : 1);
                    (e.getComponent('Enemy') as any)?.takeDamage(dmg, crit);
                }
            }
        } else if (slot === 2) {
            if (this.skillCd[1] > 0) return;
            // 冲刺斩：朝当前朝向突进并造成 120% 伤害
            this.skillCd[1] = 5;
            const dir = new Vec3(Math.cos(this.node.angle * Math.PI / 180), Math.sin(this.node.angle * Math.PI / 180), 0);
            const dash = 160;
            this.node.setPosition(
                this.node.position.x + dir.x * dash,
                this.node.position.y + dir.y * dash,
                0,
            );
            this.spawnFx(this.node.worldPosition, 40, new Color(180, 140, 255), 0.2);
            for (const e of (GameManager.inst?.enemies ?? [])) {
                if (e.active && Vec3.distance(this.node.worldPosition, e.worldPosition) <= this.attackRange) {
                    (e.getComponent('Enemy') as any)?.takeDamage(this.stats.damage * 1.2, false);
                }
            }
        }
    }

    public takeDamage(amount: number) {
        if (this.isDead) return;
        const reduce = Math.min(0.7, this.stats.armor / (this.stats.armor + 80));
        this.hp -= amount * (1 - reduce);
        if (this.hp <= 0) this.die();
    }

    private die() {
        this.isDead = true;
        if (GameManager.inst) (GameManager.inst as any).gameOver = true;
        // 玩家变灰
        const g = this.getComponent(Graphics);
        if (g) { g.clear(); g.fillColor = new Color(120, 120, 120); g.circle(0, 0, 18); g.fill(); }
    }

    /** 拾取装备后，依据背包重算最终属性（保留当前血量比例） */
    public recomputeStats(inv: EquipItem[]) {
        const base = cloneStats(BASE_STATS);
        const bySlot = new Map<string, EquipItem>();
        for (const it of inv) {
            const cur = bySlot.get(it.slot);
            if (!cur || it.power > cur.power) bySlot.set(it.slot, it);
        }
        for (const it of bySlot.values()) {
            for (const a of it.affixes) applyAffix(base, a.key as StatKey, a.value, a.pct);
        }
        const ratio = this.stats.maxHp > 0 ? this.hp / this.stats.maxHp : 1;
        this.stats = base;
        this.hp = Math.min(this.stats.maxHp, this.stats.maxHp * ratio);
    }

    /** 生成一个临时消失的特效圈 */
    private spawnFx(pos: Vec3, radius: number, color: Color, life: number) {
        const fx = new Node('Fx');
        fx.setPosition(pos.x, pos.y, 5);
        const g = fx.addComponent(Graphics);
        g.lineWidth = 3;
        g.strokeColor = color;
        g.circle(0, 0, radius);
        g.stroke();
        this.node.parent?.addChild(fx);
        setTimeout(() => { if (fx.isValid) fx.destroy(); }, life * 1000);
    }
}
