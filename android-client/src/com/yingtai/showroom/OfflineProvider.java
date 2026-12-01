package com.yingtai.showroom;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import java.io.*;

public final class OfflineProvider extends ContentProvider {
    public boolean onCreate() { return true; }
    @Override public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        if (!"r".equals(mode)) throw new FileNotFoundException("Read only");
        try {
            OfflineFiles store = new OfflineFiles(new File(getContext().getFilesDir(), "offline"));
            return ParcelFileDescriptor.open(store.resolveRelative(uri.getPath().substring(1)), ParcelFileDescriptor.MODE_READ_ONLY);
        } catch (IOException error) { throw new FileNotFoundException(error.getMessage()); }
    }
    public String getType(Uri uri) { return uri.getQueryParameter("mime"); }
    public Cursor query(Uri u, String[] p, String s, String[] a, String o) { throw new UnsupportedOperationException(); }
    public Uri insert(Uri u, ContentValues v) { throw new UnsupportedOperationException(); }
    public int delete(Uri u, String s, String[] a) { throw new UnsupportedOperationException(); }
    public int update(Uri u, ContentValues v, String s, String[] a) { throw new UnsupportedOperationException(); }
}
