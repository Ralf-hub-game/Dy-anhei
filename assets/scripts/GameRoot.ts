/**
 * GameRoot —— 场景引导脚本
 * 作用：在运行时用代码创建出可玩的最小场景（相机 / 地面 / 玩家 / 刷怪器 / HUD），
 *       不依赖任何美术资源（所有实体用 Graphics 绘制几何占位）。
 *
 * 使用方式：在 Cocos Creator 新建一个 2D 场景，在层级管理器新建一个空节点，
 *           把本脚本挂上去，点击运行即可看到战斗切片。
 */
import { _decorator, Component, Node, find, Canvas, Camera, UITransform, Graphics, Color, director } from 'cc';
import { Player } from './entities/Player';
import { Spawner } from './systems/Spawner';
import { HUD } from './ui/HUD';
import { CameraFollow } from './systems/CameraFollow';
import { GameManager } from './core/GameManager';
import { InputCtl } from './core/InputCtl';

const { ccclass } = _decorator;

@ccclass('GameRoot')
export class GameRoot extends Component {
    public static inst: GameRoot | null = null;
    public player: Node | null = null;
    public cameraNode: Node | null = null;

    onLoad() {
        GameRoot.inst = this;
    }

    start() {
        this.setupInput();
        this.setupGameManager();
        this.setupCamera();
        this.setupGround();
        this.setupPlayer();
        this.setupSpawner();
        this.setupHUD();
    }

    /** 输入管理（键盘 + 触摸摇杆），全局单例 */
    private setupInput() {
        let inputNode = find('InputCtl');
        if (!inputNode) {
            inputNode = new Node('InputCtl');
            inputNode.addComponent(InputCtl);
            this.node.addChild(inputNode);
        }
    }

    /** 全局游戏状态：击杀数、波次、背包、装备加成 */
    private setupGameManager() {
        let gm = find('GameManager');
        if (!gm) {
            gm = new Node('GameManager');
            gm.addComponent(GameManager);
            this.node.addChild(gm);
        }
    }

    /** 游戏相机：优先复用场景自带相机，否则新建正交相机并挂跟随脚本 */
    private setupCamera() {
        this.cameraNode = find('GameCamera') || find('Main Camera') || find('Canvas/Camera');
        if (!this.cameraNode) {
            this.cameraNode = new Node('GameCamera');
            const cam = this.cameraNode.addComponent(Camera);
            cam.projection = Camera.ProjectionType.ORTHO;
            this.cameraNode.setPosition(0, 0, 1000);
            director.getScene()!.addChild(this.cameraNode);
        }
        const follow = this.cameraNode.getComponent(CameraFollow) || this.cameraNode.addComponent(CameraFollow);
        if (this.player) follow.target = this.player;
    }

    /** 暗色地面 + 网格，营造暗黑氛围 */
    private setupGround() {
        const ground = new Node('Ground');
        const g = ground.addComponent(Graphics);
        g.fillColor = new Color(24, 22, 28);
        g.rect(-1600, -1600, 3200, 3200);
        g.fill();
        g.lineWidth = 1;
        g.strokeColor = new Color(46, 44, 54);
        for (let i = -1600; i <= 1600; i += 100) {
            g.moveTo(i, -1600); g.lineTo(i, 1600);
            g.moveTo(-1600, i); g.lineTo(1600, i);
        }
        g.stroke();
        ground.setPosition(0, 0, -10);
        this.node.addChild(ground);
    }

    /** 玩家：亮蓝圆 + 白色朝向三角。属性/战斗逻辑在 Player.ts */
    private setupPlayer() {
        const node = new Node('Player');
        node.setPosition(0, 0, 0);
        const g = node.addComponent(Graphics);
        g.fillColor = new Color(90, 200, 255);
        g.circle(0, 0, 18);
        g.fill();
        g.fillColor = new Color(235, 245, 255);
        g.moveTo(18, 0); g.lineTo(7, -8); g.lineTo(7, 8); g.close(); g.fill();
        node.addComponent(Player);
        this.node.addChild(node);
        this.player = node;
        if (this.cameraNode) {
            const follow = this.cameraNode.getComponent(CameraFollow);
            if (follow) follow.target = node;
        }
    }

    /** 刷怪器：波次生成敌人，引用玩家用于 AI 寻敌 */
    private setupSpawner() {
        const node = new Node('Spawner');
        const spawner = node.addComponent(Spawner);
        spawner.player = this.player;
        this.node.addChild(node);
    }

    /** HUD：挂在 Canvas 下，显式拿到玩家与 GameManager 引用 */
    private setupHUD() {
        let canvas = find('Canvas');
        if (!canvas) {
            canvas = new Node('Canvas');
            canvas.addComponent(Canvas);
            canvas.addComponent(UITransform);
            this.node.addChild(canvas);
        }
        const hud = new Node('HUD');
        const hudComp = hud.addComponent(HUD);
        hudComp.player = this.player;
        hud.setParent(canvas);
    }
}
