/**
 * 事件总线 - 全局事件管理
 * 路径: assets/scripts/core/EventBus.ts
 */

export class EventBus {
    private static _events: Map<string, Array<{ callback: Function; target: any }>> = new Map();
    
    /**
     * 订阅事件
     * @param event 事件名称
     * @param callback 回调函数
     * @param target 回调函数绑定的目标对象
     */
    public static on(event: string, callback: Function, target?: any) {
        if (!this._events.has(event)) {
            this._events.set(event, []);
        }
        const list = this._events.get(event);
        list.push({ callback: callback.bind(target), target });
    }
    
    /**
     * 取消订阅
     * @param event 事件名称
     * @param callback 回调函数
     * @param target 回调函数绑定的目标对象
     */
    public static off(event: string, callback: Function, target?: any) {
        const list = this._events.get(event);
        if (!list) return;
        
        const index = list.findIndex(item => 
            item.callback === callback && item.target === target
        );
        if (index !== -1) {
            list.splice(index, 1);
        }
    }
    
    /**
     * 触发事件
     * @param event 事件名称
     * @param args 传递的参数
     */
    public static emit(event: string, ...args: any[]) {
        const list = this._events.get(event);
        if (list) {
            list.forEach(item => {
                try {
                    item.callback(...args);
                } catch (e) {
                    console.error(`EventBus emit error on ${event}:`, e);
                }
            });
        }
    }
    
    /**
     * 移除目标对象的所有事件监听
     * @param target 目标对象
     */
    public static offAll(target: any) {
        this._events.forEach((list, event) => {
            const filtered = list.filter(item => item.target !== target);
            this._events.set(event, filtered);
        });
    }
    
    /**
     * 清空所有事件
     */
    public static clear() {
        this._events.clear();
    }
}
