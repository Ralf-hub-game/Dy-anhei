/**
 * InputCtl —— 输入管理（单例）
 * 移动：WASD / 方向键（PC），单指拖动（触摸摇杆，抖音单手友好）
 * 技能：Q / E（PC），或 HUD 上的技能按钮（触摸，调用 queueSkill）
 * 普攻：自动攻击射程内最近敌人（暗黑-like 刷子手感，无需按键）
 */
import { _decorator, Component, Vec2, input, Input, KeyCode, EventKeyboard, EventTouch } from 'cc';

const { ccclass } = _decorator;

@ccclass('InputCtl')
export class InputCtl extends Component {
    public static inst: InputCtl | null = null;

    public moveDir = new Vec2(0, 0);       // 归一化移动方向
    private keys = new Set<number>();
    private skillQueue: number[] = [];
    private touchId = -1;
    private touchStart = new Vec2();
    private touchMax = 60;                 // 摇杆最大半径（像素）
    private qHeld = false;
    private eHeld = false;

    onLoad() {
        InputCtl.inst = this;
        input.on(Input.EventType.KEY_DOWN, this.onKeyDown, this);
        input.on(Input.EventType.KEY_UP, this.onKeyUp, this);
        input.on(Input.EventType.TOUCH_START, this.onTouchStart, this);
        input.on(Input.EventType.TOUCH_MOVE, this.onTouchMove, this);
        input.on(Input.EventType.TOUCH_END, this.onTouchEnd, this);
        input.on(Input.EventType.TOUCH_CANCEL, this.onTouchEnd, this);
    }

    onDestroy() {
        input.off(Input.EventType.KEY_DOWN, this.onKeyDown, this);
        input.off(Input.EventType.KEY_UP, this.onKeyUp, this);
        input.off(Input.EventType.TOUCH_START, this.onTouchStart, this);
        input.off(Input.EventType.TOUCH_MOVE, this.onTouchMove, this);
        input.off(Input.EventType.TOUCH_END, this.onTouchEnd, this);
        input.off(Input.EventType.TOUCH_CANCEL, this.onTouchEnd, this);
    }

    private onKeyDown(e: EventKeyboard) { this.keys.add(e.keyCode); }
    private onKeyUp(e: EventKeyboard) { this.keys.delete(e.keyCode); }

    private onTouchStart(e: EventTouch) {
        if (this.touchId !== -1) return;
        this.touchId = e.getID();
        const p = e.getLocation();
        this.touchStart.set(p.x, p.y);
    }
    private onTouchMove(e: EventTouch) {
        if (e.getID() !== this.touchId) return;
        const p = e.getLocation();
        const dx = p.x - this.touchStart.x;
        const dy = p.y - this.touchStart.y;
        const v = new Vec2(dx, dy).multiplyScalar(1 / this.touchMax);
        if (v.length() > 1) v.normalize();
        this.moveDir.set(v.x, v.y);
    }
    private onTouchEnd(e: EventTouch) {
        if (e.getID() !== this.touchId) return;
        this.touchId = -1;
        this.moveDir.set(0, 0);
    }

    update() {
        if (this.touchId !== -1) return;   // 触摸时由摇杆控制
        let x = 0, y = 0;
        if (this.keys.has(KeyCode.KEY_A) || this.keys.has(KeyCode.LEFT)) x -= 1;
        if (this.keys.has(KeyCode.KEY_D) || this.keys.has(KeyCode.RIGHT)) x += 1;
        if (this.keys.has(KeyCode.KEY_W) || this.keys.has(KeyCode.UP)) y += 1;
        if (this.keys.has(KeyCode.KEY_S) || this.keys.has(KeyCode.DOWN)) y -= 1;
        const v = new Vec2(x, y);
        if (v.length() > 0) v.normalize();
        this.moveDir.set(v.x, v.y);

        // 技能边沿触发（按下当帧入队一次）
        if (this.keys.has(KeyCode.KEY_Q)) { if (!this.qHeld) { this.queueSkill(1); this.qHeld = true; } }
        else this.qHeld = false;
        if (this.keys.has(KeyCode.KEY_E)) { if (!this.eHeld) { this.queueSkill(2); this.eHeld = true; } }
        else this.eHeld = false;
    }

    /** HUD 技能按钮调用 */
    queueSkill(slot: number) { if (slot === 1 || slot === 2) this.skillQueue.push(slot); }
    /** Player 每帧消费一次技能触发 */
    consumeSkill(): number {
        return this.skillQueue.length > 0 ? this.skillQueue.shift()! : 0;
    }
}
