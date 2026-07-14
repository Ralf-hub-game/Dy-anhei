/**
 * Pool —— 轻量对象池
 * 用于复用敌人 / 掉落物节点，避免频繁 new Node 造成的 GC 抖动。
 * factory: 创建新节点的工厂；reset: 回收时重置状态（归位/隐藏）。
 */
import { Node } from 'cc';

export class Pool<T extends Node> {
    private free: T[] = [];

    constructor(
        private factory: () => T,
        private reset: (n: T) => void,
    ) {}

    get(): T {
        const n = this.free.pop() || this.factory();
        n.active = true;
        return n;
    }

    put(n: T) {
        this.reset(n);
        n.active = false;
        this.free.push(n);
    }

    get size() { return this.free.length; }
}
