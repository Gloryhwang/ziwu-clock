package com.zhipu.ziwu;

import android.app.Activity;
import android.app.WallpaperManager;
import android.content.ComponentName;
import android.content.Intent;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

/**
 * 打开即见：一键「设为动态壁纸」。
 * 若系统选择器不可用，提供备用入口提示。
 */
public class MainActivity extends Activity {

  @Override
  protected void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);

    float d = getResources().getDisplayMetrics().density;

    LinearLayout root = new LinearLayout(this);
    root.setOrientation(LinearLayout.VERTICAL);
    root.setGravity(Gravity.CENTER);
    root.setBackgroundColor(0xFF0A1219);
    int pad = (int) (28 * d);
    root.setPadding(pad, pad, pad, pad);

    TextView title = new TextView(this);
    title.setText("子午流注");
    title.setTypeface(Typeface.SERIF);
    title.setTextColor(0xFFF2E2BD);
    title.setTextSize(26);
    title.setLetterSpacing(0.35f);
    title.setGravity(Gravity.CENTER);
    root.addView(title);

    TextView sub = new TextView(this);
    sub.setText("十二时辰 · 养生罗盘 · 动态壁纸");
    sub.setTypeface(Typeface.SERIF);
    sub.setTextColor(0xFF9B927D);
    sub.setTextSize(13);
    sub.setLetterSpacing(0.2f);
    sub.setGravity(Gravity.CENTER);
    LinearLayout.LayoutParams lp1 = new LinearLayout.LayoutParams(
        LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT);
    lp1.topMargin = (int) (8 * d);
    root.addView(sub, lp1);

    Button btn = new Button(this);
    btn.setText("设为动态壁纸");
    btn.setAllCaps(false);
    btn.setTextSize(16);
    btn.setTextColor(0xFFF2E2BD);
    GradientDrawable bg = new GradientDrawable();
    bg.setColor(0x26D9B98A);
    bg.setStroke((int) d, 0x66D9B98A);
    bg.setCornerRadius(8 * d);
    btn.setBackground(bg);
    LinearLayout.LayoutParams lp2 = new LinearLayout.LayoutParams(
        LinearLayout.LayoutParams.MATCH_PARENT, (int) (50 * d));
    lp2.topMargin = (int) (32 * d);
    btn.setOnClickListener(new View.OnClickListener() {
      @Override
      public void onClick(View v) {
        try {
          Intent i = new Intent(WallpaperManager.ACTION_CHANGE_LIVE_WALLPAPER);
          i.putExtra(WallpaperManager.EXTRA_LIVE_WALLPAPER_COMPONENT,
              new ComponentName(MainActivity.this, ZiwuService.class));
          startActivity(i);
        } catch (Throwable t) {
          try {
            startActivity(new Intent(WallpaperManager.ACTION_LIVE_WALLPAPER_CHOOSER));
          } catch (Throwable t2) { /* 忽略 */ }
        }
      }
    });
    root.addView(btn, lp2);

    TextView tip = new TextView(this);
    tip.setText("应用后即常驻桌面壁纸，实时流转十二时辰。\n\n"
        + "若按钮未生效：长按桌面空白处 → 壁纸 → 动态壁纸，选择「子午流注」。\n\n"
        + "建议在 手机管家 → 应用启动管理 中允许本应用「后台活动」，避免壁纸被省电策略冻结。");
    tip.setTextColor(0xCCBFB7A2);
    tip.setTextSize(13);
    tip.setLineSpacing(3 * d, 1.1f);
    tip.setGravity(Gravity.CENTER);
    LinearLayout.LayoutParams lp3 = new LinearLayout.LayoutParams(
        LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
    lp3.topMargin = (int) (28 * d);
    root.addView(tip, lp3);

    setContentView(root);
  }
}
