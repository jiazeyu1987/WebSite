package com.yingtai.showroom;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.security.MessageDigest;

public final class OfflineFilesTest {
    private static void check(boolean ok, String message) { if (!ok) throw new AssertionError(message); }
    public static void main(String[] args) throws Exception {
        File root = Files.createTempDirectory("showroom-offline-test-").toFile();
        OfflineFiles store = new OfflineFiles(root);
        store.write("site::PROD", "meta", "active", "\"r1\"");
        store.write("site::TEST", "meta", "active", "\"test\"");
        check(new OfflineFiles(root).read("site::PROD", "meta", "active").equals("\"r1\""), "cold-start persistence");
        check(store.read("site::TEST", "meta", "active").equals("\"test\""), "scope isolation");
        byte[] bytes = "real-file-bytes".getBytes(StandardCharsets.UTF_8);
        String hash = OfflineFiles.hex(MessageDigest.getInstance("SHA-256").digest(bytes));
        File asset = store.asset("site::PROD", "asset1", hash);
        store.install(new ByteArrayInputStream(bytes), asset, bytes.length, hash);
        check(Files.readAllBytes(asset.toPath()).length == bytes.length, "asset persisted");
        try {
            store.install(new ByteArrayInputStream("broken".getBytes(StandardCharsets.UTF_8)), asset, 6, hash);
            throw new AssertionError("hash mismatch was accepted");
        } catch (IOException expected) { check(expected.getMessage().contains("HASH"), "wrong mismatch error"); }
        check(java.util.Arrays.equals(Files.readAllBytes(asset.toPath()), bytes), "failed update preserves previous bytes");
        try {
            store.install(new ByteArrayInputStream(bytes), store.asset("site::PROD", "a2", hash), 1, hash);
            throw new AssertionError("length mismatch accepted");
        } catch (IOException expected) { check(expected.getMessage().contains("SIZE"), "wrong length error"); }
        check(!store.asset("site::PROD", "a2", hash).exists(), "partial data not activated");
        check(store.asset("site::PROD", "../../outside", hash).getCanonicalPath().startsWith(root.getCanonicalPath()), "path confinement");
        System.out.println("PASS: persistence, scope isolation, hash integrity, length integrity, failed update, path confinement");
        try (java.util.stream.Stream<Path> paths = Files.walk(root.toPath())) {
            for (Path path : (Iterable<Path>) paths.sorted(java.util.Comparator.reverseOrder())::iterator) Files.delete(path);
        }
    }
}
