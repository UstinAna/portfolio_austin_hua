const util = require('../../utils/util.js');

Page({
  data: {
    title: '',
    date: util.formatDate(new Date()),
    note: ''
  },

  onTitleInput(e) {
    this.setData({ title: e.detail.value });
  },

  onNoteInput(e) {
    this.setData({ note: e.detail.value });
  },

  onDateChange(e) {
    this.setData({ date: e.detail.value });
  },

  save() {
    const { title, date, note } = this.data;
    if (!title.trim()) {
      wx.showToast({ title: '请输入事件名称', icon: 'none' });
      return;
    }
    if (!date) {
      wx.showToast({ title: '请选择日期', icon: 'none' });
      return;
    }

    const events = wx.getStorageSync('events') || [];
    events.push({
      id: `${Date.now()}`,
      title: title.trim(),
      date,
      note: note.trim(),
      createdAt: Date.now()
    });
    wx.setStorageSync('events', events);

    wx.showToast({ title: '已添加', icon: 'success' });
    setTimeout(() => wx.navigateBack(), 400);
  }
});
