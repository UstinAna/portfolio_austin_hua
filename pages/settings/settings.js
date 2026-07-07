Page({
  data: {
    forms: {
      home: { name: '家', latitude: '', longitude: '' },
      work: { name: '公司', latitude: '', longitude: '' },
      laojia: { name: '老家', latitude: '', longitude: '' }
    }
  },

  onShow() {
    const saved = wx.getStorageSync('places') || {};
    const forms = { ...this.data.forms };
    ['home', 'work', 'laojia'].forEach(key => {
      if (saved[key]) {
        forms[key] = {
          name: saved[key].name || forms[key].name,
          latitude: String(saved[key].latitude),
          longitude: String(saved[key].longitude)
        };
      }
    });
    this.setData({ forms });
  },

  onNameInput(e) {
    const key = e.currentTarget.dataset.place;
    this.setData({ [`forms.${key}.name`]: e.detail.value });
  },

  onLatInput(e) {
    const key = e.currentTarget.dataset.place;
    this.setData({ [`forms.${key}.latitude`]: e.detail.value });
  },

  onLngInput(e) {
    const key = e.currentTarget.dataset.place;
    this.setData({ [`forms.${key}.longitude`]: e.detail.value });
  },

  useCurrentLocation(e) {
    const key = e.currentTarget.dataset.place;
    wx.showLoading({ title: '定位中…' });
    wx.getLocation({
      type: 'gcj02',
      success: (res) => {
        this.setData({
          [`forms.${key}.latitude`]: String(res.latitude),
          [`forms.${key}.longitude`]: String(res.longitude)
        });
        wx.hideLoading();
        wx.showToast({ title: '已获取当前位置', icon: 'success' });
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({ title: '定位失败，请检查权限', icon: 'none' });
      }
    });
  },

  save() {
    const { forms } = this.data;
    const places = {};
    let hasAny = false;

    ['home', 'work', 'laojia'].forEach(key => {
      const f = forms[key];
      const lat = parseFloat(f.latitude);
      const lng = parseFloat(f.longitude);
      if (!isNaN(lat) && !isNaN(lng)) {
        places[key] = { name: f.name || key, latitude: lat, longitude: lng };
        hasAny = true;
      } else {
        places[key] = null;
      }
    });

    if (!hasAny) {
      wx.showToast({ title: '请至少设置一个地点', icon: 'none' });
      return;
    }

    wx.setStorageSync('places', places);
    wx.showToast({ title: '已保存', icon: 'success' });
    setTimeout(() => wx.navigateBack(), 400);
  }
});
