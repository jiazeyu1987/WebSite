package com.yingtai.showroom;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.security.*;

/** Persistent files only. Cache directories are never used for installed releases. */
public final class OfflineFiles {
    private final File root;
    public OfflineFiles(File root) throws IOException { this.root = root.getCanonicalFile(); directory(this.root); }
    public static String hex(byte[] bytes) {
        StringBuilder result = new StringBuilder();
        for (byte value : bytes) result.append(String.format(java.util.Locale.ROOT, "%02x", value & 255));
        return result.toString();
    }
    public static String digest(String value) {
        try { return hex(MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8))); }
        catch (NoSuchAlgorithmException error) { throw new IllegalStateException(error); }
    }
    private static void directory(File file) throws IOException {
        if (!file.isDirectory() && !file.mkdirs()) throw new IOException("ANDROID_DIRECTORY_CREATE_FAILED: " + file.getName());
    }
    public File folder(String scope, String kind) throws IOException {
        if (!kind.matches("meta|releases|documents|assets|attachments")) throw new IOException("ANDROID_STORAGE_KIND_INVALID");
        File result = new File(new File(root, digest(scope)), kind);
        directory(result);
        return result;
    }
    public File record(String scope, String kind, String key) throws IOException { return new File(folder(scope, kind), digest(key) + ".json"); }
    public String read(String scope, String kind, String key) throws IOException {
        File file = record(scope, kind, key);
        return file.exists() ? new String(Files.readAllBytes(file.toPath()), StandardCharsets.UTF_8) : null;
    }
    public void write(String scope, String kind, String key, String value) throws IOException {
        byte[] bytes = value.getBytes(StandardCharsets.UTF_8);
        install(new ByteArrayInputStream(bytes), record(scope, kind, key), bytes.length, "");
    }
    public File asset(String scope, String id, String hash) throws IOException { return new File(folder(scope, "assets"), digest(id + "::" + hash)); }
    public File attachment(String scope, String releaseId, String key) throws IOException { return new File(folder(scope, "attachments"), digest(releaseId) + "-" + digest(key)); }
    public void remove(File file) throws IOException { Files.deleteIfExists(file.toPath()); }
    public File resolveRelative(String relative) throws IOException {
        File file = new File(root, relative).getCanonicalFile();
        if (!file.getPath().startsWith(root.getPath() + File.separator) || !file.isFile() || file.getName().endsWith(".part")) throw new IOException("ANDROID_LOCAL_FILE_UNAVAILABLE");
        return file;
    }
    public String relative(File file) throws IOException {
        String result = root.toPath().relativize(file.getCanonicalFile().toPath()).toString().replace(File.separatorChar, '/');
        resolveRelative(result);
        return result;
    }
    public String install(InputStream input, File destination, long expectedBytes, String expectedHash) throws IOException {
        if (expectedBytes < 0) throw new IOException("ANDROID_ASSET_SIZE_INVALID");
        if (root.getUsableSpace() < expectedBytes + 32L * 1024 * 1024) throw new IOException("ANDROID_DISK_FULL");
        File part = File.createTempFile("download-", ".part", destination.getParentFile());
        boolean installed = false;
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            long length = 0;
            try (FileOutputStream output = new FileOutputStream(part)) {
                byte[] buffer = new byte[65536];
                int count;
                while ((count = input.read(buffer)) != -1) {
                    length += count;
                    if (length > expectedBytes) throw new IOException("ANDROID_ASSET_SIZE_MISMATCH");
                    output.write(buffer, 0, count);
                    digest.update(buffer, 0, count);
                }
                output.getFD().sync();
            }
            if (length != expectedBytes) throw new IOException("ANDROID_ASSET_SIZE_MISMATCH: expected " + expectedBytes + ", got " + length);
            String actual = hex(digest.digest());
            if (!expectedHash.isEmpty() && !actual.equalsIgnoreCase(expectedHash)) throw new IOException("ANDROID_ASSET_HASH_MISMATCH");
            Files.move(part.toPath(), destination.toPath(), StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
            installed = true;
            return actual;
        } catch (NoSuchAlgorithmException error) { throw new IOException(error); }
        finally { if (!installed) Files.deleteIfExists(part.toPath()); }
    }
}
