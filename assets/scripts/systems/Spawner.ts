/**
 * Spawner —— 波次刷怪
 * 每波按等级生成 N 个敌人（对象池复用），在玩家周围环形随机出生；
 * 本波清空后进入下一波（等级+1）。维护 GameManager.enemies 活列表供玩家寻敌。
 */
import { _decorator, Component, Node, director } from 'cc';
import { GameManager } from '../core/GameManager';
import { Enemy } from '../entities/Enemy';
import { Pool } from '../core/Pool';

const { ccclass, property } = _decorator;

@ccclass('Spawner')
export class Spawner extends Component {
    @property({ type: Node }) public player: Node | null = null;
    private pool!: Pool<Node>;

    private spawnTimer = 0;
    private toSpawn = 0;
    private level = 1;

    onLoad() {
        this.pool = new Pool<Node>(
            () => { const n = new Node('Enemy'); n.addComponent(Enemy); return n; },
            (n) => { (n.getComponent(Enemy) as Enemy).resetState(); n.setPosition(9999, 9999, 0); },
        );
    }

    start() { this.startWave(); }

    private startWave() {
        this.level = GameManager.inst ? GameManager.inst.wave : 1;
        this.toSpawn = 6 + this.level * 2;
        this.spawnTimer = 0;
    }

    update(dt: number) {
        const alive = GameManager.inst ? GameManager.inst.enemies.length : 0;
        if (this.toSpawn <= 0) {
            if (alive === 0) {
                if (GameManager.inst) GameManager.inst.nextWave();
                this.startWave();
            }
            return;
        }
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0) {
            this.spawnOne();
            this.toSpawn--;
            this.spawnTimer = 0.6;
        }
    }

    private spawnOne() {
        const e = this.pool.get();
        const enemy = e.getComponent(Enemy) as Enemy;
        const ang = Math.random() * Math.PI * 2;
        const r = 380 + Math.random() * 160;
        const px = this.player ? this.player.worldPosition.x : 0;
        const py = this.player ? this.player.worldPosition.y : 0;
        e.setPosition(px + Math.cos(ang) * r, py + Math.sin(ang) * r, 0);
        enemy.spawn(this.level, this.player!);
        enemy.onDeath = () => {
            const list = GameManager.inst?.enemies;
            if (list) { const i = list.indexOf(e); if (i >= 0) list.splice(i, 1); }
            this.pool.put(e);
        };
        if (GameManager.inst) GameManager.inst.enemies.push(e);
        if (!e.parent) director.getScene()?.addChild(e);
    }
}
