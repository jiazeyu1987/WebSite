import java.io.*;
import java.nio.file.*;
import java.util.*;
import java.util.zip.*;

/** Android requires '/' ZIP paths and a STORED, alignable resources.arsc entry. */
public final class NormalizeApk {
    public static void main(String[] args) throws Exception {
        Set<String> names = new HashSet<>();
        try (ZipFile source = new ZipFile(args[0]);
             ZipOutputStream output = new ZipOutputStream(Files.newOutputStream(Paths.get(args[1]), StandardOpenOption.CREATE_NEW))) {
            Enumeration<? extends ZipEntry> entries = source.entries();
            while (entries.hasMoreElements()) {
                ZipEntry entry = entries.nextElement();
                String name = entry.getName().replace('\\', '/');
                if (!names.add(name)) throw new IOException("APK_DUPLICATE_ENTRY: " + name);
                ByteArrayOutputStream bytes = new ByteArrayOutputStream();
                try (InputStream input = source.getInputStream(entry)) {
                    byte[] buffer = new byte[65536];
                    int count;
                    while ((count = input.read(buffer)) != -1) bytes.write(buffer, 0, count);
                }
                byte[] data = bytes.toByteArray();
                CRC32 crc = new CRC32(); crc.update(data);
                ZipEntry normalized = new ZipEntry(name);
                normalized.setMethod(ZipEntry.STORED);
                normalized.setSize(data.length);
                normalized.setCompressedSize(data.length);
                normalized.setCrc(crc.getValue());
                output.putNextEntry(normalized);
                output.write(data);
                output.closeEntry();
            }
        }
        if (!names.contains("assets/www/index.html")) throw new IOException("APK_LOCAL_ENTRY_MISSING");
    }
}
