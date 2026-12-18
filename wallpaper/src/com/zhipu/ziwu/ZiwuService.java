package com.zhipu.ziwu;

import android.hardware.display.DisplayManager;
import android.hardware.display.VirtualDisplay;
import android.app.Presentation;
import android.service.wallpaper.WallpaperService;
import android.view.Surface;
import android.view.SurfaceHolder;
import android.view.ViewGroup;
import android.webkit.WebSettings;
import android.webkit.WebView;

/**
 * 子午流注动态壁纸引擎：
 * 将 assets/index.html（十二时辰养生罗盘）通过 WebView 渲染到
 * 虚拟屏幕（VirtualDisplay + Presentation），虚拟屏幕的 Surface
 * 即系统壁纸 Surface，从而实现网页级动态壁纸。
 */
public class ZiwuService extends WallpaperService {

  @Override
  public Engine onCreateEngine() {
    return new ZiwuEngine();
  }

  private class ZiwuEngine extends Engine {
    private VirtualDisplay vd;
    private Presentation pres;
    private WebView web;

    @Override
    public void onSurfaceCreated(SurfaceHolder holder) {
      setup(holder);
    }

    @Override
    public void onSurfaceChanged(SurfaceHolder holder, int format, int width, int height) {
      // 分辨率变化（旋转/换屏）时重建
      teardown();
      setup(holder);
    }

    @Override
    public void onVisibilityChanged(boolean visible) {
      // 熄屏隐藏渲染省电，亮屏恢复
      if (pres != null) {
        try {
          if (visible) pres.show(); else pres.hide();
        } catch (Throwable t) { /* 忽略 */ }
      }
    }

    @Override
    public void onDestroy() {
      teardown();
      super.onDestroy();
    }

    private void setup(SurfaceHolder holder) {
      if (vd != null) return;
      try {
        Surface sf = holder.getSurface();
        if (sf == null || !sf.isValid()) return;

        int w = holder.getSurfaceFrame().width();
        int h = holder.getSurfaceFrame().height();
        if (w <= 0 || h <= 0) { w = 412; h = 917; }
        int dpi = getResources().getDisplayMetrics().densityDpi;

        DisplayManager dm = (DisplayManager) getSystemService(DISPLAY_SERVICE);
        vd = dm.createVirtualDisplay(
            "ziwu-wallpaper", w, h, dpi, sf,
            DisplayManager.VIRTUAL_DISPLAY_FLAG_OWN_CONTENT_ONLY);
        if (vd == null) return;

        web = new WebView(ZiwuService.this);
        WebSettings st = web.getSettings();
        st.setJavaScriptEnabled(true);
        st.setAllowFileAccess(true);
        st.setUseWideViewPort(true);        // 使页面 meta viewport 生效
        st.setLoadWithOverviewMode(true);
        st.setSupportZoom(false);
        st.setCacheMode(WebSettings.LOAD_NO_CACHE);
        web.setBackgroundColor(0xFF0A1219);
        web.loadUrl("file:///android_asset/index.html");

        pres = new Presentation(ZiwuService.this, vd.getDisplay());
        pres.setContentView(web, new ViewGroup.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        pres.show();
      } catch (Throwable t) {
        // 兜底：虚拟屏创建失败时静默，系统回落到静态壁纸
      }
    }

    private void teardown() {
      try { if (pres != null) pres.dismiss(); } catch (Throwable t) { /* 忽略 */ }
      try { if (web != null) web.destroy(); } catch (Throwable t) { /* 忽略 */ }
      try { if (vd != null) vd.release(); } catch (Throwable t) { /* 忽略 */ }
      pres = null;
      web = null;
      vd = null;
    }
  }
}
