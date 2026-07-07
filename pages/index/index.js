const util = require('../../utils/util.js');
const app = getApp();

Page({
  data: {
    events: [],       // enriched events for display
    gaps: [],          // distances (in days) between consecutive events
    statusLoading: true,
    statusIcon: '📍',
    statusText: '正在定位…',
    statusDetail: '',
    hasPlaces: false
  },

  onShow() {
    this.loadEvents();
    this.checkPlacesConfigured();
    this.refreshLocationStatus();
  },

  onPullDownRefresh() {
    this.loadEvents();
    this.refreshLocationStatus();
    wx.stopPullDownRefresh();
  },

  // ---- Events list + gaps ----

  loadEvents() {
    const raw = wx.getStorageSync('events') || [];
    const today = new Date();

    const sorted = [...raw].sort((a, b) => new Date(a.date) - new Date(b.date));

    const enriched = sorted.map(ev => {
      const d = new Date(ev.date);
      const offset = util.daysBetween(today, d);
      return {
        ...ev,
        offsetLabel: util.describeOffset(offset),
        isPast: offset < 0,
        isToday: offset === 0
      };
    });

    // distance (in days) between each event and the next one, chronologically
    const gaps = [];
    for (let i = 0; i < sorted.length - 1; i++) {
      const d1 = new Date(sorted[i].date);
      const d2 = new Date(sorted[i + 1].date);
      gaps.push({
        from: sorted[i].title,
        to: sorted[i + 1].title,
        days: util.daysBetween(d1, d2)
      });
    }

    this.setData({ events: enriched, gaps });
  },

  goAddEvent() {
    wx.navigateTo({ url: '/pages/addEvent/addEvent' });
  },

  deleteEvent(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '删除事件',
      content: '确定要删除这个事件吗？',
      success: (res) => {
        if (res.confirm) {
          const raw = wx.getStorageSync('events') || [];
          wx.setStorageSync('events', raw.filter(ev => ev.id !== id));
          this.loadEvents();
        }
      }
    });
  },

  // ---- Location status ----

  checkPlacesConfigured() {
    const places = wx.getStorageSync('places') || {};
    const hasPlaces = !!(places.home || places.work || places.laojia);
    this.setData({ hasPlaces });
  },

  goSettings() {
    wx.navigateTo({ url: '/pages/settings/settings' });
  },

  refreshLocationStatus() {
    const places = wx.getStorageSync('places') || {};
    const radii = app.globalData.radii;

    if (!places.home && !places.work && !places.laojia) {
      this.setData({
        statusLoading: false,
        statusIcon: '⚙️',
        statusText: '还未设置常用地点',
        statusDetail: '去设置里添加 家 / 公司 / 老家 的位置'
      });
      return;
    }

    this.setData({ statusLoading: true, statusText: '正在定位…' });

    wx.getLocation({
      type: 'gcj02',
      success: (res) => {
        const { latitude, longitude } = res;
        const candidates = [];

        if (places.home) {
          candidates.push({
            key: 'home',
            icon: '🏠',
            label: '在家',
            dist: util.distanceMeters(latitude, longitude, places.home.latitude, places.home.longitude),
            radius: radii.home
          });
        }
        if (places.work) {
          candidates.push({
            key: 'work',
            icon: '🏢',
            label: '在公司',
            dist: util.distanceMeters(latitude, longitude, places.work.latitude, places.work.longitude),
            radius: radii.work
          });
        }
        if (places.laojia) {
          candidates.push({
            key: 'laojia',
            icon: '🏡',
            label: '在老家休息中',
            dist: util.distanceMeters(latitude, longitude, places.laojia.latitude, places.laojia.longitude),
            radius: radii.laojia
          });
        }

        // pick the nearest place that's within its own radius
        const inRange = candidates
          .filter(c => c.dist <= c.radius)
          .sort((a, b) => a.dist - b.dist)[0];

        if (inRange) {
          this.setData({
            statusLoading: false,
            statusIcon: inRange.icon,
            statusText: inRange.label,
            statusDetail: `距离该地点约 ${util.formatDistance(inRange.dist)}`
          });
        } else {
          // not near any saved place - show nearest one anyway for context
          const nearest = candidates.sort((a, b) => a.dist - b.dist)[0];
          this.setData({
            statusLoading: false,
            statusIcon: '🚶',
            statusText: '在外',
            statusDetail: nearest
              ? `距最近的常用地点（${nearest.label.replace('在', '')}）约 ${util.formatDistance(nearest.dist)}`
              : ''
          });
        }
      },
      fail: () => {
        this.setData({
          statusLoading: false,
          statusIcon: '❓',
          statusText: '无法获取位置',
          statusDetail: '请检查是否已授权定位权限'
        });
      }
    });
  }
});
