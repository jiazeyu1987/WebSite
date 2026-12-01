package com.yingtai.showroom;

import android.app.Activity;
import android.os.*;
import android.graphics.*;
import android.graphics.pdf.PdfRenderer;
import android.net.Uri;
import android.view.*;
import android.widget.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;

public final class AttachmentActivity extends Activity {
    private PdfRenderer pdf;
    private ParcelFileDescriptor descriptor;
    private ImageView image;
    private Bitmap bitmap;
    private int pageIndex = 0;
    private TextView pageLabel;
    private VideoView video;
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        LinearLayout layout = new LinearLayout(this);
        layout.setOrientation(LinearLayout.VERTICAL);
        setContentView(layout);
        Button close = new Button(this);
        close.setText("返回展厅"); close.setOnClickListener(v -> finish()); layout.addView(close);
        try {
            OfflineFiles store = new OfflineFiles(new File(getFilesDir(), "offline"));
            String relative = getIntent().getStringExtra("relative");
            String mime = getIntent().getStringExtra("mime");
            File file = store.resolveRelative(relative);
            if ("application/pdf".equals(mime)) {
                descriptor = ParcelFileDescriptor.open(file, ParcelFileDescriptor.MODE_READ_ONLY);
                pdf = new PdfRenderer(descriptor);
                LinearLayout navigation = new LinearLayout(this);
                Button previous = new Button(this); previous.setText("上一页");
                Button next = new Button(this); next.setText("下一页");
                pageLabel = new TextView(this);
                previous.setOnClickListener(v -> { if (pageIndex > 0) { pageIndex--; renderPage(); } });
                next.setOnClickListener(v -> { if (pageIndex + 1 < pdf.getPageCount()) { pageIndex++; renderPage(); } });
                navigation.addView(previous); navigation.addView(pageLabel); navigation.addView(next); layout.addView(navigation);
                image = new ImageView(this); image.setAdjustViewBounds(true);
                ScrollView scroll = new ScrollView(this); scroll.addView(image); layout.addView(scroll, new LinearLayout.LayoutParams(-1, 0, 1));
                renderPage();
            } else if (mime.startsWith("video/")) {
                video = new VideoView(this);
                layout.addView(video, new LinearLayout.LayoutParams(-1, 0, 1));
                MediaController controller = new MediaController(this); controller.setAnchorView(video); video.setMediaController(controller);
                video.setOnErrorListener((player, what, extra) -> { showError("无法播放此视频编码：" + what + "/" + extra); return true; });
                video.setVideoURI(new Uri.Builder().scheme("content").authority("com.yingtai.showroom.files").path("/" + relative).appendQueryParameter("mime", mime).build());
                video.start();
            } else if (mime.startsWith("image/")) {
                BitmapFactory.Options options = new BitmapFactory.Options(); options.inJustDecodeBounds = true;
                BitmapFactory.decodeFile(file.getPath(), options);
                if (options.outWidth <= 0) throw new IOException("ANDROID_IMAGE_FORMAT_UNSUPPORTED");
                options.inSampleSize = Math.max(1, Math.max(options.outWidth, options.outHeight) / 2048); options.inJustDecodeBounds = false;
                bitmap = BitmapFactory.decodeFile(file.getPath(), options);
                image = new ImageView(this); image.setImageBitmap(bitmap); image.setAdjustViewBounds(true);
                ScrollView scroll = new ScrollView(this); scroll.addView(image); layout.addView(scroll, new LinearLayout.LayoutParams(-1, 0, 1));
            } else if ("text/plain".equals(mime)) {
                if (file.length() > 2 * 1024 * 1024) throw new IOException("ANDROID_TEXT_TOO_LARGE");
                TextView text = new TextView(this); text.setText(new String(Files.readAllBytes(file.toPath()), StandardCharsets.UTF_8)); text.setTextSize(18); text.setTextIsSelectable(true);
                ScrollView scroll = new ScrollView(this); scroll.addView(text); layout.addView(scroll, new LinearLayout.LayoutParams(-1, 0, 1));
            } else throw new IOException("不支持离线打开此格式：" + mime);
        } catch (Exception error) { showError(error.getMessage()); }
    }
    private void renderPage() {
        try (PdfRenderer.Page page = pdf.openPage(pageIndex)) {
            int width = Math.min(2048, getResources().getDisplayMetrics().widthPixels);
            Bitmap next = Bitmap.createBitmap(width, Math.max(1, Math.round(width * (float) page.getHeight() / page.getWidth())), Bitmap.Config.ARGB_8888);
            next.eraseColor(Color.WHITE);
            page.render(next, null, null, PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY);
            image.setImageBitmap(next);
            if (bitmap != null) bitmap.recycle(); bitmap = next;
            pageLabel.setText(" " + (pageIndex + 1) + " / " + pdf.getPageCount() + " ");
        } catch (Exception error) { showError(error.getMessage()); }
    }
    private void showError(String message) {
        new android.app.AlertDialog.Builder(this).setTitle("附件打开失败").setMessage(message).setPositiveButton("返回", (d, w) -> finish()).setOnCancelListener(d -> finish()).show();
    }
    @Override protected void onDestroy() {
        if (video != null) video.stopPlayback();
        if (pdf != null) pdf.close();
        if (descriptor != null) try { descriptor.close(); } catch (IOException e) { android.util.Log.e("Showroom", "Close PDF failed", e); }
        if (bitmap != null) bitmap.recycle();
        super.onDestroy();
    }
}
