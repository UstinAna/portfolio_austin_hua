App({
  globalData: {
    // default place radii in meters
    radii: {
      home: 300,
      work: 300,
      laojia: 5000 // hometown is a wider area, not one exact point
    }
  },

  onLaunch() {
    // seed empty structures the first time the app ever runs
    if (!wx.getStorageSync('events')) {
      wx.setStorageSync('events', []);
    }
    if (!wx.getStorageSync('places')) {
      wx.setStorageSync('places', {
        home: null,   // { name, latitude, longitude }
        work: null,
        laojia: null
      });
    }
  }
});
