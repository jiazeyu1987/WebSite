package com.yingtai.showroom;

import android.app.Activity;
import android.os.*;
import android.webkit.*;
import android.content.*;
import android.view.*;
import android.net.Uri;
import org.json.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public final class MainActivity extends Activity {
    private static final String SITE = BuildConfig.SITE, STAGE = BuildConfig.STAGE, ORIGIN = BuildConfig.ORIGIN;
    private static final String ASSETS_ORIGIN = "https://appassets.androidplatform.net";
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private OfflineFiles files;
    private WebView view;

    private final class Host {
        @JavascriptInterface public void postMessage(String text) {
            try {
                JSONObject request = new JSONObject(text);
                io.execute(() -> handle(request));
            } catch (Exception error) { android.util.Log.e("Showroom", "Invalid bridge request", error); }
        }
    }
    private void respond(String id, boolean ok, Object value) {
        JSONObject result = new JSONObject();
        try { result.put("id", id); result.put("ok", ok); if (ok) result.put("value", value == null ? JSONObject.NULL : value); else result.put("error", String.valueOf(value)); }
        catch (JSONException error) { android.util.Log.e("Showroom", "Bridge response encoding failed", error); return; }
        runOnUiThread(() -> view.evaluateJavascript("window.dispatchEvent(new CustomEvent('android-native-result',{detail:" + result + "}))", null));
    }
    private JSONObject data(JSONObject request) throws JSONException { return request.getJSONObject("data"); }
    private boolean hasAsset(String scope, String id, String hash) throws Exception {
        File asset = files.asset(scope, id, hash);
        String metadata = readRecord(scope, "meta", "mime::" + id + "::" + hash);
        return asset.isFile() && metadata != null;
    }
    private File record(String scope, String kind, String key) throws IOException { return files.record(scope, kind, key); }
    private String readRecord(String scope, String kind, String key) throws IOException { return files.read(scope, kind, key); }
    private JSONObject readJson(File file) throws IOException, JSONException { return new JSONObject(new String(java.nio.file.Files.readAllBytes(file.toPath()), StandardCharsets.UTF_8)); }
    private void writeJson(File file, Object value) throws IOException {
        File part = File.createTempFile("record-", ".part", file.getParentFile());
        String encoded = new JSONArray().put(value).toString();
        if (encoded == null) throw new IOException("ANDROID_RECORD_ENCODE_FAILED");
        String json = encoded.substring(1, encoded.length() - 1);
        try (FileOutputStream output = new FileOutputStream(part)) { output.write(json.getBytes(StandardCharsets.UTF_8)); output.getFD().sync(); }
        try { java.nio.file.Files.move(part.toPath(), file.toPath(), java.nio.file.StandardCopyOption.ATOMIC_MOVE, java.nio.file.StandardCopyOption.REPLACE_EXISTING); }
        finally { java.nio.file.Files.deleteIfExists(part.toPath()); }
    }
    private String assetUrl(String scope, String id, String hash) throws Exception {
        File file = files.asset(scope, id, hash);
        if (!file.isFile()) throw new IOException("ANDROID_LOCAL_ASSET_UNAVAILABLE: " + id);
        String mime = readRecord(scope, "meta", "mime::" + id + "::" + hash);
        if (mime == null) throw new IOException("ANDROID_ASSET_METADATA_UNAVAILABLE: " + id);
        return ASSETS_ORIGIN + "/offline/" + Uri.encode(files.relative(file), "/") + "?mime=" + Uri.encode((String) new JSONTokener(mime).nextValue());
    }
    private URL checkedUrl(String input) throws Exception {
        URL url = new URL(new URL(ORIGIN), input);
        URL backend = new URL(ORIGIN);
        if (!url.getProtocol().equals("https") && !(url.getProtocol().equals("http") && url.getHost().equals(backend.getHost()))) throw new IOException("ANDROID_NETWORK_ORIGIN_REJECTED: " + input);
        if (url.getUserInfo() != null) throw new IOException("ANDROID_NETWORK_CREDENTIAL_URL_REJECTED");
        return url;
    }
    private HttpURLConnection connect(String input, String accept) throws Exception {
        URL url = checkedUrl(input);
        for (int redirects = 0; redirects < 5; redirects++) {
            HttpURLConnection connection = (HttpURLConnection) url.openConnection();
            connection.setRequestProperty("Accept", accept);
            connection.setRequestProperty("Accept-Encoding", "identity");
            connection.setRequestProperty("Cache-Control", "no-transform");
            connection.setConnectTimeout(15000); connection.setReadTimeout(120000); connection.setInstanceFollowRedirects(false);
            int status = connection.getResponseCode();
            if (status >= 300 && status < 400) {
                String location = connection.getHeaderField("Location"); connection.disconnect();
                if (location == null) throw new IOException("ANDROID_REDIRECT_LOCATION_MISSING");
                url = checkedUrl(new URL(url, location).toString());
                continue;
            }
            return connection;
        }
        throw new IOException("ANDROID_REDIRECT_LIMIT");
    }
    private void installUrl(String url, File destination, long length, String hash, String mime, String id) throws Exception {
        HttpURLConnection connection = connect(url, mime);
        try {
            int status = connection.getResponseCode();
            if (status != 200) throw new IOException("完整下载需要 HTTP 200，实际 HTTP " + status);
            long announced = connection.getContentLengthLong();
            if (length >= 0 && announced >= 0 && announced != length) throw new IOException("清单要求 " + length + " 字节，服务器声明 " + announced + " 字节");
            try (InputStream input = connection.getInputStream()) {
                files.install(input, destination, length >= 0 ? length : announced, hash == null ? "" : hash);
            }
        } catch (IOException error) {
            throw new IOException("文件 " + id + " 未能完整下载：" + error.getMessage(), error);
        } finally { connection.disconnect(); }
    }
    private void handle(JSONObject request) {
        String id = request.optString("id", "");
        try {
            JSONObject d = data(request); String scope = d.optString("scope", ""); String method = request.getString("method"); Object value;
            if (!method.equals("config") && !method.equals("fetchJson") && !method.equals("openAttachment") && !scope.equals(SITE + "::" + STAGE)) throw new IOException("ANDROID_STORAGE_SCOPE_REJECTED");
            if (method.equals("config")) value = new JSONObject().put("siteKey", SITE).put("stage", STAGE);
            else if (method.equals("fetchJson")) {
                String path = d.getString("url");
                if (!path.startsWith("/showroom/sites/" + SITE + "/stages/" + STAGE + "/")) throw new IOException("ANDROID_API_SCOPE_REJECTED");
                HttpURLConnection connection = connect(new URL(new URL(ORIGIN), path).toString(), "application/json");
                try {
                    int status = connection.getResponseCode();
                    InputStream source = status >= 400 ? connection.getErrorStream() : connection.getInputStream();
                    ByteArrayOutputStream output = new ByteArrayOutputStream();
                    if (source != null) try (InputStream input = source) { byte[] buffer = new byte[8192]; int count; while ((count=input.read(buffer))!=-1) { if(output.size()+count>16*1024*1024)throw new IOException("ANDROID_DOCUMENT_TOO_LARGE"); output.write(buffer,0,count); } }
                    value = new JSONObject().put("status", status).put("text", output.toString("UTF-8"));
                } finally { connection.disconnect(); }
            } else if (method.equals("readRelease")) {
                String releaseId = d.getString("releaseId");
                String saved = readRecord(scope, "releases", releaseId);
                JSONObject snapshot = new JSONObject().put("release", JSONObject.NULL);
                if (saved != null) {
                    JSONObject release = new JSONObject(saved);
                    JSONArray documents = new JSONArray();
                    File[] entries = files.folder(scope, "documents").listFiles((dir, name) -> name.endsWith(".json"));
                    if (entries == null) throw new IOException("ANDROID_STORAGE_READ_FAILED");
                    for (File entry : entries) {
                        JSONObject row = readJson(entry);
                        if (releaseId.equals(row.getString("releaseId"))) documents.put(row.getJSONObject("document"));
                    }
                    JSONObject urls = new JSONObject();
                    JSONObject manifest = release.optJSONObject("manifest");
                    JSONArray assets = manifest == null ? new JSONArray() : manifest.getJSONArray("assets");
                    for (int i = 0; i < assets.length(); i++) {
                        JSONObject asset = assets.getJSONObject(i);
                        String assetId = asset.getString("assetId"), hash = asset.getString("contentHash");
                        urls.put(assetId + "::" + hash, hasAsset(scope, assetId, hash) ? assetUrl(scope, assetId, hash) : JSONObject.NULL);
                    }
                    snapshot.put("release", release).put("documents", documents).put("assetUrls", urls);
                }
                value = snapshot;
            } else if (method.equals("read")) {
                String json = readRecord(scope, d.getString("kind"), d.getString("key"));
                value = json == null ? JSONObject.NULL : new JSONTokener(json).nextValue();
            } else if (method.equals("write")) {
                writeJson(record(scope, d.getString("kind"), d.getString("key")), d.get("value")); value = JSONObject.NULL;
            } else if (method.equals("remove")) {
                java.nio.file.Files.deleteIfExists(record(scope, d.getString("kind"), d.getString("key")).toPath()); value = JSONObject.NULL;
            } else if (method.equals("list")) {
                String kind = d.getString("kind"); if (!kind.equals("documents") && !kind.equals("releases")) throw new IOException("ANDROID_LIST_KIND_INVALID");
                JSONArray rows = new JSONArray(); File directory = files.folder(scope, kind); File[] entries = directory.listFiles((dir, name) -> name.endsWith(".json"));
                if (entries == null) throw new IOException("ANDROID_STORAGE_READ_FAILED");
                for (File entry : entries) rows.put(readJson(entry)); value = rows;
            } else if (method.equals("hasAsset")) {
                value = hasAsset(scope, d.getString("assetId"), d.getString("contentHash"));
            } else if (method.equals("installAsset")) {
                JSONObject asset = d.getJSONObject("asset"); installUrl(new URL(new URL(ORIGIN), d.getString("url")).toString(), files.asset(scope, asset.getString("assetId"), asset.getString("contentHash")), asset.getLong("bytes"), asset.getString("contentHash"), asset.getString("mimeType"), asset.getString("assetId"));
                writeJson(record(scope,"meta","mime::"+asset.getString("assetId")+"::"+asset.getString("contentHash")),asset.getString("mimeType")); value = JSONObject.NULL;
            } else if (method.equals("assetUrl")) value = assetUrl(scope, d.getString("assetId"), d.getString("contentHash"));
            else if (method.equals("deleteAsset")) { files.remove(files.asset(scope, d.getString("assetId"), d.getString("contentHash"))); value = JSONObject.NULL; }
            else if (method.equals("pruneAssets")) {
                JSONArray keys = d.getJSONArray("keys"); java.util.HashSet<String> keep = new java.util.HashSet<>(); for (int i=0;i<keys.length();i++) keep.add(OfflineFiles.digest(keys.getString(i)));
                File[] entries = files.folder(scope,"assets").listFiles(); if(entries==null)throw new IOException("ANDROID_STORAGE_READ_FAILED");
                for(File entry:entries)if(!keep.contains(entry.getName()))files.remove(entry); value=JSONObject.NULL;
            } else if (method.equals("prepareAttachment")) {
                JSONObject attachment=d.getJSONObject("attachment"); String url=attachment.optString("url","");
                if(url.isEmpty())throw new IOException("ANDROID_ATTACHMENT_URL_REQUIRED");
                File destination=files.attachment(scope,d.getString("releaseId"),attachment.getString("fileId")); installUrl(url,destination,attachment.getLong("bytes"),attachment.optString("contentHash",""),attachment.getString("mimeType"),attachment.getString("fileId")); value=JSONObject.NULL;
            } else if (method.equals("attachmentUrl")) {
                JSONObject a=d.getJSONObject("attachment"); File f=files.attachment(scope,d.getString("releaseId"),a.getString("fileId")); if(!f.isFile())throw new IOException("ANDROID_LOCAL_ATTACHMENT_UNAVAILABLE: "+a.getString("fileId")); value=ASSETS_ORIGIN+"/offline/"+Uri.encode(files.relative(f),"/")+"?mime="+Uri.encode(a.getString("mimeType"));
            } else if (method.equals("removeAttachments")) {
                String release=d.getString("releaseId"); File[] entries=files.folder(scope,"attachments").listFiles(); if(entries==null)throw new IOException("ANDROID_STORAGE_READ_FAILED"); for(File f:entries) if(f.getName().startsWith(OfflineFiles.digest(release)+"-"))files.remove(f); value=JSONObject.NULL;
            } else if (method.equals("openAttachment")) { openAttachment(d.getJSONObject("attachment")); value=JSONObject.NULL; }
            else throw new IOException("ANDROID_METHOD_UNSUPPORTED: "+method);
            respond(id,true,value);
        } catch(Exception error){ android.util.Log.e("Showroom", "Android operation failed: "+request.optString("method"), error); respond(id,false,error.getMessage()==null?error.getClass().getSimpleName():error.getMessage()); }
    }
    private void openAttachment(JSONObject attachment) throws Exception {
        String scope=SITE+"::"+STAGE, release=readRecord(scope,"meta","active-release-id");
        if(release==null) throw new IOException("ANDROID_OFFLINE_RELEASE_REQUIRED"); release=new JSONArray("["+release+"]").getString(0);
        String id=attachment.optString("assetId"), hash=attachment.optString("contentHash"); File file;
        if(!id.isEmpty()&&!hash.isEmpty()&&files.asset(scope,id,hash).isFile())file=files.asset(scope,id,hash);
        else file=files.attachment(scope,release,attachment.getString("fileId"));
        if(!file.isFile())throw new IOException("ANDROID_LOCAL_ATTACHMENT_UNAVAILABLE: "+attachment.getString("fileId"));
        Intent intent=new Intent(this,AttachmentActivity.class); intent.putExtra("relative",files.relative(file)); intent.putExtra("mime",attachment.getString("mimeType")); runOnUiThread(() -> startActivity(intent));
    }
    private String mime(String path) { String p=path.toLowerCase(java.util.Locale.ROOT); if(p.endsWith(".js"))return "text/javascript"; if(p.endsWith(".css"))return "text/css"; if(p.endsWith(".html"))return "text/html"; if(p.endsWith(".json"))return "application/json"; if(p.endsWith(".svg"))return "image/svg+xml"; if(p.endsWith(".png"))return "image/png"; if(p.endsWith(".jpg")||p.endsWith(".jpeg"))return "image/jpeg"; if(p.endsWith(".woff2"))return "font/woff2"; return URLConnection.guessContentTypeFromName(p)==null?"application/octet-stream":URLConnection.guessContentTypeFromName(p); }
    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        files=OfflineFilesUnchecked(new File(getFilesDir(),"offline"));
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        getWindow().getDecorView().setSystemUiVisibility(5894|View.SYSTEM_UI_FLAG_LAYOUT_STABLE|View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
        view=new WebView(this); setContentView(view);
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, () -> onBackPressed());
        WebView.setWebContentsDebuggingEnabled(STAGE.equals("TEST"));
        WebSettings settings=view.getSettings(); settings.setJavaScriptEnabled(true); settings.setDomStorageEnabled(true); settings.setAllowFileAccess(false); settings.setAllowContentAccess(false); settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        view.addJavascriptInterface(new Host(),"AndroidOffline");
        view.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
                Uri uri=r.getUrl(); if(!"https".equals(uri.getScheme())||!"appassets.androidplatform.net".equals(uri.getHost()))return new WebResourceResponse("text/plain","utf-8",null);
                try {
                    String path=uri.getPath(); if(path.equals("/"))path="/index.html";
                    if(path.startsWith("/offline/")) {File f=files.resolveRelative(path.substring(9));return new WebResourceResponse(uri.getQueryParameter("mime"),null,new FileInputStream(f));}
                    path=path.substring(1);
                    if(path.contains("..")||path.startsWith("/"))throw new IOException("ANDROID_PATH_REJECTED");
                    InputStream in=getAssets().open("www/"+path); return new WebResourceResponse(mime(path),"utf-8",in);
                } catch(Exception error){android.util.Log.e("Showroom","Local app resource failed: "+uri,error);return new WebResourceResponse("text/plain","utf-8",null);}
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return !ASSETS_ORIGIN.equals(r.getUrl().getScheme()+"://"+r.getUrl().getHost());}
        });
        view.loadUrl(ASSETS_ORIGIN+"/index.html");
    }
    private OfflineFiles OfflineFilesUnchecked(File root){ try{return new OfflineFiles(root);}catch(IOException error){throw new IllegalStateException(error);} }
    @Override public void onBackPressed(){view.evaluateJavascript("window.__androidGoBack ? window.__androidGoBack() : false",result->{if(!"true".equals(result))finish();});}
    @Override protected void onDestroy(){io.shutdownNow();if(view!=null){view.removeJavascriptInterface("AndroidOffline");view.destroy();}super.onDestroy();}
}
