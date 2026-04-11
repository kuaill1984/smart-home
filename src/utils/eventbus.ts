/**
 * 房间管理相关事件总线
 * 用于房间数据更新等事件的发布与订阅
 * 用法：
 * eventBus.on('roomDataUpdated', callback)
 * eventBus.emit('roomDataUpdated')
 */
import mitt, { type Emitter } from 'mitt'

// 定义事件类型映射
type Events = {
  // 房间数据更新事件 - 无参数
  roomDataUpdated: void
}

// 创建类型安全的事件总线实例
const eventBus: Emitter<Events> = mitt<Events>()

export { eventBus }