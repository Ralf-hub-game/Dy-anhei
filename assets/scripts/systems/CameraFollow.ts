/**
 * CameraFollow —— 俯视相机跟随（挂在游戏相机节点上）
 * 每帧把相机 x/y 平滑追随目标，z 保持不变。
 */
import { _decorator, Component, Node } from 'cc';

const { ccclass, property } = _decorator;

@ccclass('CameraFollow')
export class CameraFollow extends Component {
    @property({ type: Node }) public target: Node | null = null;
    @property public smooth = 0.12;

    update() {
        if (!this.target) return;
        const tp = this.target.worldPosition;
        const cp = this.node.worldPosition;
        const nx = cp.x + (tp.x - cp.x) * this.smooth;
        const ny = cp.y + (tp.y - cp.y) * this.smooth;
        this.node.setPosition(nx, ny, cp.z);
    }
}
