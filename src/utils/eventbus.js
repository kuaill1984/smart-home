/**
 * 房间管理相关事件总线
 * 用于房间数据更新等事件的发布与订阅
 * 用法：
 * eventBus.on('roomDataUpdated', callback)
 * eventBus.emit('roomDataUpdated')
 */
import mitt from 'mitt';
// 创建类型安全的事件总线实例
const eventBus = mitt();
export { eventBus };
//# sourceMappingURL=eventbus.js.map