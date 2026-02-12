/**
 * 玩家属性系统
 * 路径: assets/scripts/gameplay/PlayerStats.ts
 */

import { EventBus } from '../core/EventBus';

// 属性定义
export interface IPlayerStats {
  reputation: number;      // 面子值 0-100
  sanity: number;          // 耐心值 0-100
  redPacket: number;       // 红包值 (无上限)
  charm: number;           // 魅力加成 (百分比)
}

// 运行时数据
export class PlayerStats {
  private _data: IPlayerStats;
  private _maxSanity: number = 100;
  private _maxReputation: number = 100;
  
  // 事件定义
  public static readonly EVENT_CHANGE = 'stats_change';
  public static readonly EVENT_SANITY_ZERO = 'sanity_zero';
  public static readonly EVENT_REPUTATION_ZERO = 'reputation_zero';
  
  constructor() {
    this._data = {
      reputation: 50,
      sanity: 100,
      redPacket: 0,
      charm: 0
    };
  }
  
  /**
   * 修改属性 (带事件通知)
   * @param delta 属性变化值
   */
  public modify(delta: Partial<IPlayerStats>): void {
    const oldSanity = this._data.sanity;
    const oldReputation = this._data.reputation;
    
    // 应用变化
    if (delta.reputation !== undefined) {
      this._data.reputation += delta.reputation;
    }
    if (delta.sanity !== undefined) {
      this._data.sanity += delta.sanity;
    }
    if (delta.redPacket !== undefined) {
      this._data.redPacket += delta.redPacket;
    }
    if (delta.charm !== undefined) {
      this._data.charm += delta.charm;
    }
    
    // 边界检查
    this._data.sanity = Math.max(0, Math.min(this._maxSanity, this._data.sanity));
    this._data.reputation = Math.max(0, Math.min(this._maxReputation, this._data.reputation));
    this._data.redPacket = Math.max(0, this._data.redPacket);
    this._data.charm = Math.max(0, this._data.charm);
    
    // 事件触发
    EventBus.emit(PlayerStats.EVENT_CHANGE, this._data);
    
    // 理智归零检测
    if (oldSanity > 0 && this._data.sanity <= 0) {
      EventBus.emit(PlayerStats.EVENT_SANITY_ZERO);
    }
    
    // 面子归零检测
    if (oldReputation > 0 && this._data.reputation <= 0) {
      EventBus.emit(PlayerStats.EVENT_REPUTATION_ZERO);
    }
  }
  
  /**
   * 直接设置属性值
   * @param values 要设置的属性值
   */
  public set(values: Partial<IPlayerStats>): void {
    Object.assign(this._data, values);
    
    // 边界检查
    this._data.sanity = Math.max(0, Math.min(this._maxSanity, this._data.sanity));
    this._data.reputation = Math.max(0, Math.min(this._maxReputation, this._data.reputation));
    this._data.redPacket = Math.max(0, this._data.redPacket);
    this._data.charm = Math.max(0, this._data.charm);
    
    EventBus.emit(PlayerStats.EVENT_CHANGE, this._data);
  }
  
  /**
   * 获取当前属性数据
   */
  public get data(): Readonly<IPlayerStats> { 
    return this._data; 
  }
  
  /**
   * 重置属性
   */
  public reset(): void {
    this._data = {
      reputation: 50,
      sanity: 100,
      redPacket: 0,
      charm: 0
    };
    EventBus.emit(PlayerStats.EVENT_CHANGE, this._data);
  }
  
  /**
   * 检查是否存活
   */
  public isAlive(): boolean {
    return this._data.sanity > 0 && this._data.reputation > 0;
  }
}
